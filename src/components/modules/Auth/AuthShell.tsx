"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { useT } from "@/i18n/I18nProvider"
import { BadgeCheck, CalendarCheck2, FileText, Ticket, type LucideIcon } from "lucide-react"

/** Branded side panel shown next to the form on large screens. */
const BrandPanel = () => {
  const t = useT()
  const p = t.auth.panel
  const highlights = [
    { icon: CalendarCheck2, text: p.h1 },
    { icon: Ticket, text: p.h2 },
    { icon: FileText, text: p.h3 },
    { icon: BadgeCheck, text: p.h4 },
  ]
  return (
  <div className="relative hidden overflow-hidden rounded-3xl bg-panel p-10 text-panel-foreground lg:flex lg:flex-col lg:justify-between">
    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
    <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-300/10 blur-3xl" aria-hidden="true" />
    <p className="relative text-sm font-semibold uppercase tracking-widest text-panel-muted">{BRAND.name}</p>
    <div className="relative space-y-6">
      <p className="text-3xl font-bold leading-tight tracking-tight">{t.common.tagline}.</p>
      <ul className="space-y-4">
        {highlights.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-3 text-sm text-panel-muted">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
              <Icon className="h-4 w-4" />
            </span>
            <span className="pt-1.5">{text}</span>
          </li>
        ))}
      </ul>
    </div>
    <p className="relative text-xs text-panel-muted">{p.emergency}</p>
  </div>
  )
}

interface AuthShellProps {
  icon: LucideIcon
  title: string
  description: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  /** Small progress indicator, e.g. for the doctor first-login flow. */
  steps?: { label: string; state: "done" | "current" | "todo" }[]
}

/** Shared card layout for auth pages (forgot / reset password, verify email). */
const AuthShell = ({ icon: Icon, title, description, children, footer, steps }: AuthShellProps) => {
  const t = useT()
  return (
  <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-stretch gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-12">
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-primary/10 to-transparent" aria-hidden="true" />

    <BrandPanel />

    <div className="flex items-center justify-center">
    <Card className="w-full max-w-md shadow-xl shadow-primary/5">
      <CardHeader className="space-y-4 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </span>

        {steps && (
          <ol className="flex items-center justify-center gap-2" aria-label={t.auth.panel.progress}>
            {steps.map((step, index) => (
              <li key={step.label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                    step.state === "done" && "bg-success-soft text-success",
                    step.state === "current" && "bg-primary text-primary-foreground",
                    step.state === "todo" && "bg-muted text-muted-foreground",
                  )}
                  aria-current={step.state === "current" ? "step" : undefined}
                >
                  {step.state === "done" ? "✓ " : ""}
                  {step.label}
                </span>
                {index < steps.length - 1 && <span className="h-px w-4 bg-border" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        )}

        <div className="space-y-1.5">
          <CardTitle className="text-2xl font-bold">
            <h1>{title}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>

      <CardContent>{children}</CardContent>

      {footer && <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">{footer}</CardFooter>}
    </Card>
    </div>
  </div>
  )
}

export default AuthShell
