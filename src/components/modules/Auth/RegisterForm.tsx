"use client"

import { FormInput } from "@/components/shared/form/FormInput"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { registerPatientAction } from "@/services/profile.services"
import { Loader2, UserPlus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { z } from "zod"
import { useT } from "@/i18n/I18nProvider"
import AuthShell from "./AuthShell"
import { PasswordChecklist, PasswordField, getPasswordError } from "./PasswordField"

const schema = z.object({
  name: z.string().trim().min(2, "name").max(100, "nameLong"),
  email: z.email("email"),
})

const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
)

const RegisterForm = () => {
  const router = useRouter()
  const t = useT().auth
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<React.ReactNode>(null)
  const [isPending, setIsPending] = useState(false)

  const set = (field: keyof typeof values) => (value: string) => setValues((v) => ({ ...v, [field]: value }))

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setServerError(null)

    const next: Record<string, string> = {}
    const parsed = schema.safeParse({ name: values.name, email: values.email.trim() })
    if (!parsed.success) {
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= t.errors[issue.message as "name" | "nameLong" | "email"] ?? issue.message
    }
    const passwordError = getPasswordError(values.password, t.rules)
    if (passwordError) next.password = passwordError
    if (values.confirmPassword !== values.password) next.confirmPassword = t.errors.mismatch
    setErrors(next)
    if (Object.keys(next).length || !parsed.success) return

    setIsPending(true)
    const result = await registerPatientAction({ ...parsed.data, password: values.password })
    setIsPending(false)

    if (!result.success) {
      if (/already exists/i.test(result.message)) {
        setServerError(
          <>
            {t.errors.exists}{" "}
            <Link href={`/login?${new URLSearchParams({ email: parsed.data.email })}`} className="font-medium underline underline-offset-4">
              {t.errors.loginInstead}
            </Link>
          </>,
        )
      } else {
        setServerError(result.message)
      }
      return
    }

    toast.success(t.register.created)
    router.push(`/verify-email?${new URLSearchParams({ email: parsed.data.email })}`)
  }

  return (
    <AuthShell
      icon={UserPlus}
      title={t.register.title}
      description={t.register.description}
      footer={
        <span>
          {t.register.haveAccount}{" "}
          <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            {t.register.logIn}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          id="register-name"
          label={t.fields.fullName}
          autoComplete="name"
          placeholder={t.fields.yourFullName}
          value={values.name}
          onChange={(e) => set("name")(e.target.value)}
          error={errors.name}
        />
        <FormInput
          id="register-email"
          label={t.fields.email}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => set("email")(e.target.value)}
          error={errors.email}
        />
        <div className="space-y-2">
          <PasswordField
            id="register-password"
            label={t.fields.password}
            value={values.password}
            onChange={set("password")}
            error={errors.password}
            autoComplete="new-password"
          />
          {values.password && <PasswordChecklist password={values.password} />}
        </div>
        <PasswordField
          id="register-confirm"
          label={t.fields.confirmPassword}
          value={values.confirmPassword}
          onChange={set("confirmPassword")}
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
          {isPending ? t.register.pending : t.register.submit}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          {t.register.codeNote}
        </p>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">{t.register.or}</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => {
          // Google sign-in creates a verified patient account on first use.
          // Full-page jump to the backend's Google login (another origin), not a Next.js page.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/login/google`
        }}
      >
        <GoogleIcon />
        {t.register.google}
      </Button>
    </AuthShell>
  )
}

export default RegisterForm
