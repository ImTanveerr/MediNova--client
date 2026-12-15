import { cn } from "@/lib/utils"
import { ui } from "@/lib/theme"
import HealthPlanCards from "@/components/modules/HealthPlans/HealthPlanCards"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth/currentUser"
import { getPublicHealthPlans } from "@/services/healthPlan.services"
import { CalendarCheck, HeartHandshake, PhoneCall, Wallet } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return (await getT()).plans.meta
}

const HealthPlansPage = async () => {
  const [plans, user, t] = await Promise.all([getPublicHealthPlans(), getCurrentUser(), getT()])
  const p = t.plans
  const steps = [
    { icon: HeartHandshake, title: p.s1Title, text: p.s1 },
    { icon: PhoneCall, title: p.s2Title, text: p.s2 },
    { icon: CalendarCheck, title: p.s3Title, text: p.s3 },
    { icon: Wallet, title: p.s4Title, text: p.s4 },
  ]
  const viewer = user ? (user.role === "PATIENT" ? { role: "PATIENT" as const, phone: user.patient?.contactNumber ?? null } : { role: "OTHER" as const }) : null

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">{p.eyebrow}</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{p.title}</h1>
        <p className="text-lg text-muted-foreground">
          {p.lead}
        </p>
      </header>

      {plans === null ? (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">{p.loadFailed}</p>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">{p.emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{p.emptyHint}</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild><Link href="/consultation">{p.findDoctor}</Link></Button>
            <Button asChild variant="outline"><Link href="/diagnostics">{p.labTests}</Link></Button>
          </div>
        </div>
      ) : (
        <HealthPlanCards plans={plans} viewer={viewer} />
      )}

      <section aria-labelledby="how-plans-work" className="space-y-6">
        <h2 id="how-plans-work" className="text-2xl font-bold">{p.howTitle}</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className={cn(ui.hoverCard, "p-5")}>
              <span className={ui.cornerBlob} aria-hidden="true" />
              <span className={cn("h-11 w-11", ui.iconTileGradient)}>
                <step.icon className="size-5" aria-hidden="true" />
              </span>
              <p className="relative mt-4 font-semibold"><span className="sr-only">{fmt(p.step, { n: i + 1 })}</span>{step.title}</p>
              <p className="relative mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default HealthPlansPage
