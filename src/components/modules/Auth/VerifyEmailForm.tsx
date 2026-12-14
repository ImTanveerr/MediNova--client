"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { verifyEmailAction } from "@/services/profile.services"
import { Loader2, MailCheck } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { useT } from "@/i18n/I18nProvider"
import AuthShell from "./AuthShell"
import { OtpField } from "./PasswordField"

const VerifyEmailForm = ({ email }: { email: string }) => {
  const t = useT().auth
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string>()
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const loginHref = `/login?${new URLSearchParams({ email }).toString()}`

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setServerError(null)
    if (otp.length !== 6) {
      setError(t.errors.code)
      return
    }
    setError(undefined)

    setIsPending(true)
    const result = await verifyEmailAction({ email, otp })
    setIsPending(false)

    if (!result.success) {
      setServerError(result.message)
      return
    }

    toast.success(t.verify.done)
    window.location.replace(loginHref)
  }

  return (
    <AuthShell
      icon={MailCheck}
      title={t.verify.title}
      description={
        <>
          {t.verify.sentTo} <span className="font-medium text-foreground">{email}</span>. {t.verify.expires}
        </>
      }
      footer={
        <span className="text-center">
          {t.verify.noCode}{" "}
          <Link href={loginHref} className="font-medium text-primary underline-offset-4 hover:underline">
            {t.verify.logInAgain}
          </Link>{" "}
          {t.verify.toGetNew}
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <OtpField value={otp} onChange={setOtp} error={error} />

        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? t.verify.pending : t.verify.submit}
        </Button>
      </form>
    </AuthShell>
  )
}

export default VerifyEmailForm
