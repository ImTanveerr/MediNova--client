"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatClinicTime, formatClockRange, formatDateKey } from "@/lib/clinicTime"
import { cn } from "@/lib/utils"
import { rescheduleAppointmentAction } from "@/services/appointment.services"
import { getPublicDoctorById } from "@/services/doctor.services"
import { MAX_RESCHEDULES, RESCHEDULE_CUTOFF_MINUTES, type IAppointment } from "@/types/appointment.types"
import { type IDoctorSession } from "@/types/availability.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

const keyOf = (s: Pick<IDoctorSession, "date" | "startTime">) => `${s.date}|${s.startTime}`

/** Why a visit can't be moved now (same rules as the API), or null. */
export const rescheduleBlock = (appointment: IAppointment, now: number): "started" | "missed" | "count" | "late" | null => {
  if (appointment.status !== "SCHEDULED") return "started"
  // When the doctor is away that day, moving is always allowed and free.
  if (appointment.doctorOnLeave) return null
  if (appointment.noShowAt) return "missed"
  if ((appointment.rescheduleCount ?? 0) >= MAX_RESCHEDULES) return "count"
  if (appointment.expectedTime && new Date(appointment.expectedTime).getTime() - now < RESCHEDULE_CUTOFF_MINUTES * 60_000) return "late"
  return null
}

/** Pick another session of the same doctor; the API gives the next free serial there. */
const RescheduleDialog = ({ appointment, onOpenChange }: { appointment: IAppointment | null; onOpenChange: (open: boolean) => void }) => {
  const t = useT().family.reschedule
  const router = useRouter()
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState("")
  const [prevId, setPrevId] = useState<string | null>(null)
  const doctorId = appointment?.doctorId || appointment?.doctor?.id || ""

  if ((appointment?.id ?? null) !== prevId) {
    setPrevId(appointment?.id ?? null)
    setSelected("")
  }

  const { data, isLoading } = useQuery({
    queryKey: ["consultation-booking-doctor", doctorId],
    queryFn: () => getPublicDoctorById(doctorId),
    enabled: !!appointment && !!doctorId,
    staleTime: 30_000,
  })

  const currentKey = appointment?.sessionStart ? appointment.sessionStart : ""
  const byDay = useMemo(() => {
    const groups = new Map<string, IDoctorSession[]>()
    for (const s of data?.data.upcomingSessions ?? []) {
      if (s.sessionStart === currentKey) continue
      groups.set(s.date, [...(groups.get(s.date) ?? []), s])
    }
    return [...groups.entries()]
  }, [data, currentKey])

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => {
      const [date, startTime] = selected.split("|")
      return rescheduleAppointmentAction(appointment!.id, { date, startTime })
    },
  })

  const confirm = async () => {
    if (!selected) return void toast.error(t.pickFirst)
    const result = await mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(fmt(t.moved, { n: result.data.tokenNumber ?? "" }))
    onOpenChange(false)
    void queryClient.invalidateQueries({ queryKey: ["appointments"] })
    router.refresh()
  }

  const movesLeft = MAX_RESCHEDULES - (appointment?.rescheduleCount ?? 0)

  return (
    <Dialog open={!!appointment} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-6 py-5 pr-14">
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>
            {fmt(t.lead, { doctor: appointment?.doctor?.name ?? "" })}{" "}
            {/* A free move (doctor on leave) has no limit or cut-off, so the usual rules don't apply. */}
            {!appointment?.doctorOnLeave && fmt(t.rules, { max: MAX_RESCHEDULES, minutes: RESCHEDULE_CUTOFF_MINUTES })}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[55vh] space-y-4 overflow-y-auto px-6 py-5">
          {appointment?.doctorOnLeave ? (
            <p className="rounded-lg bg-success-soft px-3 py-2 text-xs font-medium text-success">{t.freeMove}</p>
          ) : (
            <p className="text-xs font-medium text-muted-foreground">{movesLeft === 1 ? t.moveLeftOne : fmt(t.movesLeft, { n: movesLeft })}</p>
          )}
          {isLoading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> {t.loading}
            </p>
          )}
          {!isLoading && byDay.length === 0 && <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">{t.none}</p>}
          {byDay.map(([date, sessions]) => (
            <div key={date} className="space-y-2">
              <p className="text-sm font-semibold">{formatDateKey(date)}</p>
              <div role="radiogroup" aria-label={formatDateKey(date)} className="grid gap-2 sm:grid-cols-2">
                {sessions.map((s) => {
                  const key = keyOf(s)
                  const full = !s.nextSerial
                  const isSelected = selected === key
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={full}
                      onClick={() => setSelected(key)}
                      className={cn(
                        "rounded-xl border p-3 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        isSelected ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40",
                      )}
                    >
                      <p className="font-medium">{formatClockRange(s.startTime, s.endTime)}</p>
                      <p className="text-xs text-muted-foreground">{full ? t.full : fmt(t.left, { n: s.available })}</p>
                      {!full && (
                        <p className="mt-1 text-xs text-primary">{fmt(t.serialAround, { serial: s.nextSerial ?? "", time: formatClinicTime(s.nextExpectedTime) })}</p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className="border-t px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>{t.cancel}</Button>
          <Button onClick={() => void confirm()} disabled={!selected || isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isPending ? t.moving : t.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default RescheduleDialog
