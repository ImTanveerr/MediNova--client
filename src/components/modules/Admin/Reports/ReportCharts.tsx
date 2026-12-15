"use client"
import { fmt } from "@/i18n/define"
import { LOCALE_TAG } from "@/i18n/config"
import { useLocale, useT } from "@/i18n/I18nProvider"

import { formatCurrency } from "@/lib/format"
import { type IReport } from "@/types/report.types"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

/**
 * Series colours: the first three slots of the validated reference palette, with their
 * dark-mode steps. Fixed per source so a source keeps its colour whatever is on screen.
 */
const SERIES = [
  { key: "consultations", color: "var(--viz-1)" },
  { key: "diagnostics", color: "var(--viz-2)" },
  { key: "medicine", color: "var(--viz-3)" },
] as const

export const vizVars =
  "[--viz-1:#257de0] [--viz-2:#f47230] [--viz-3:#00b894] [--viz-grid:#e2e8f0] dark:[--viz-1:#338ced] dark:[--viz-2:#e76624] dark:[--viz-3:#00a888] dark:[--viz-grid:#334155]"

const monthLabel = (key: string, tag: string) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString(tag, { month: "short", year: "2-digit", timeZone: "UTC" })

const axis = { tickLine: false, axisLine: false, fontSize: 11, stroke: "currentColor" } as const

const tooltipStyle = {
  contentStyle: { background: "var(--popover)", color: "var(--popover-foreground)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 },
  labelStyle: { fontWeight: 600, marginBottom: 4 },
}

/** Stacked monthly revenue by source. Refunds and net are in the tooltip and the table beside it. */
export const RevenueChart = ({ rows }: { rows: IReport["revenueByMonth"] }) => {
  const tx = useT().mgmt.reportCharts
  const locale = useLocale()
  const data = rows.map((r) => ({ ...r, label: monthLabel(r.month, LOCALE_TAG[locale]) }))
  return (
    <div className={`h-64 text-muted-foreground sm:h-72 ${vizVars}`} role="img" aria-label={tx.revenueByMonthStacked}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" strokeDasharray="3 3" />
          <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={4} />
          <YAxis {...axis} width={56} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v))} />
          <Tooltip
            {...tooltipStyle}
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            formatter={(value, name) => [formatCurrency(Number(value)), name]}
            labelFormatter={(label, payload) => {
              const row = payload?.[0]?.payload as (typeof data)[number] | undefined
              return row ? `${label} · ${fmt(row.refunds ? tx.netAfter : tx.net, { net: formatCurrency(row.net), refunds: formatCurrency(row.refunds) })}` : label
            }}
          />
          <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12, color: "var(--foreground)" }} />
          {SERIES.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={tx[s.key]}
              stackId="revenue"
              fill={s.color}
              stroke="var(--card)"
              strokeWidth={2}
              radius={i === SERIES.length - 1 ? [4, 4, 0, 0] : 0}
              maxBarSize={40}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Bookings by day of the week (one series, so no legend). */
export const WeekdayChart = ({ rows }: { rows: IReport["byWeekday"] }) => {
  const tx = useT().mgmt.reportCharts
  return (
  <div className={`h-56 text-muted-foreground ${vizVars}`} role="img" aria-label={fmt(tx.byWeekday, { list: rows.map((r) => `${r.day} ${r.bookings}`).join(", ") })}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--viz-grid)" strokeDasharray="3 3" />
        <XAxis dataKey="day" {...axis} />
        <YAxis {...axis} allowDecimals={false} width={28} />
        <Tooltip
          {...tooltipStyle}
          cursor={{ fill: "var(--muted)", opacity: 0.6 }}
          formatter={(value, _name, item) => {
            const noShows = (item?.payload as { noShows?: number })?.noShows ?? 0
            return [`${value}${noShows ? ` ${fmt(tx.notHere, { n: noShows })}` : ""}`, tx.bookings]
          }}
        />
        <Bar dataKey="bookings" name={tx.bookings} fill="var(--viz-1)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  </div>
  )
}
