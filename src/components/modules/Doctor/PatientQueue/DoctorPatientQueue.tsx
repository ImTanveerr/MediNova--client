"use client"

import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import PrescriptionFormDialog from "@/components/modules/Prescriptions/PrescriptionFormDialog"
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/shared/cell/AppointmentStatusBadge"
import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useNow } from "@/hooks/useNow"
import { clinicDateKey, formatClinicTime } from "@/lib/clinicTime"
import { cn } from "@/lib/utils"
import { changeAppointmentStatusAction, getMyAppointments, setNoShowAction } from "@/services/appointment.services"
import { getMyPrescriptions } from "@/services/medical.services"
import { type IAppointment } from "@/types/appointment.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { addDays, format, parseISO } from "date-fns"
import { CheckCircle2, ChevronLeft, ChevronRight, FilePlus2, Loader2, Mail, MonitorPlay, Phone, Play, Undo2, UserX, XCircle } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"

const DAY_KEY = "yyyy-MM-dd"

/** Visit day of an appointment (tokenDate is the clinic-local visit day). */
const dayKeyOf = (a: IAppointment) => (a.tokenDate ? a.tokenDate.slice(0, 10) : clinicDateKey(a.sessionStart))

const ms = (value?: string) => new Date(value ?? 0).getTime()

/** Serial in the session; a cancelled visit gives its serial back, but the token code keeps it. */
const serialOf = (a: IAppointment) => a.tokenNumber ?? (Number(a.tokenCode?.split("-").pop()) || null)

const sessionLabel = (a: IAppointment) => `${formatClinicTime(a.sessionStart)} – ${formatClinicTime(a.sessionEnd)}`

const initials = (name?: string) =>
  (name ?? "P").split(" ").map((p) => p.charAt(0).toUpperCase()).join("").slice(0, 2)

const DoctorPatientQueue = () => {
  const tx = useT().doc.queue
  const queryClient = useQueryClient()
  const now = useNow()
  const family = useT().family
  const [pickedDay, setPickedDay] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState<IAppointment | null>(null)
  const [prescribing, setPrescribing] = useState<IAppointment | null>(null)

  const { data: response, isLoading, error } = useQuery({
    queryKey: ["appointments", "doctor"],
    queryFn: getMyAppointments,
    refetchInterval: 60_000, // keep the queue fresh while the doctor works through it
  })
  const { data: prescriptionsResponse } = useQuery({ queryKey: ["prescriptions", "mine"], queryFn: getMyPrescriptions })

  const prescribed = useMemo(
    () => new Set((prescriptionsResponse?.data ?? []).map((p) => p.appointmentId)),
    [prescriptionsResponse],
  )

  // For the public waiting-room screen link (every appointment in this list is the doctor's own).
  const myDoctorId = response?.data?.find((a) => a.doctorId)?.doctorId
  const todayKey = now ? format(now, DAY_KEY) : null
  const selectedDay = pickedDay ?? todayKey

  const appointments = useMemo(() => response?.data ?? [], [response])

  const countsByDay = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of appointments) {
      if (a.status === "CANCELED") continue
      const key = dayKeyOf(a)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return counts
  }, [appointments])

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((a) => dayKeyOf(a) === selectedDay)
        .sort((a, b) => ms(a.sessionStart) - ms(b.sessionStart) || ms(a.expectedTime) - ms(b.expectedTime)),
    [appointments, selectedDay],
  )

  const active = dayAppointments.filter((a) => a.status !== "CANCELED")
  const isAbsent = (a: IAppointment) => a.status === "SCHEDULED" && !!a.noShowAt
  const absentCount = active.filter(isAbsent).length
  const summary = {
    waiting: active.filter((a) => a.status === "SCHEDULED" && !a.noShowAt).length,
    inProgress: active.filter((a) => a.status === "INPROGRESS").length,
    completed: active.filter((a) => a.status === "COMPLETED").length,
    cancelled: dayAppointments.length - active.length,
  }
  const current = active.find((a) => a.status === "INPROGRESS")
  // Patients marked absent are skipped: the next one is the first who is still waiting.
  const next = active.find((a) => a.status === "SCHEDULED" && !a.noShowAt)

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => changeAppointmentStatusAction(id, status),
    onSuccess: (result, variables) => {
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success(variables.status === "INPROGRESS" ? tx.consultationStarted : tx.consultationCompleted)
      void queryClient.invalidateQueries({ queryKey: ["appointments"] })
      void queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })

  const noShowMutation = useMutation({
    mutationFn: ({ id, noShow }: { id: string; noShow: boolean }) => setNoShowAction(id, noShow),
    onSuccess: (result, variables) => {
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success(variables.noShow ? tx.markedAsNotHere : tx.backQueue)
      void queryClient.invalidateQueries({ queryKey: ["appointments"] })
    },
  })

  const stripDays = useMemo(() => {
    if (!now) return []
    return Array.from({ length: 7 }, (_, i) => addDays(new Date(now), i))
  }, [now])

  const shiftDay = (delta: number) => {
    if (!selectedDay) return
    setPickedDay(format(addDays(parseISO(selectedDay), delta), DAY_KEY))
  }

  if (error) return <QueryError />

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx.patientQueue}
        description={tx.whoSComingWhen}
        action={
          myDoctorId ? (
            <Button asChild variant="outline">
              <Link href={`/queue/${myDoctorId}`} target="_blank">
                <MonitorPlay className="h-4 w-4" />
                {tx.waitingRoomScreen}
              </Link>
            </Button>
          ) : undefined
        }
      />

      {/* Day picker */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
        <Button variant="outline" size="icon" className="shrink-0" onClick={() => shiftDay(-1)} aria-label={tx.previousDay} disabled={!selectedDay}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {stripDays.map((day) => {
            const key = format(day, DAY_KEY)
            const count = countsByDay.get(key) ?? 0
            const selected = key === selectedDay
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPickedDay(key)}
                aria-pressed={selected}
                className={cn(
                  "flex min-w-[4.75rem] shrink-0 snap-start flex-col items-center rounded-xl border px-2.5 py-2 text-xs transition-colors",
                  selected ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                )}
              >
                <span className="font-medium">{key === todayKey ? tx.today : format(day, "EEE")}</span>
                <span className="text-base font-semibold">{format(day, "d MMM")}</span>
                <span className={cn(selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {count} patient{count === 1 ? "" : "s"}
                </span>
              </button>
            )
          })}
        </div>
        <Button variant="outline" size="icon" className="shrink-0" onClick={() => shiftDay(1)} aria-label={tx.nextDay} disabled={!selectedDay}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        </div>
        <Input
          type="date"
          className="w-full bg-card sm:w-40"
          aria-label={tx.pickDate}
          value={selectedDay ?? ""}
          onChange={(event) => event.target.value && setPickedDay(event.target.value)}
        />
      </div>

      {(isLoading || !selectedDay) && <Skeleton className="h-64 rounded-xl" />}

      {!isLoading && selectedDay && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: absentCount ? fmt(tx.waitingAbsent, { n: absentCount }) : tx.waiting, value: summary.waiting, tone: "text-blue-600 dark:text-blue-400" },
              { label: tx.consultation, value: summary.inProgress, tone: "text-amber-600 dark:text-amber-400" },
              { label: tx.completed, value: summary.completed, tone: "text-emerald-600 dark:text-emerald-400" },
              { label: tx.cancelled, value: summary.cancelled, tone: "text-muted-foreground" },
            ].map((item) => (
              <Card key={item.label} className="gap-0 py-3 sm:py-4">
                <CardContent className="flex flex-col gap-1 px-4 sm:flex-row sm:items-baseline sm:justify-between sm:px-6">
                  <span className="text-xs text-muted-foreground sm:text-sm">{item.label}</span>
                  <span className={cn("text-xl font-bold tabular-nums sm:text-2xl", item.tone)}>{item.value}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          {(current || next) && (
            <Card className="border-primary/30 bg-primary/5 py-4">
              <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                {current && (
                  <span>
                    <span className="text-muted-foreground">{tx.nowSeeing} </span>
                    <strong>#{serialOf(current)} {current.familyMember?.name ?? current.patient?.name}</strong>
                  </span>
                )}
                {next && (
                  <span>
                    <span className="text-muted-foreground">{tx.nextUp} </span>
                    <strong>#{serialOf(next)} {next.familyMember?.name ?? next.patient?.name}</strong> {fmt(tx.atTime, { time: formatClinicTime(next.expectedTime) })}
                  </span>
                )}
              </CardContent>
            </Card>
          )}

          {dayAppointments.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                {fmt(tx.noPatientsOn, { day: format(parseISO(selectedDay), "EEEE, d MMMM") })}
              </CardContent>
            </Card>
          ) : (
            <ol className="space-y-3" aria-label={fmt(tx.patientsOn, { day: selectedDay ?? "" })}>
              {dayAppointments.map((a, index) => {
                const startsSession = index === 0 || dayAppointments[index - 1].sessionStart !== a.sessionStart
                const isNext = a.id === next?.id
                const isCancelled = a.status === "CANCELED"
                const busy =
                  (statusMutation.isPending && statusMutation.variables?.id === a.id) ||
                  (noShowMutation.isPending && noShowMutation.variables?.id === a.id)
                const absent = isAbsent(a)
                // "Not here" only makes sense once the session has started.
                const sessionStarted = !!now && ms(a.sessionStart) <= now

                return (
                  <li key={a.id}>
                    {startsSession && (
                      <p className="mb-2 mt-4 text-sm font-semibold text-muted-foreground first:mt-0">{fmt(tx.sessionRange, { range: sessionLabel(a) })}</p>
                    )}
                    <Card className={cn("py-4", isNext && "ring-2 ring-primary/40", (isCancelled || absent) && "opacity-60")}>
                      <CardContent className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 sm:px-6">
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <span className="text-[10px] font-medium uppercase">{tx.serial}</span>
                            <span className="text-xl font-bold leading-none tabular-nums">#{serialOf(a) ?? "—"}</span>
                          </div>
                          <div className="w-24">
                            <p className="text-lg font-semibold tabular-nums">{formatClinicTime(a.expectedTime)}</p>
                            <p className="text-xs text-muted-foreground">
                              {a.completedAt && a.startedAt
                                ? fmt(tx.seenRange, { from: formatClinicTime(a.startedAt), to: formatClinicTime(a.completedAt) })
                                : a.startedAt
                                  ? fmt(tx.startedAt, { time: formatClinicTime(a.startedAt) })
                                  : tx.expected}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:min-w-48 sm:flex-1">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={a.patient?.profilePhoto ?? undefined} alt="" />
                            <AvatarFallback>{initials(a.patient?.name)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{a.familyMember?.name ?? a.patient?.name ?? tx.patient}</p>
                            {a.familyMember && (
                              <p className="truncate text-xs text-muted-foreground">
                                {family.relation[a.familyMember.relation]} · {fmt(family.booking.bookedBy, { name: a.patient?.name ?? "" })}
                              </p>
                            )}
                            <p className="flex min-w-0 flex-wrap gap-x-3 text-xs text-muted-foreground">
                              {a.patient?.contactNumber && (
                                <a href={`tel:${a.patient.contactNumber}`} className="inline-flex items-center gap-1 hover:underline">
                                  <Phone className="h-3 w-3" />{a.patient.contactNumber}
                                </a>
                              )}
                              {a.patient?.email && (
                                <a href={`mailto:${a.patient.email}`} className="inline-flex min-w-0 max-w-full items-center gap-1 hover:underline">
                                  <Mail className="h-3 w-3 shrink-0" /><span className="truncate">{a.patient.email}</span>
                                </a>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {absent ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800 dark:bg-orange-950 dark:text-orange-200">
                              <UserX className="h-3 w-3" aria-hidden="true" /> {tx.notHere}
                            </span>
                          ) : (
                            <AppointmentStatusBadge status={a.status} />
                          )}
                          <PaymentStatusBadge status={a.paymentStatus} />
                        </div>

                        <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none">
                          {a.status === "SCHEDULED" && (
                            <>
                              <Button size="sm" disabled={busy} onClick={() => statusMutation.mutate({ id: a.id, status: "INPROGRESS" })}>
                                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} {tx.start}
                              </Button>
                              {absent ? (
                                <Button size="sm" variant="outline" disabled={busy} onClick={() => noShowMutation.mutate({ id: a.id, noShow: false })}>
                                  <Undo2 className="h-4 w-4" /> {tx.theyAreHere}
                                </Button>
                              ) : (
                                sessionStarted && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={busy}
                                    onClick={() => noShowMutation.mutate({ id: a.id, noShow: true })}
                                    title={tx.calledButPatientIsn}
                                  >
                                    <UserX className="h-4 w-4" /> {tx.notHere}
                                  </Button>
                                )
                              )}
                              <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setCancelling(a)}>
                                <XCircle className="h-4 w-4" /> {tx.cancel}
                              </Button>
                            </>
                          )}
                          {a.status === "INPROGRESS" && (
                            <Button size="sm" disabled={busy} onClick={() => statusMutation.mutate({ id: a.id, status: "COMPLETED" })}>
                              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {tx.complete}
                            </Button>
                          )}
                          {a.status === "COMPLETED" && !prescribed.has(a.id) && (
                            <Button size="sm" variant="outline" onClick={() => setPrescribing(a)}>
                              <FilePlus2 className="h-4 w-4" /> {tx.prescribe}
                            </Button>
                          )}
                          {a.status === "COMPLETED" && prescribed.has(a.id) && (
                            <span className="text-xs text-muted-foreground">{tx.prescriptionSent}</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                )
              })}
            </ol>
          )}
        </>
      )}

      <ConfirmActionDialog
        open={!!cancelling}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={tx.cancelVisit}
        description={
          <>
            {fmt(cancelling?.expectedTime ? tx.cancelSerialAt : tx.cancelSerial, {
              serial: (cancelling && serialOf(cancelling)) ?? "",
              name: cancelling?.familyMember?.name ?? cancelling?.patient?.name ?? "",
              time: cancelling?.expectedTime ? formatClinicTime(cancelling.expectedTime) : "",
            })}{" "}
            {tx.cancelEmailed}
            {cancelling?.paymentStatus === "PAID" && ` ${tx.alreadyPaid}`}
          </>
        }
        confirmLabel={tx.cancelVisit2}
        pendingLabel={tx.cancelling}
        destructive
        action={() => changeAppointmentStatusAction(cancelling!.id, "CANCELED")}
        invalidateKeys={[["appointments"], ["dashboard-stats"]]}
        successMessage={tx.visitCancelledPatientNotified}
      />

      <PrescriptionFormDialog
        open={!!prescribing}
        onOpenChange={(open) => !open && setPrescribing(null)}
        appointmentId={prescribing?.id}
        patientName={prescribing?.familyMember?.name ?? prescribing?.patient?.name}
      />
    </div>
  )
}

export default DoctorPatientQueue
