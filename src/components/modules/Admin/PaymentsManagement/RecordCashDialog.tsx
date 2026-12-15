"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from "@/lib/format"
import { recordCashPaymentAction } from "@/services/payment.services"
import { type IAdminPayment } from "@/types/payment.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { PAYMENT_QUERY_KEYS } from "./paymentLabels"
import { useSubmissionKey } from "@/hooks/useSubmissionKey"

const CashForm = ({ payment, onDone }: { payment: IAdminPayment; onDone: () => void }) => {
  const tx = useT().mgmt.cash
  const queryClient = useQueryClient()
  const [note, setNote] = useState("")
  // Double-click protection: the cash is recorded once, however often "Confirm" is pressed.
  const submission = useSubmissionKey()
  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => recordCashPaymentAction(payment.id, note.trim() || undefined, submission.key),
  })

  const submit = async () => {
    const result = await mutateAsync()
    // A card payment found during the check is recorded too, so refresh either way.
    await Promise.all(PAYMENT_QUERY_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
    if (!result.success) {
      toast.error(result.message, { duration: 8000 })
      return
    }
    submission.renew()
    toast.success(result.message)
    onDone()
  }

  return (
    <>
      <div className="space-y-4">
        <p className="text-sm">
          {fmt(tx.recordText, { name: payment.appointment.patient.name, amount: formatCurrency(payment.amount) })}
        </p>
        <div className="space-y-2">
          <Label htmlFor="cash-note">{tx.noteLabel}</Label>
          <Textarea
            id="cash-note"
            value={note}
            maxLength={300}
            placeholder={tx.eGReceipt1042}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone} disabled={isPending}>{tx.back}</Button>
        <Button onClick={() => void submit()} disabled={isPending}>
          {isPending ? tx.recording : tx.recordCashPayment}
        </Button>
      </DialogFooter>
    </>
  )
}

/** Marks an unpaid appointment as paid at the counter. */
const RecordCashDialog = ({ payment, onOpenChange }: { payment: IAdminPayment | null; onOpenChange: (open: boolean) => void }) => {
  const tx = useT().mgmt.cash
  return (
  <Dialog open={!!payment} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{tx.recordCashPayment}</DialogTitle>
        <DialogDescription>{tx.useWhenPatientPays}</DialogDescription>
      </DialogHeader>
      {payment && <CashForm key={payment.id} payment={payment} onDone={() => onOpenChange(false)} />}
    </DialogContent>
  </Dialog>
  )
}

export default RecordCashDialog
