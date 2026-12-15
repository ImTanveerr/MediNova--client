"use client"
import { useT } from "@/i18n/I18nProvider"

import { FormInput } from "@/components/shared/form/FormInput"
import PageHeader from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { changePasswordAction } from "@/services/profile.services"
import { useMutation } from "@tanstack/react-query"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

const empty = { currentPassword: "", newPassword: "", confirmPassword: "" }

const ChangePasswordForm = () => {
  const t = useT().profile.password
  const router = useRouter()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<Partial<typeof empty>>({})
  const [showPasswords, setShowPasswords] = useState(false)

  const { mutateAsync, isPending } = useMutation({ mutationFn: changePasswordAction })

  const set = (field: keyof typeof empty) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Partial<typeof empty> = {}
    if (!values.currentPassword) nextErrors.currentPassword = t.needCurrent
    if (values.newPassword.length < 8) nextErrors.newPassword = t.tooShort
    else if (values.newPassword === values.currentPassword) nextErrors.newPassword = t.same
    if (values.confirmPassword !== values.newPassword) nextErrors.confirmPassword = t.mismatch
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const result = await mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword })
    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(t.changed)
    setValues(empty)
    router.refresh()
  }

  const type = showPasswords ? "text" : "password"

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title={t.title} description={t.lead} />

      <Card>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <CardHeader>
            <CardTitle className="text-base">{t.cardTitle}</CardTitle>
            <CardDescription>{t.cardLead}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormInput id="currentPassword" label={t.current} type={type} autoComplete="current-password" value={values.currentPassword} onChange={set("currentPassword")} error={errors.currentPassword} />
            <FormInput id="newPassword" label={t.new} type={type} autoComplete="new-password" value={values.newPassword} onChange={set("newPassword")} error={errors.newPassword} hint={t.newHint} />
            <FormInput id="confirmPassword" label={t.confirm} type={type} autoComplete="new-password" value={values.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
            <Button type="button" variant="ghost" size="sm" className="px-0" onClick={() => setShowPasswords((v) => !v)}>
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPasswords ? t.hide : t.show}
            </Button>
          </CardContent>
          <CardFooter className="mt-2">
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? t.updating : t.submit}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

export default ChangePasswordForm
