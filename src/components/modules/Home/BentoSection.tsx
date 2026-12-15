import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import { BRAND } from "@/lib/brand"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { BellRing, FileText, FlaskConical, Truck, type LucideIcon } from "lucide-react"

interface BentoSectionProps {
  doctorCount: number
  departmentCount: number
  averageRating: number | null
  reviewCount: number
}

/** Why MediNova: heading and real numbers on the left, four feature cards on the right. */
const BentoSection = async ({ doctorCount, departmentCount, averageRating, reviewCount }: BentoSectionProps) => {
  const t = await getT()
  const b = t.home.bento
  const s = t.home.stats
  const stats = [
    doctorCount > 0 && { value: String(doctorCount), label: s.doctors },
    departmentCount > 0 && { value: String(departmentCount), label: s.departments },
    averageRating !== null && reviewCount > 0 && { value: fmt(s.ratingValue, { rating: averageRating.toFixed(1) }), label: s.rating },
    { value: s.onlineValue, label: s.online },
  ].filter(Boolean) as { value: string; label: string }[]

  const features: { icon: LucideIcon; title: string; text: string; chips?: string[] }[] = [
    { icon: BellRing, title: b.queueTitle, text: b.queueText },
    { icon: FlaskConical, title: b.labTitle, text: b.labText },
    { icon: Truck, title: b.pharmacyTitle, text: b.pharmacyText },
    { icon: FileText, title: b.recordsTitle, text: b.recordsText, chips: [b.chipPrescriptions, b.chipReports, b.chipInvoices] },
  ]

  return (
    <section className={cn(ui.section.page, "relative isolate overflow-hidden")} aria-labelledby="bento-heading">
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-[26rem] w-[26rem] rounded-full bg-primary/10 blur-[110px]" aria-hidden="true" />

      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
        {/* left: message + real numbers */}
        <div>
          <p className={ui.eyebrow}>{fmt(b.eyebrow, { brand: BRAND.name })}</p>
          <h2 id="bento-heading" className={cn("mt-3", ui.heading)}>{b.title}</h2>
          <p className={cn("mt-5 max-w-md", ui.lead)}>{b.lead}</p>

          <dl className="mt-10 grid max-w-md grid-cols-2 gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card px-5 py-5">
                <dd className="bg-gradient-to-br from-primary to-brand-400 bg-clip-text text-3xl font-bold tabular-nums text-transparent">{stat.value}</dd>
                <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        {/* right: features, the second column sits a little lower */}
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {features.map(({ icon: Icon, title, text, chips }, index) => (
            <li
              key={title}
              className={cn(
                "group relative overflow-hidden rounded-[1.75rem] bg-card p-6 ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 hover:ring-primary/40",
                index % 2 === 1 && "sm:translate-y-8",
              )}
            >
              <span className={ui.cornerBlob} aria-hidden="true" />
              <span className={cn("h-12 w-12", ui.iconTileGradient)}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-lg font-semibold text-ink">{title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              {chips && (
                <ul className="relative mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
                  {chips.map((chip) => (
                    <li key={chip} className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">{chip}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default BentoSection
