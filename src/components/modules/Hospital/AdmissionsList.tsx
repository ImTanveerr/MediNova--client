"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDateTime } from "@/lib/format"
import { getAdmissions, getBedBoard, getMyInpatients, transferPatientAction } from "@/services/hospital.services"
import { type AdmissionStatus, type IAdmission } from "@/types/hospital.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeftRight, BedDouble, LogOut, Stethoscope } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import DischargeDialog from "./DischargeDialog"
import { Empty, Loading, PageHeader, Pager, stayDays } from "./shared"
import SummaryButton from "./SummaryButton"

const TransferDialog = ({ admission, open, onOpenChange }: { admission: IAdmission; open: boolean; onOpenChange: (open: boolean) => void }) => {
  const t = useT().hospital
  const queryClient = useQueryClient()
  const [bedId, setBedId] = useState("")
  const board = useQuery({ queryKey: ["bed-board"], queryFn: getBedBoard, enabled: open })
  const free = (board.data?.data ?? []).flatMap((w) => w.beds.filter((b) => b.status === "AVAILABLE").map((b) => ({ ...b, ward: w.name })))

  const submit = async () => {
    const result = await transferPatientAction(admission.id, bedId)
    if (!result.success) return void toast.error(result.message)
    toast.success(t.admissions.transferDone)
    void queryClient.invalidateQueries({ queryKey: ["admissions"] })
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{fmt(t.admissions.transferTitle, { name: admission.patient.name })}</DialogTitle>
          <DialogDescription>{admission.bed.ward.name} · {admission.bed.label}</DialogDescription>
        </DialogHeader>
        <Select value={bedId} onValueChange={setBedId} disabled={free.length === 0}>
          <SelectTrigger className="w-full" aria-label={t.admit.bed}><SelectValue placeholder={free.length ? t.admit.pickBed : t.admit.noFreeBeds} /></SelectTrigger>
          <SelectContent>
            {free.map((b) => <SelectItem key={b.id} value={b.id}>{b.ward} · {b.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t.common.cancel}</Button>
          <Button onClick={() => void submit()} disabled={!bedId}>{t.admissions.transfer}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const AdmissionCard = ({ admission, canTransfer, canDischarge }: { admission: IAdmission; canTransfer: boolean; canDischarge: boolean }) => {
  const t = useT().hospital
  const a = t.admissions
  const [dialog, setDialog] = useState<"transfer" | "discharge" | null>(null)
  const current = admission.status === "ADMITTED"

  return (
    <li className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate font-semibold">{admission.patient.name}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><BedDouble className="size-4" aria-hidden /> {admission.bed.ward.name} · {admission.bed.label}</span>
            <span className="flex items-center gap-1"><Stethoscope className="size-4" aria-hidden /> {admission.doctor.name}</span>
          </p>
        </div>
        <Badge variant={current ? "default" : "secondary"}>{fmt(a.stay, { n: stayDays(admission.admittedAt, admission.dischargedAt) })}</Badge>
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-muted-foreground">{a.admitted}</dt><dd>{formatDateTime(admission.admittedAt)}</dd></div>
        {admission.dischargedAt && <div><dt className="text-xs text-muted-foreground">{a.discharged}</dt><dd>{formatDateTime(admission.dischargedAt)}</dd></div>}
        <div className="sm:col-span-3"><dt className="text-xs text-muted-foreground">{a.reason}</dt><dd className="whitespace-pre-line">{admission.reason}</dd></div>
      </dl>
      <div className="flex flex-wrap gap-2">
        {current && canTransfer && <Button size="sm" variant="outline" onClick={() => setDialog("transfer")}><ArrowLeftRight className="size-4" /> {a.transfer}</Button>}
        {current && canDischarge && <Button size="sm" onClick={() => setDialog("discharge")}><LogOut className="size-4" /> {a.discharge}</Button>}
        {!current && <SummaryButton admissionId={admission.id} />}
      </div>
      {canTransfer && <TransferDialog admission={admission} open={dialog === "transfer"} onOpenChange={(o) => setDialog(o ? "transfer" : null)} />}
      {canDischarge && <DischargeDialog admission={admission} open={dialog === "discharge"} onOpenChange={(o) => setDialog(o ? "discharge" : null)} />}
    </li>
  )
}

/**
 * Admissions, current and past. Ward staff ("staff") see every admission and can move beds; admins
 * can also discharge. Doctors ("doctor") see their own inpatients and discharge them.
 */
const AdmissionsList = ({ mode, canDischarge }: { mode: "staff" | "doctor"; canDischarge: boolean }) => {
  const t = useT().hospital
  const a = t.admissions
  const [status, setStatus] = useState<AdmissionStatus>("ADMITTED")
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admissions", mode, status, page],
    queryFn: () => (mode === "doctor" ? getMyInpatients(status, page) : getAdmissions(status, page)),
  })
  const rows = data?.data ?? []
  const pages = data?.meta?.totalPages ?? 1

  return (
    <div className="space-y-6">
      <PageHeader title={mode === "doctor" ? t.inpatients.title : a.title} lead={mode === "doctor" ? t.inpatients.lead : a.lead} />
      <div role="tablist" aria-label={a.title} className="flex gap-2">
        {(["ADMITTED", "DISCHARGED"] as const).map((s) => (
          <Button key={s} role="tab" aria-selected={status === s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => { setStatus(s); setPage(1) }}>
            {a.tabs[s]}
          </Button>
        ))}
      </div>
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : rows.length === 0 ? (
        <Empty>{a.empty[status]}</Empty>
      ) : (
        <ul className="space-y-4">
          {rows.map((admission) => (
            <AdmissionCard key={`${admission.id}-${admission.status}`} admission={admission} canTransfer={mode === "staff"} canDischarge={canDischarge} />
          ))}
        </ul>
      )}
      <Pager page={page} pages={pages} onPage={setPage} labels={{ previous: t.common.previous, next: t.common.next, page: fmt(t.common.page, { page, pages }) }} />
    </div>
  )
}

export default AdmissionsList
