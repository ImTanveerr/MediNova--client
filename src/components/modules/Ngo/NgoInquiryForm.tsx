"use client"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { sendNgoInquiryAction } from "@/services/ngo.services"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

const EMPTY = { organization: "", contactName: "", email: "", phone: "", message: "" }
type Field = keyof typeof EMPTY

/** Public partnership request; the API rate-limits it per email. */
const NgoInquiryForm = () => {
  const t = useT().ngo.form
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sentTo, setSentTo] = useState<string | null>(null)
  const { mutateAsync, isPending } = useMutation({ mutationFn: sendNgoInquiryAction })

  const set = (field: Field, value: string) => setValues((v) => ({ ...v, [field]: value }))

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const v = { organization: values.organization.trim(), contactName: values.contactName.trim(), email: values.email.trim(), phone: values.phone.trim(), message: values.message.trim() }
    const next: typeof errors = {}
    if (v.organization.length < 2) next.organization = t.errOrganization
    if (v.contactName.length < 2) next.contactName = t.errName
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) next.email = t.errEmail
    if (v.phone && !/^[+\d\s()-]{0,20}$/.test(v.phone)) next.phone = t.errPhone
    if (v.message.length < 20) next.message = t.errMessage
    setErrors(next)
    if (Object.keys(next).length) {
      document.getElementById(`ngo-${Object.keys(next)[0]}`)?.focus()
      return
    }
    const result = await mutateAsync({ ...v, phone: v.phone || null })
    if (!result.success) return void toast.error(result.message)
    setSentTo(v.email)
    setValues(EMPTY)
  }

  if (sentTo) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <p className="text-lg font-semibold">{t.sentTitle}</p>
        <p className="max-w-sm text-sm text-muted-foreground">{fmt(t.sentText, { email: sentTo })}</p>
        <Button variant="outline" onClick={() => setSentTo(null)}>{t.another}</Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormInput id="ngo-organization" label={t.organization} placeholder={t.organizationPlaceholder} maxLength={120} autoComplete="organization" value={values.organization} onChange={(e) => set("organization", e.target.value)} error={errors.organization} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput id="ngo-contactName" label={t.contactName} maxLength={80} autoComplete="name" value={values.contactName} onChange={(e) => set("contactName", e.target.value)} error={errors.contactName} />
        <FormInput id="ngo-phone" label={t.phone} type="tel" maxLength={20} autoComplete="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} />
      </div>
      <FormInput id="ngo-email" label={t.email} type="email" maxLength={120} autoComplete="email" value={values.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
      <FormTextarea id="ngo-message" label={t.message} rows={5} maxLength={2000} placeholder={t.messagePlaceholder} hint={errors.message ? undefined : t.messageHint} value={values.message} onChange={(e) => set("message", e.target.value)} error={errors.message} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {isPending ? t.sending : t.send}
      </Button>
      <p className="text-xs text-muted-foreground">{t.privacy}</p>
    </form>
  )
}

export default NgoInquiryForm
