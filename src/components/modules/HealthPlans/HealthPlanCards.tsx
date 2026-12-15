"use client"

import { ui } from "@/lib/theme"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { type IHealthPlan } from "@/types/healthPlan.types"
import { Check, FlaskConical, Stethoscope } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import RequestPlanDialog from "./RequestPlanDialog"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

type Viewer = { role: "PATIENT"; phone?: string | null } | { role: "OTHER" } | null

const HealthPlanCard = ({ plan, viewer, featured }: { plan: IHealthPlan; viewer: Viewer; featured: boolean }) => {
  const [open, setOpen] = useState(false)
  const c = useT().plans.card
  const saving = plan.testsValue - plan.price
  return (
    <article className={cn(ui.hoverCard, "flex flex-col p-6", featured && "ring-2 ring-primary")}>
      <span className={ui.cornerBlob} aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-3">
        <h2 className="text-xl font-bold">{plan.name}</h2>
        {featured && <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">{c.popular}</span>}
      </div>
      <p className="relative mt-1 text-sm text-muted-foreground">{plan.summary}</p>
      {plan.audience && <p className="mt-2 text-xs font-medium text-primary">{fmt(c.forWho, { who: plan.audience })}</p>}

      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-3xl font-bold tabular-nums">{formatCurrency(plan.price)}</span>
        {saving > 0 && (
          <span className="text-sm text-muted-foreground">
            <s className="tabular-nums">{formatCurrency(plan.testsValue)}</s> {c.separately}
          </span>
        )}
      </div>

      <ul className="mt-5 space-y-2 text-sm">
        {plan.includesConsultation && (
          <li className="flex gap-2"><Stethoscope className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {c.consultation}</li>
        )}
        {plan.tests.map((test) => (
          <li key={test.id} className="flex gap-2">
            <FlaskConical className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {test.name}
              {test.preparation && <span className="block text-xs text-muted-foreground">{test.preparation}</span>}
            </span>
          </li>
        ))}
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {feature}</li>
        ))}
      </ul>
      {plan.description && <p className="mt-4 text-sm text-muted-foreground">{plan.description}</p>}

      <div className="mt-auto pt-6">
        {viewer?.role === "PATIENT" ? (
          <>
            <Button className="w-full" variant={featured ? "default" : "outline"} onClick={() => setOpen(true)}>{c.request}</Button>
            <RequestPlanDialog plan={plan} defaultPhone={viewer.phone} open={open} onOpenChange={setOpen} />
          </>
        ) : viewer ? (
          <p className="text-center text-xs text-muted-foreground">{c.patientsOnly}</p>
        ) : (
          <Button asChild className="w-full" variant={featured ? "default" : "outline"}>
            <Link href="/login?redirect=/health-plans">{c.logIn}</Link>
          </Button>
        )}
      </div>
    </article>
  )
}

const HealthPlanCards = ({ plans, viewer }: { plans: IHealthPlan[]; viewer: Viewer }) => {
  // Feature the plan with the most requests (if any have requests).
  const featuredId = plans.reduce<IHealthPlan | null>((best, p) => (p.requestCount > (best?.requestCount ?? 0) ? p : best), null)?.id
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => <HealthPlanCard key={plan.id} plan={plan} viewer={viewer} featured={plan.id === featuredId} />)}
    </div>
  )
}

export default HealthPlanCards
