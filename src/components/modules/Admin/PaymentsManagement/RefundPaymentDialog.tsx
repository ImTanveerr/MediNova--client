"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from "@/lib/format"
import { refundPaymentAction } from "@/services/payment.services"
import { type IAdminPayment } from "@/types/payment.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { PAYMENT_QUERY_KEYS } from "./paymentLabels"

interface RefundPaymentDialogProps {
  payment: IAdminPayment | null
  onOpenChange: (open: boolean) => void
}

const RefundForm = ({ payment, onDone }: { payment: IAdminPayment; onDone: () => void }) => {
  const tx = useT().mgmt.refund
  const queryClient = useQueryClient()
  const appointmentActive = ["SCHEDULED", "INPROGRESS"].includes(payment.appointment.status)
  const visitHappened = payment.appointment.status === "COMPLETED"
  const [reason, setReason] = useState("")
  const [cancelAppointment, setCancelAppointment] = useState(appointmentActive)
  const isCard = payment.method !== "CASH"

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () =>
      refundPaymentAction(payment.id, {
        reason: reason.trim() || undefined,
        cancelAppointment: appointmentActive && cancelAppointment,
      }),
  })

  const reasonMissing = visitHappened && !reason.trim()

  const submit = async () => {
    const result = await mutateAsync()
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    await Promise.all(PAYMENT_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
    onDone()
  }

  return (
    <>
      <div className="space-y-4">
        <p className="text-sm">
          {fmt(tx.refundTo, { amount: formatCurrency(payment.amount), name: payment.appointment.patient.name })}{" "}
          {isCard
            ? tx.stripeReturnsFullAmount
            : tx.theyPaidCashSo}
        </p>

        <div className="space-y-2">
          <Label htmlFor="refund-reason">Reason {visitHappened ? "(required: the visit already happened)" : "(optional)"}</Label>
          <Textarea
            id="refund-reason"
            value={reason}
            maxLength={300}
            placeholder={tx.eGDoctorUnavailable}
            onChange={(event) => setReason(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">{tx.patientSeesRefundEmail}</p>
        </div>

        {appointmentActive && (
          <label className="flex items-start gap-2 text-sm">
            <Checkbox
              checked={cancelAppointment}
              onCheckedChange={(checked) => setCancelAppointment(checked === true)}
              className="mt-0.5"
            />
            <span>
              {tx.alsoCancelAppointment}
              <span className="block text-xs text-muted-foreground">
                {tx.cancelHint}
              </span>
            </span>
          </label>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onDone} disabled={isPending}>{tx.back}</Button>
        <Button variant="destructive" onClick={() => void submit()} disabled={isPending || reasonMissing}>
          {isPending ? tx.refunding : `Refund ${formatCurrency(payment.amount)}`}
        </Button>
      </DialogFooter>
    </>
  )
}

/** Full refund: through Stripe for card payments, recorded only for cash. */
const RefundPaymentDialog = ({ payment, onOpenChange }: RefundPaymentDialogProps) => {
  const tx = useT().mgmt.refund
  return (
  <Dialog open={!!payment} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{tx.refundPayment}</DialogTitle>
        <DialogDescription>{tx.fullRefundsOnlyPatient}</DialogDescription>
      </DialogHeader>
      {payment && <RefundForm key={payment.id} payment={payment} onDone={() => onOpenChange(false)} />}
    </DialogContent>
  </Dialog>
  )
}

export default RefundPaymentDialog
