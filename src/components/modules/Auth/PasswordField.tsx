"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { fmt } from "@/i18n/define"
import { type Dictionary } from "@/i18n/dictionaries"
import { useLocale, useT } from "@/i18n/I18nProvider"
import { localizeError } from "@/i18n/errors"
import { Check, Eye, EyeOff, X } from "lucide-react"
import { useState } from "react"

/** A field error in the visitor's language. */
const ErrorText = ({ id, error, className }: { id?: string; error: string; className?: string }) => {
  const locale = useLocale()
  return <p id={id} role="alert" className={cn("text-sm text-destructive", className)}>{localizeError(error, locale)}</p>
}

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  autoComplete: "current-password" | "new-password"
  placeholder?: string
}

export const PasswordField = ({ id, label, value, onChange, error, autoComplete, placeholder }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false)
  const f = useT().auth.fields

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className={cn(error && "text-destructive")}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="pr-10"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? f.hidePassword : f.showPassword}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
      {error && <ErrorText id={`${id}-error`} error={error} />}
    </div>
  )
}

// better-auth's default minimum password length is 8.
export const PASSWORD_RULES = [
  { key: "length", test: (p: string) => p.length >= 8 },
  { key: "case", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { key: "number", test: (p: string) => /\d/.test(p) },
] as const

/** The first unmet rule as a ready-to-show message, or undefined when the password is fine. */
export const getPasswordError = (password: string, rules: Dictionary["auth"]["rules"]) => {
  const failed = PASSWORD_RULES.find((rule) => !rule.test(password))
  return failed ? fmt(rules.needs, { rule: rules[failed.key].toLowerCase() }) : undefined
}

/** Live checklist shown under the new-password field. */
export const PasswordChecklist = ({ password }: { password: string }) => {
  const rules = useT().auth.rules
  return (
  <ul className="space-y-1" aria-label={rules.title}>
    {PASSWORD_RULES.map((rule) => {
      const ok = rule.test(password)
      return (
        <li key={rule.key} className={cn("flex items-center gap-2 text-xs", ok ? "text-success" : "text-muted-foreground")}>
          {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          {rules[rule.key]}
        </li>
      )
    })}
  </ul>
  )
}

interface OtpFieldProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export const OtpField = ({ value, onChange, error }: OtpFieldProps) => {
  const label = useT().auth.fields.code
  return (
  <div className="space-y-2">
    <Label htmlFor="otp" className={cn("block text-center", error && "text-destructive")}>{label}</Label>
    <div className="flex justify-center">
      <InputOTP id="otp" maxLength={6} value={value} onChange={onChange} inputMode="numeric" pattern="^[0-9]*$" autoComplete="one-time-code">
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} className="h-12 w-11 text-lg" />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
    {error && <ErrorText error={error} className="text-center" />}
  </div>
)
}
