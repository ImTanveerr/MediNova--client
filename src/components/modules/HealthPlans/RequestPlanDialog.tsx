"use client"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useNow } from "@/hooks/useNow"
import { clinicDateKey } from "@/lib/clinicTime"
import { formatCurrency } from "@/lib/format"
import { requestHealthPlanAction } from "@/services/healthPlan.services"
import { type IHealthPlan } from "@/types/healthPlan.types"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { useSubmissionKey } from "@/hooks/useSubmissionKey"

/** Patient asks the clinic to arrange a plan; the clinic calls back to fix the date. */
const RequestPlanDialog = ({ plan, defaultPhone, open, onOpenChange }: { plan: IHealthPlan; defaultPhone?: string | null; open: boolean; onOpenChange: (open: boolean) => void }) => {
  const d = useT().plans.dialog
  const now = useNow()
  const today = now ? clinicDateKey(new Date(now)) : undefined
  const [phone, setPhone] = useState(defaultPhone ?? "")
  const [preferredDate, setPreferredDate] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  // Double-click protection: one request per submission.
  const submission = useSubmissionKey()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (phone.trim().length < 6) {
      setError(d.phoneError)
      return
    }
    setError(undefined)
    setPending(true)
    const result = await requestHealthPlanAction(plan.id, { phone: phone.trim(), preferredDate: preferredDate || null, note: note.trim() || null }, submission.key)
    setPending(false)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    submission.renew()
    setSent(true)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); if (!next) setSent(false) }}>
      <DialogContent className="sm:max-w-md">
        {sent ? (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle>{d.sentTitle}</DialogTitle>
              <DialogDescription>
                {fmt(d.sentBody, { phone, plan: plan.name })}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>{d.close}</Button>
              <Button asChild><Link href="/dashboard/health-plans">{d.myRequests}</Link></Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>{fmt(d.title, { plan: plan.name })}</DialogTitle>
              <DialogDescription>
                {fmt(d.body, { price: formatCurrency(plan.price) })}
              </DialogDescription>
            </DialogHeader>
            <FormInput id="plan-phone" label={d.phone} type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={error} />
            <FormInput id="plan-date" label={d.date} type="date" min={today} value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
            <FormTextarea id="plan-note" label={d.note} rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder={d.notePlaceholder} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>{d.cancel}</Button>
              <Button type="submit" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />} {d.send}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default RequestPlanDialog
