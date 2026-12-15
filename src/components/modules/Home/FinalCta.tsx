import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { BRAND } from "@/lib/brand"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { ArrowRight, ArrowUpRight, FlaskConical, HeartPulse, Phone, Pill, Siren, Sparkles, Stethoscope } from "lucide-react"
import Link from "next/link"

const HOTLINE = BRAND.phone

const FinalCta = async ({ isLoggedIn }: { isLoggedIn: boolean }) => {
  const t = await getT()
  const c = t.home.cta
  const u = t.home.utility
  const nav = t.common.nav
  const quick = [
    { href: "/consultation", label: nav.findDoctor, icon: Stethoscope },
    { href: "/diagnostics", label: nav.diagnostics, icon: FlaskConical },
    { href: "/medicine", label: nav.medicine, icon: Pill },
    { href: "/health-plans", label: nav.healthPlans, icon: HeartPulse },
  ]
  return (
    <section className="bg-page px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20" aria-labelledby="cta-heading">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-panel text-panel-foreground shadow-2xl shadow-primary/10 dark:ring-1 dark:ring-border panel-stay-dark">
        {/* soft glows + faint grid */}
        <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-primary/30 blur-[100px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-brand-400/20 blur-[110px]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          aria-hidden="true"
        />

        <div className="grid gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-14 lg:px-14 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-panel-tint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-panel-accent ring-1 ring-panel-line">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {c.eyebrow}
            </p>
            <h2 id="cta-heading" className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
              {c.titleTop}
              <br />
              <span className="text-panel-accent">{c.titleAccent}</span>
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-panel-muted">{c.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="group h-12 rounded-full bg-panel-accent px-7 text-panel shadow-lg shadow-black/10 hover:bg-panel-accent/90">
                <Link href="/consultation">
                  {c.findDoctor} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              {!isLoggedIn && (
                <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-panel-line bg-panel-tint px-7 text-panel-foreground hover:bg-panel-tint-strong hover:text-panel-foreground">
                  <Link href="/register">{c.createAccount}</Link>
                </Button>
              )}
            </div>
            {!isLoggedIn && <p className="mt-4 text-sm text-panel-muted">{c.free}</p>}
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-panel-muted">{c.quickTitle}</p>
            <ul className="grid grid-cols-2 gap-3">
              {quick.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl bg-panel-tint p-4 ring-1 ring-panel-line transition-all duration-300 hover:-translate-y-1 hover:bg-panel-tint-strong hover:ring-panel-accent/50 sm:p-5"
                  >
                    <span className="flex items-center justify-between">
                      <span className={cn("h-10 w-10 rounded-xl", ui.iconTileGradient)}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-panel-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-panel-accent" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold leading-snug sm:text-base">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* help strip */}
        <div className="grid border-t border-panel-line sm:grid-cols-2">
          <a href="tel:999" className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-panel-tint sm:px-10 lg:px-14">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-danger/15 text-panel-danger ring-1 ring-panel-danger/30">
              <Siren className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-semibold">{u.emergency}</span>
          </a>
          <a
            href={`tel:${HOTLINE.replace(/[^+\d]/g, "")}`}
            className="group flex items-center gap-4 border-t border-panel-line px-6 py-5 transition-colors hover:bg-panel-tint sm:border-l sm:border-t-0 sm:px-10 lg:px-14"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-tint text-panel-accent ring-1 ring-panel-line">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs uppercase tracking-wider text-panel-muted">{u.hotline}</span>
              <span className="font-semibold tabular-nums">{HOTLINE}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default FinalCta
