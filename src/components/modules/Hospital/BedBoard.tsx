"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getBedBoard, setBedStatusAction } from "@/services/hospital.services"
import { type BedStatus, type IBoardBed, type IBoardWard } from "@/types/hospital.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BedDouble, MoreVertical, Plus, UserRound } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import AdmitDialog from "./AdmitDialog"
import { Empty, Loading, PageHeader } from "./shared"
import WardSetup from "./WardSetup"

const TONE: Record<BedStatus, string> = {
  AVAILABLE: "border-success/40 bg-success-soft/60",
  OCCUPIED: "border-primary/40 bg-primary/5",
  CLEANING: "border-warning/40 bg-warning-soft/60",
  MAINTENANCE: "border-border bg-muted/60",
}
const DOT: Record<BedStatus, string> = {
  AVAILABLE: "bg-success",
  OCCUPIED: "bg-primary",
  CLEANING: "bg-warning",
  MAINTENANCE: "bg-muted-foreground",
}

const BedTile = ({ bed, onAdmit }: { bed: IBoardBed; onAdmit: (bedId: string) => void }) => {
  const t = useT().hospital
  const b = t.beds
  const queryClient = useQueryClient()
  const setStatus = async (status: Exclude<BedStatus, "OCCUPIED">) => {
    const result = await setBedStatusAction(bed.id, status)
    if (!result.success) return void toast.error(result.message)
    toast.success(b.bedUpdated)
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
  }
  const options = (["AVAILABLE", "CLEANING", "MAINTENANCE"] as const).filter((s) => s !== bed.status)
  const optionLabel = { AVAILABLE: b.markAvailable, CLEANING: b.markCleaning, MAINTENANCE: b.markMaintenance }

  return (
    <li className={cn("flex min-h-28 flex-col justify-between gap-2 rounded-2xl border p-3", TONE[bed.status])}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 font-semibold">
            <BedDouble className="size-4 text-muted-foreground" aria-hidden /> {bed.label}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("size-2 rounded-full", DOT[bed.status])} aria-hidden /> {b.status[bed.status]}
          </p>
        </div>
        {bed.status !== "OCCUPIED" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="size-7" aria-label={`${bed.label}: ${b.legend}`}>
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {options.map((s) => <DropdownMenuItem key={s} onSelect={() => void setStatus(s)}>{optionLabel[s]}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {bed.admission ? (
        <div className="space-y-0.5 text-xs">
          <p className="flex items-center gap-1 truncate font-medium text-foreground"><UserRound className="size-3.5" aria-hidden /> {bed.admission.patient.name}</p>
          <p className="truncate text-muted-foreground">{fmt(b.under, { name: bed.admission.doctor.name })} · {fmt(b.since, { date: formatDate(bed.admission.admittedAt, "dd MMM") })}</p>
        </div>
      ) : bed.status === "AVAILABLE" ? (
        <Button size="sm" variant="outline" className="h-7 bg-background text-xs" onClick={() => onAdmit(bed.id)}>
          <Plus className="size-3.5" /> {b.admitHere}
        </Button>
      ) : null}
    </li>
  )
}

const WardSection = ({ ward, onAdmit }: { ward: IBoardWard; onAdmit: (bedId: string) => void }) => {
  const b = useT().hospital.beds
  const free = ward.beds.filter((bed) => bed.status === "AVAILABLE").length
  return (
    <section aria-labelledby={`ward-${ward.id}`} className="space-y-3 rounded-3xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`ward-${ward.id}`} className="text-lg font-semibold">{ward.name}</h2>
        <p className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {ward.floor && <span>{fmt(b.floor, { floor: ward.floor })}</span>}
          {ward.dailyRate > 0 && <span>· {fmt(b.perDay, { amount: formatCurrency(ward.dailyRate) })}</span>}
          <Badge variant="secondary">{fmt(b.free, { n: free })}</Badge>
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {ward.beds.map((bed) => <BedTile key={bed.id} bed={bed} onAdmit={onAdmit} />)}
      </ul>
    </section>
  )
}

/** Nurses, the front desk and admins: every bed's state at a glance, and admissions into free beds. */
const BedBoard = ({ isAdmin }: { isAdmin: boolean }) => {
  const t = useT().hospital
  const b = t.beds
  const [admitBed, setAdmitBed] = useState<string | undefined>()
  const [admitOpen, setAdmitOpen] = useState(false)
  const { data, isLoading, isError } = useQuery({ queryKey: ["bed-board"], queryFn: getBedBoard, refetchInterval: 30_000 })
  const wards = data?.data ?? []

  const openAdmit = (bedId?: string) => {
    setAdmitBed(bedId)
    setAdmitOpen(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={b.title}
        lead={b.lead}
        action={
          <Button onClick={() => openAdmit()} disabled={!wards.some((w) => w.beds.some((bed) => bed.status === "AVAILABLE"))}>
            <Plus className="size-4" /> {t.admit.title}
          </Button>
        }
      />

      <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground" aria-label={b.legend}>
        {(["AVAILABLE", "OCCUPIED", "CLEANING", "MAINTENANCE"] as const).map((s) => (
          <li key={s} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-full", DOT[s])} aria-hidden /> {b.status[s]}</li>
        ))}
      </ul>

      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : wards.length === 0 ? (
        <Empty>{isAdmin ? b.emptyAdmin : b.empty}</Empty>
      ) : (
        wards.map((ward) => <WardSection key={ward.id} ward={ward} onAdmit={openAdmit} />)
      )}

      {isAdmin && <WardSetup />}

      <AdmitDialog key={admitBed ?? "any"} open={admitOpen} onOpenChange={setAdmitOpen} wards={wards} bedId={admitBed} />
    </div>
  )
}

export default BedBoard
