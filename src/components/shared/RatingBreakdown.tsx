"use client"

import { LOCALE_TAG } from "@/i18n/config"
import { fmt } from "@/i18n/define"
import { useLocale, useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { type IRatingSummary } from "@/types/medical.types"
import { MessageSquareReply, Star } from "lucide-react"

/**
 * A doctor's ratings at a glance: the average, how many reviews gave each star, and the
 * average month by month (one series, so no legend; every bar has a tooltip and the numbers
 * are also in a screen-reader table).
 */
const RatingBreakdown = ({ summary, className }: { summary: IRatingSummary; className?: string }) => {
  const t = useT().reviews.breakdown
  const locale = useLocale()
  const monthName = (key: string, style: "short" | "long") =>
    new Intl.DateTimeFormat(LOCALE_TAG[locale], { month: style, ...(style === "long" ? { year: "numeric" } : {}), timeZone: "UTC" }).format(
      new Date(`${key}-01T00:00:00Z`),
    )
  const most = Math.max(1, ...summary.distribution)
  const tip = (m: IRatingSummary["monthly"][number]) =>
    m.average === null
      ? `${monthName(m.month, "long")}: ${t.noReviewsMonth}`
      : fmt(m.count === 1 ? t.monthTipOne : t.monthTip, { month: monthName(m.month, "long"), avg: m.average.toFixed(1), n: m.count })

  return (
    <div className={cn("grid gap-6 md:grid-cols-[minmax(0,15rem)_1fr]", className)}>
      {/* Average and stars */}
      <div>
        <div className="flex items-end gap-3">
          <p className="text-4xl font-bold tracking-tight">{summary.average.toFixed(1)}</p>
          <div className="pb-1">
            <div className="flex gap-0.5" aria-hidden>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={cn("h-4 w-4", s <= Math.round(summary.average) ? "fill-rating text-rating" : "text-muted-foreground/40")} />
              ))}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.count === 1 ? t.basedOnOne : fmt(t.basedOn, { n: summary.count })}
            </p>
          </div>
        </div>
        <ul className="mt-4 space-y-1.5">
          {[5, 4, 3, 2, 1].map((stars) => {
            const n = summary.distribution[stars - 1]
            return (
              <li key={stars} className="flex items-center gap-2 text-xs" aria-label={fmt(t.starsCount, { n, stars })}>
                <span className="w-12 shrink-0 text-muted-foreground">{fmt(t.stars, { n: stars })}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-rating" style={{ width: `${(n / most) * 100}%` }} />
                </span>
                <span className="w-6 shrink-0 text-right tabular-nums text-muted-foreground">{n}</span>
              </li>
            )
          })}
        </ul>
        {summary.count > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MessageSquareReply className="h-3.5 w-3.5" aria-hidden />
            {fmt(t.replyRate, { n: summary.replyRate })}
          </p>
        )}
      </div>

      {/* Month by month */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-medium">{t.monthly}</p>
          <p className="text-xs text-muted-foreground">{t.monthlyHint}</p>
        </div>
        <div className="relative mt-3 h-32" aria-hidden>
          {/* recessive guides at 5, 2.5 and 0 */}
          {[0, 50, 100].map((top) => (
            <span key={top} className="absolute inset-x-0 border-t border-dashed border-border/70" style={{ top: `${top}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-1">
            {summary.monthly.map((m) => (
              <div key={m.month} className="group relative flex h-full flex-1 items-end justify-center">
                {m.average === null ? (
                  <span className="h-0.5 w-full max-w-5 rounded-full bg-muted-foreground/25" />
                ) : (
                  <span
                    className="w-full max-w-5 rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-80"
                    style={{ height: `${(m.average / 5) * 100}%` }}
                  />
                )}
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] text-background shadow group-hover:block">
                  {tip(m)}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-1.5 flex gap-1" aria-hidden>
          {summary.monthly.map((m, i) => (
            <span key={m.month} className="flex-1 text-center text-[10px] text-muted-foreground">
              {i % 2 === summary.monthly.length % 2 ? "" : monthName(m.month, "short")}
            </span>
          ))}
        </div>
        <table className="sr-only">
          <caption>{t.monthly}</caption>
          <thead>
            <tr>
              <th scope="col">{t.tableMonth}</th>
              <th scope="col">{t.tableAverage}</th>
              <th scope="col">{t.tableCount}</th>
            </tr>
          </thead>
          <tbody>
            {summary.monthly.map((m) => (
              <tr key={m.month}>
                <td>{monthName(m.month, "long")}</td>
                <td>{m.average === null ? "—" : m.average.toFixed(1)}</td>
                <td>{m.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RatingBreakdown
