"use client"

import { FormInput } from "@/components/shared/form/FormInput"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { forgetPasswordAction } from "@/services/profile.services"
import { Loader2, LockKeyhole } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { z } from "zod"
import { useT } from "@/i18n/I18nProvider"
import AuthShell from "./AuthShell"

const emailSchema = z.email()

const ForgotPasswordForm = ({ defaultEmail = "" }: { defaultEmail?: string }) => {
  const t = useT().auth
  const router = useRouter()
  const [email, setEmail] = useState(defaultEmail)
  const [error, setError] = useState<string>()
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setServerError(null)
    const parsed = emailSchema.safeParse(email.trim())
    if (!parsed.success) {
      setError(t.errors.email)
      return
    }
    setError(undefined)

    setIsPending(true)
    const result = await forgetPasswordAction(parsed.data)
    setIsPending(false)

    if (!result.success) {
      setServerError(
        result.message === "Email not verified"
          ? t.errors.notVerified
          : result.message,
      )
      return
    }

    router.push(`/reset-password?${new URLSearchParams({ email: parsed.data }).toString()}`)
  }

  return (
    <AuthShell
      icon={LockKeyhole}
      title={t.forgot.title}
      description={t.forgot.description}
      footer={
        <span>
          {t.forgot.remembered}{" "}
          <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            {t.forgot.back}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          id="forgot-email"
          label={t.fields.email}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error}
        />

        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? t.forgot.pending : t.forgot.submit}
        </Button>
      </form>
    </AuthShell>
  )
}

export default ForgotPasswordForm
