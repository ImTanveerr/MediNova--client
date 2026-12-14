import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { FileText, FlaskConical, Languages, Radio, Truck } from "lucide-react"
import { ui } from "@/lib/theme"

interface BentoSectionProps {
  doctorCount: number
  departmentCount: number
  averageRating: number | null
  reviewCount: number
}

/** Feature grid with small product visuals; the numbers tile uses real data only. */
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

  const card = "rounded-3xl border border-border bg-card p-6 sm:p-7"

  return (
    <section className={ui.section.page} aria-labelledby="bento-heading">
      <div className="mx-auto max-w-6xl">
        <p className={ui.eyebrow}>{fmt(b.eyebrow, { brand: BRAND.name })}</p>
        <h2 id="bento-heading" className={cn("mt-3 max-w-2xl", ui.heading)}>{b.title}</h2>

        <div className="mt-10 grid gap-4 md:grid-cols-6 lg:grid-rows-[auto_auto]">
          {/* Live queue — the big tile */}
          <div className={cn(card, "flex flex-col md:col-span-6 lg:col-span-3 lg:row-span-2")}>
            <Radio className="h-6 w-6 text-primary" aria-hidden="true" />
            <h3 className="mt-4 text-2xl font-semibold text-ink">{b.queueTitle}</h3>
            <p className="mt-2 max-w-md text-muted-foreground">{b.queueText}</p>
            <div className="mt-8 flex flex-1 flex-col justify-end" aria-hidden="true">
              <div className="rounded-2xl bg-panel p-5 text-panel-foreground">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-panel-muted">{b.nowServing}</p>
                    <p className="font-mono text-6xl font-bold leading-none">#05</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-panel-muted">{b.you} · #07</p>
                    <p className="text-sm font-semibold text-panel-accent">{b.ahead}</p>
                  </div>
                </div>
                <div className="mt-5 flex gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <span
                      key={n}
                      className={cn(
                        "h-2 flex-1 rounded-full",
                        n < 5 && "bg-white/15",
                        n === 5 && "bg-panel-accent",
                        n === 6 && "bg-primary",
                        n === 7 && "bg-card",
                        n > 7 && "bg-white/10",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lab reports */}
          <div className={cn(card, "md:col-span-3 lg:col-span-3")}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <FlaskConical className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-semibold text-ink">{b.labTitle}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{b.labText}</p>
              </div>
              <div className="hidden shrink-0 rounded-2xl bg-accent px-4 py-3 text-sm lg:block" aria-hidden="true">
                <p className="font-medium text-ink">{b.labSample}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {b.labReady}
                </p>
              </div>
            </div>
          </div>

          {/* Pharmacy */}
          <div className={cn(card, "md:col-span-3 lg:col-span-3")}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <Truck className="h-6 w-6 text-warning" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-semibold text-ink">{b.pharmacyTitle}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{b.pharmacyText}</p>
              </div>
              <span className="hidden shrink-0 rounded-full bg-warning-soft px-3 py-1 text-xs font-semibold text-warning lg:inline-block">{b.pharmacyBadge}</span>
            </div>
          </div>

          {/* Real numbers */}
          <div className="rounded-3xl bg-panel p-6 text-panel-foreground sm:p-7 md:col-span-6 lg:col-span-2">
            <dl className="grid grid-cols-2 gap-5">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dd className="text-3xl font-bold tabular-nums">{stat.value}</dd>
                  <dt className="mt-0.5 text-xs text-panel-muted">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Records */}
          <div className={cn(card, "md:col-span-3 lg:col-span-2")}>
            <FileText className="h-6 w-6 text-primary" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-semibold text-ink">{b.recordsTitle}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{b.recordsText}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
              {[b.chipPrescriptions, b.chipReports, b.chipInvoices, b.chipProfile].map((chip) => (
                <li key={chip} className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary">{chip}</li>
              ))}
            </ul>
          </div>

          {/* Language */}
          <div className={cn(card, "md:col-span-3 lg:col-span-2")}>
            <Languages className="h-6 w-6 text-primary" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-semibold text-ink">{b.languageTitle}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{b.languageText}</p>
            <p className="mt-4 inline-flex rounded-full border border-border p-1 text-sm font-medium" aria-hidden="true">
              <span className="rounded-full bg-panel px-3 py-1 text-panel-foreground" lang="bn">বাংলা</span>
              <span className="px-3 py-1 text-muted-foreground">English</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default BentoSection
