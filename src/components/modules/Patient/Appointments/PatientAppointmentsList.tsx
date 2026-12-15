"use client"

import { initiateAppointmentPaymentAction } from "@/app/_actions/appointment.actions"
import FollowUpsCard from "@/components/modules/Hospital/FollowUpsCard"
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/shared/cell/AppointmentStatusBadge"
import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import MyQueuePosition from "@/components/modules/Queue/MyQueuePosition"
import { clinicDateKey, formatClinicDate, formatClinicDateTime, formatClinicTime } from "@/lib/clinicTime"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { changeAppointmentStatusAction } from "@/services/appointment.services"
import { type IAppointment } from "@/types/appointment.types"
import { useMutation } from "@tanstack/react-query"
import { AlertCircle, CalendarClock, CalendarOff, CalendarSync, CreditCard, FileDown, Ticket, UserRound, XCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useNow } from "@/hooks/useNow"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import RescheduleDialog, { rescheduleBlock } from "./RescheduleDialog"
import { useSubmissionKey } from "@/hooks/useSubmissionKey"
import { keyFor } from "@/lib/http/idempotency"

interface PatientAppointmentsListProps {
  appointments: IAppointment[]
  feedbackType?: "success" | "error"
  feedbackMessage?: string
}

const startOf = (appointment: IAppointment) =>
  new Date(appointment.expectedTime ?? appointment.createdAt ?? 0).getTime()

const AppointmentCard = ({
  appointment,
  isUpcoming,
  onPay,
  onCancel,
  onReschedule,
  isPaying,
}: {
  appointment: IAppointment
  isUpcoming: boolean
  onPay: (id: string) => void
  onCancel: (appointment: IAppointment) => void
  onReschedule: (appointment: IAppointment) => void
  isPaying: boolean
}) => {
  const isActive = appointment.status !== "CANCELED" && appointment.status !== "COMPLETED"
  const canPay = isUpcoming && isActive && appointment.paymentStatus === "UNPAID"
  const canCancel = isUpcoming && appointment.status === "SCHEDULED"
  const fee = appointment.payment?.amount ?? appointment.doctor?.appointmentFee
  const now = useNow()
  const doctorId = appointment.doctorId || appointment.doctor?.id
  const tt = useT()
  const a = tt.patient.appointments
  const f = tt.family
  // Moving is offered while the API would allow it (checked again on the server).
  const canMove = isUpcoming && now > 0 && rescheduleBlock(appointment, now) === null
  const moved = appointment.rescheduleCount ?? 0
  // Live position only for today's visits that haven't finished (now is 0 until hydrated).
  const showLiveQueue =
    Boolean(now && doctorId && appointment.tokenNumber && appointment.sessionStart) &&
    (appointment.status === "SCHEDULED" || appointment.status === "INPROGRESS") &&
    clinicDateKey(appointment.sessionStart) === clinicDateKey(new Date(now))

  return (
    <Card className={cn("gap-4", !isActive && "opacity-75")}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle className="truncate">{appointment.doctor?.name || a.doctorAppointment}</CardTitle>
            <CardDescription>{appointment.doctor?.designation || a.consultation}</CardDescription>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <AppointmentStatusBadge status={appointment.status} />
              <PaymentStatusBadge status={appointment.paymentStatus} />
              {appointment.familyMember && (
                <Badge variant="secondary" className="gap-1">
                  <UserRound className="size-3" aria-hidden />
                  {fmt(f.booking.forLabel, { name: appointment.familyMember.name })} · {f.relation[appointment.familyMember.relation]}
                </Badge>
              )}
              {moved > 0 && <Badge variant="outline">{moved === 1 ? f.reschedule.moved1 : fmt(f.reschedule.movedN, { n: moved })}</Badge>}
            </div>
          </div>

          {appointment.tokenNumber ? (
            <div className="shrink-0 rounded-xl border-2 border-dashed border-primary/40 px-3 py-2 text-center">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{a.serial}</p>
              <p className="text-2xl font-bold leading-none text-primary tabular-nums">#{appointment.tokenNumber}</p>
            </div>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2">
        {isUpcoming && appointment.doctorOnLeave && appointment.status === "SCHEDULED" && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/40 bg-warning-soft p-3 text-sm sm:col-span-2">
            <p className="flex items-center gap-2"><CalendarOff className="size-4 shrink-0 text-warning" aria-hidden /> {tt.hospital.leave.onLeaveBanner}</p>
            <Button size="sm" onClick={() => onReschedule(appointment)}>{tt.hospital.leave.moveNow}</Button>
          </div>
        )}
        {showLiveQueue && (
          <div className="sm:col-span-2">
            <MyQueuePosition doctorId={doctorId!} serial={appointment.tokenNumber!} sessionStart={appointment.sessionStart!} expectedTime={appointment.expectedTime} />
          </div>
        )}
        <div className="rounded-xl border bg-muted/30 p-3 text-sm">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarClock className="size-3.5" /> {a.expectedAt}
          </p>
          <p className="font-medium">{formatClinicDate(appointment.expectedTime)} · {formatClinicTime(appointment.expectedTime)}</p>
          <p className="text-muted-foreground">
            {fmt(a.session, { start: formatClinicTime(appointment.sessionStart), end: formatClinicTime(appointment.sessionEnd) })}
          </p>
        </div>

        <div className="rounded-xl border bg-muted/30 p-3 text-sm">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Ticket className="size-3.5" /> {a.tokenCode}
          </p>
          <p className="font-mono font-medium">{appointment.tokenCode || "—"}</p>
          <p className="text-muted-foreground">{fmt(a.fee, { fee: formatCurrency(fee) })}</p>
        </div>
      </CardContent>

      <CardFooter className="flex-wrap justify-end gap-2">
        <Button asChild variant="ghost" size="sm" className="mr-auto">
          <Link href={`/consultation/doctor/${appointment.doctorId || appointment.doctor?.id || ""}`}>{a.viewDoctor}</Link>
        </Button>

        {appointment.paymentStatus === "PAID" && appointment.payment && (
          <Button asChild variant="outline" size="sm">
            <a href={`/api/invoices/${appointment.id}`} target="_blank" rel="noopener noreferrer">
              <FileDown className="size-4" /> {a.invoice}
            </a>
          </Button>
        )}

        {canMove && !appointment.doctorOnLeave && (
          <Button variant="outline" size="sm" onClick={() => onReschedule(appointment)}>
            <CalendarSync className="size-4" /> {f.reschedule.button}
          </Button>
        )}

        {canCancel && (
          <Button variant="outline" size="sm" onClick={() => onCancel(appointment)} className="text-destructive hover:text-destructive">
            <XCircle className="size-4" /> {a.cancel}
          </Button>
        )}

        {canPay && (
          <Button size="sm" onClick={() => onPay(appointment.id)} disabled={isPaying}>
            <CreditCard className="size-4" />
            {isPaying ? a.redirecting : a.payNow}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

const PatientAppointmentsList = ({ appointments, feedbackType, feedbackMessage }: PatientAppointmentsListProps) => {
  const router = useRouter()
  const now = useNow()
  const [cancelling, setCancelling] = useState<IAppointment | null>(null)
  const [moving, setMoving] = useState<IAppointment | null>(null)
  const a = useT().patient.appointments

  // Double-click protection: one key per payment attempt and appointment.
  const submission = useSubmissionKey()
  const initiatePaymentMutation = useMutation({
    mutationFn: (appointmentId: string) => initiateAppointmentPaymentAction(appointmentId, keyFor(submission.key, appointmentId)),
  })

  const { upcoming, past } = useMemo(() => {
    // Before hydration (now = 0) everything counts as upcoming; it settles on the client.
    const isUpcoming = (a: IAppointment) =>
      a.status !== "CANCELED" && a.status !== "COMPLETED" && (now === 0 || startOf(a) >= now - 60 * 60 * 1000)
    return {
      upcoming: appointments.filter(isUpcoming).sort((a, b) => startOf(a) - startOf(b)),
      past: appointments.filter((a) => !isUpcoming(a)).sort((a, b) => startOf(b) - startOf(a)),
    }
  }, [appointments, now])

  const unpaidUpcoming = upcoming.filter((a) => a.paymentStatus === "UNPAID").length

  const handlePayNow = async (appointmentId: string) => {
    const result = await initiatePaymentMutation.mutateAsync(appointmentId)
    // A new Stripe link next time (e.g. after coming back from a cancelled checkout).
    submission.renew()
    if (!result.success) {
      toast.error(result.message || a.payFailed)
      return
    }
    if (!result.data.paymentUrl) {
      toast.error(a.noPayLink)
      return
    }
    window.location.assign(result.data.paymentUrl)
  }

  const renderList = (list: IAppointment[], isUpcoming: boolean) => (
    <div className="grid gap-4 lg:grid-cols-2">
      {list.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          isUpcoming={isUpcoming}
          onPay={(id) => void handlePayNow(id)}
          onCancel={setCancelling}
          onReschedule={setMoving}
          isPaying={initiatePaymentMutation.isPending}
        />
      ))}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{a.title}</h1>
          <p className="text-sm text-muted-foreground">{a.lead}</p>
        </div>
        <Button asChild>
          <Link href="/consultation">{a.book}</Link>
        </Button>
      </div>

      {feedbackType && feedbackMessage && (
        <Alert variant={feedbackType === "error" ? "destructive" : "default"}>
          <AlertCircle className="size-4" />
          <AlertTitle>{feedbackType === "error" ? a.paymentUpdate : a.appointmentUpdate}</AlertTitle>
          <AlertDescription>{feedbackMessage}</AlertDescription>
        </Alert>
      )}

      <FollowUpsCard />

      {unpaidUpcoming > 0 && (
        <Alert>
          <CreditCard className="size-4" />
          <AlertTitle>{unpaidUpcoming === 1 ? a.needsPaymentOne : fmt(a.needsPayment, { n: unpaidUpcoming })}</AlertTitle>
          <AlertDescription>{a.payBefore}</AlertDescription>
        </Alert>
      )}

      {appointments.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{a.noneTitle}</CardTitle>
            <CardDescription>{a.noneHint}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild>
              <Link href="/consultation">{a.browse}</Link>
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <>
          <section className="space-y-3" aria-labelledby="upcoming-heading">
            <h2 id="upcoming-heading" className="flex items-center gap-2 text-lg font-semibold">
              {a.upcoming} <Badge variant="secondary">{upcoming.length}</Badge>
            </h2>
            {upcoming.length ? renderList(upcoming, true) : (
              <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{a.noUpcoming}</p>
            )}
          </section>

          {past.length > 0 && (
            <section className="space-y-3" aria-labelledby="past-heading">
              <h2 id="past-heading" className="flex items-center gap-2 text-lg font-semibold">
                {a.past} <Badge variant="secondary">{past.length}</Badge>
              </h2>
              {renderList(past, false)}
            </section>
          )}
        </>
      )}

      <RescheduleDialog appointment={moving} onOpenChange={(open) => !open && setMoving(null)} />

      <ConfirmActionDialog
        open={!!cancelling}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={a.cancelTitle}
        description={
          <>
            {fmt(a.cancelBody, {
              doctor: cancelling?.doctor?.name ?? a.theDoctor,
              when: formatClinicDateTime(cancelling?.expectedTime),
              serial: cancelling?.tokenNumber ? fmt(a.cancelSerial, { n: cancelling.tokenNumber }) : "",
            })}
            {cancelling?.paymentStatus === "PAID" && a.cancelPaid}
          </>
        }
        confirmLabel={a.cancelTitle}
        pendingLabel={a.cancelling}
        destructive
        action={() => changeAppointmentStatusAction(cancelling!.id, "CANCELED")}
        invalidateKeys={[["appointments"], ["dashboard-stats"]]}
        successMessage={a.cancelled}
        onSuccess={() => router.refresh()}
      />
    </div>
  )
}

export default PatientAppointmentsList
