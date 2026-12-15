"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { type UserRole } from "@/lib/auth/authUtils"
import { changePasswordAction, forgetPasswordAction, resetPasswordAction } from "@/services/profile.services"
import { KeyRound, Loader2, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import AuthShell from "./AuthShell"
import { useT } from "@/i18n/I18nProvider"
import { fmt } from "@/i18n/define"
import { OtpField, PasswordChecklist, PasswordField, getPasswordError } from "./PasswordField"

const RESEND_COOLDOWN_SECONDS = 60

type ResetPasswordFormProps =
  | {
      /** Signed in with a temporary password (e.g. a doctor/admin created by an admin). */
      mode: "first-login"
      name: string
      role: UserRole
      dashboardHref: string
    }
  | {
      /** Logged out, resetting with the emailed code. */
      mode: "otp"
      email: string
    }

const ResetPasswordForm = (props: ResetPasswordFormProps) => {
  const isFirstLogin = props.mode === "first-login"
  const t = useT().auth
  const [otp, setOtp] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const validate = () => {
    const next: Record<string, string> = {}
    if (isFirstLogin && !currentPassword) next.currentPassword = t.errors.tempPassword
    if (!isFirstLogin && otp.length !== 6) next.otp = t.errors.code
    const passwordError = getPasswordError(newPassword, t.rules)
    if (passwordError) next.newPassword = passwordError
    else if (isFirstLogin && newPassword === currentPassword) next.newPassword = t.errors.samePassword
    if (confirmPassword !== newPassword) next.confirmPassword = t.errors.mismatch
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setServerError(null)
    if (!validate()) return

    setIsPending(true)
    try {
      if (props.mode === "first-login") {
        const result = await changePasswordAction({ currentPassword, newPassword })
        if (!result.success) {
          setServerError(result.message)
          return
        }
        toast.success(t.reset.doneFirst)
        // Full navigation so the proxy sees the refreshed session (needPasswordChange is now false).
        window.location.replace(props.dashboardHref)
        return
      }

      const result = await resetPasswordAction({ email: props.email, otp, newPassword })
      if (!result.success) {
        setServerError(result.message)
        return
      }
      toast.success(t.reset.done)
      window.location.replace(`/login?${new URLSearchParams({ email: props.email }).toString()}`)
    } finally {
      setIsPending(false)
    }
  }

  const handleResend = async () => {
    if (props.mode !== "otp" || cooldown > 0) return
    setIsResending(true)
    const result = await forgetPasswordAction(props.email)
    setIsResending(false)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    setOtp("")
    setCooldown(RESEND_COOLDOWN_SECONDS)
    toast.success(t.reset.newCode)
  }

  const form = (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {props.mode === "otp" ? (
        <div className="space-y-2">
          <OtpField value={otp} onChange={setOtp} error={errors.otp} />
          <p className="text-center text-xs text-muted-foreground">
            {t.reset.expiresNote}{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className="font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              {isResending ? t.reset.sending : cooldown > 0 ? fmt(t.reset.resendIn, { n: cooldown }) : t.reset.resend}
            </button>
          </p>
        </div>
      ) : (
        <PasswordField
          id="current-password"
          label={t.fields.tempPassword}
          value={currentPassword}
          onChange={setCurrentPassword}
          error={errors.currentPassword}
          autoComplete="current-password"
          placeholder={t.fields.tempPasswordHint}
        />
      )}

      <div className="space-y-2">
        <PasswordField
          id="new-password"
          label={t.fields.newPassword}
          value={newPassword}
          onChange={setNewPassword}
          error={errors.newPassword}
          autoComplete="new-password"
        />
        <PasswordChecklist password={newPassword} />
      </div>

      <PasswordField
        id="confirm-password"
        label={t.fields.confirmNewPassword}
        value={confirmPassword}
        onChange={setConfirmPassword}
        error={errors.confirmPassword}
        autoComplete="new-password"
      />

      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? t.reset.pending : isFirstLogin ? t.reset.submitFirst : t.reset.submit}
      </Button>
    </form>
  )

  if (props.mode === "first-login") {
    return (
      <AuthShell
        icon={ShieldCheck}
        title={fmt(t.reset.welcome, { name: props.name.split(" ")[0] })}
        description={t.reset.firstLogin}
        steps={[
          { label: t.reset.stepVerify, state: "done" },
          { label: t.reset.stepPassword, state: "current" },
          { label: t.reset.stepDashboard, state: "todo" },
        ]}
      >
        {form}
      </AuthShell>
    )
  }

  return (
    <AuthShell
      icon={KeyRound}
      title={t.reset.title}
      description={
        <>
          {t.reset.sentTo} <span className="font-medium text-foreground">{props.email}</span>.
        </>
      }
      footer={
        <span>
          {t.reset.wrongEmail}{" "}
          <Link href="/forgot-password" className="font-medium text-primary underline-offset-4 hover:underline">
            {t.reset.startOver}
          </Link>
        </span>
      }
    >
      {form}
    </AuthShell>
  )
}

export default ResetPasswordForm
