"use client"

import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { useT } from "@/i18n/I18nProvider"
import { BrandMark } from "@/components/layout/BrandLogo"
import {
  BellRing,
  Clock3,
  FileText,
  FlaskConical,
  HeartPulse,
  LockKeyhole,
  ShieldCheck,
  Siren,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

/** Branded side panel shown next to the form on large screens (login, sign-up, password pages). */
const BrandPanel = () => {
  const t = useT()
  const p = t.auth.panel
  const highlights = [
    { icon: Stethoscope, text: p.h1 },
    { icon: FlaskConical, text: p.h2 },
    { icon: BellRing, text: p.h3 },
    { icon: FileText, text: p.h4 },
  ]
  const trust = [
    { icon: ShieldCheck, text: p.secure },
    { icon: LockKeyhole, text: p.private },
    { icon: Clock3, text: p.always },
  ]
  return (
    <div className="relative hidden overflow-hidden bg-panel p-10 text-panel-foreground lg:flex lg:flex-col lg:justify-between lg:gap-12 xl:p-12">
      {/* Decoration: soft glows, a dot grid fading out, and a heartbeat line. */}
      <div className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-panel-accent/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-36 -left-20 size-96 rounded-full bg-panel-accent/15 blur-3xl" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--panel-line)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        aria-hidden="true"
      />
      <svg className="pointer-events-none absolute inset-x-0 bottom-28 h-16 w-full text-panel-accent/50" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 30 H120 L135 30 L145 10 L158 52 L170 18 L180 30 H260 L272 30 L280 20 L290 40 L298 30 H400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="heartbeat-line"
        />
      </svg>

      <div className="relative flex items-center gap-2.5">
        <BrandMark />
        <span className="text-lg font-bold tracking-tight">{BRAND.name}</span>
      </div>

      <div className="relative space-y-8">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-panel-tint px-3 py-1 text-xs font-semibold uppercase tracking-wider text-panel-accent ring-1 ring-panel-line">
            <HeartPulse className="size-3.5" aria-hidden="true" />
            {p.eyebrow}
          </span>
          <p className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">{t.common.tagline}.</p>
          <p className="max-w-md text-sm leading-relaxed text-panel-muted">{p.lead}</p>
        </div>

        <ul className="grid gap-3 xl:grid-cols-2">
          {highlights.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="group flex items-start gap-3 rounded-2xl bg-panel-tint p-4 text-sm leading-snug ring-1 ring-panel-line transition-colors hover:bg-panel-tint-strong"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-brand-600 text-white shadow-md shadow-brand-600/30 transition-transform group-hover:-rotate-6 group-hover:scale-105">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="pt-0.5 text-panel-foreground/90">{text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative space-y-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-panel-muted">
          {trust.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon className="size-4 text-panel-accent" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 border-t border-panel-line pt-4 text-xs text-panel-muted">
          <Siren className="size-4 shrink-0 text-danger" aria-hidden="true" />
          {p.emergency}
        </p>
      </div>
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

/**
 * Shared layout for every auth page (log in, sign up, forgot / reset password, verify email):
 * one rounded card split in two, the brand panel on the left and the form on the right.
 * On phones and tablets only the form half shows.
 */
const AuthShell = ({ icon: Icon, title, description, children, footer, steps }: AuthShellProps) => {
  const t = useT()
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid w-full overflow-hidden rounded-[2rem] bg-card shadow-2xl shadow-primary/10 ring-1 ring-border lg:min-h-[720px] lg:grid-cols-[1.05fr_1fr]">
        <BrandPanel />

        <section className="relative flex flex-col">
          {/* Same decoration language as the panel: a glow and a dot grid fading out from the corner. */}
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_55%)]"
            aria-hidden="true"
          />

          <div className="relative flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 xl:px-14">
            <div className="mx-auto w-full max-w-md space-y-7">
              <header className="space-y-5">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 to-brand-600 text-white shadow-lg shadow-brand-600/30">
                  <Icon className="size-6" aria-hidden="true" />
                </span>

                {steps && (
                  <ol className="flex flex-wrap items-center gap-2" aria-label={t.auth.panel.progress}>
                    {steps.map((step, index) => (
                      <li key={step.label} className="flex items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-medium ring-1",
                            step.state === "done" && "bg-success-soft text-success ring-success/20",
                            step.state === "current" && "bg-primary text-primary-foreground ring-primary",
                            step.state === "todo" && "bg-muted text-muted-foreground ring-border",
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

                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </header>

              <div>{children}</div>
            </div>
          </div>

          {footer && (
            <footer className="relative border-t bg-muted/40 px-6 py-5 text-center text-sm text-muted-foreground sm:px-10">
              {footer}
            </footer>
          )}
        </section>
      </div>
    </div>
  )
}

export default AuthShell
