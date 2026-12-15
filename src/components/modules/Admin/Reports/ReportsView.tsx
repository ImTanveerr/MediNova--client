"use client"
import { fmt } from "@/i18n/define"
import { LOCALE_TAG } from "@/i18n/config"
import { useLocale, useT } from "@/i18n/I18nProvider"

import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useNow } from "@/hooks/useNow"
import { clinicDateKey } from "@/lib/clinicTime"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { downloadReportCsvAction, getReport } from "@/services/report.services"
import { useQuery } from "@tanstack/react-query"
import { Download, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { RevenueChart, WeekdayChart } from "./ReportCharts"

const shiftKey = (key: string, days: number) => {
  const d = new Date(`${key}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const PRESETS = [
  { id: "7", from: (today: string) => shiftKey(today, -6) },
  { id: "30", from: (today: string) => shiftKey(today, -29) },
  { id: "90", from: (today: string) => shiftKey(today, -89) },
  { id: "year", from: (today: string) => `${today.slice(0, 4)}-01-01` },
] as const

const percent = (value: number | null) => (value === null ? "—" : `${value}%`)
const dr = (name: string) => (/^dr\.?\s/i.test(name) ? name : `Dr. ${name}`)

const Stat = ({ label, value, hint, tone }: { label: string; value: string | number; hint?: string; tone?: string }) => (
  <Card className="gap-1 py-4">
    <CardContent className="px-4">
      <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold tabular-nums", tone)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </CardContent>
  </Card>
)

const ReportsView = () => {
  const tx = useT().mgmt.reports
  const locale = useLocale()
  const presetLabel: Record<(typeof PRESETS)[number]["id"], string> = { "7": tx.last7, "30": tx.last30, "90": tx.last90, year: tx.thisYear }
  const minutes = (value: number | null) => (value === null ? "—" : fmt(tx.minutesShort, { n: value }))
  const monthName = (key: string) =>
    new Date(`${key}-01T00:00:00Z`).toLocaleDateString(LOCALE_TAG[locale], { month: "long", year: "numeric", timeZone: "UTC" })
  const now = useNow()
  const today = now ? clinicDateKey(new Date(now)) : null
  const [range, setRange] = useState<{ from: string; to: string } | null>(null)
  const [exporting, setExporting] = useState<"appointments" | "payments" | null>(null)
  // Default: last 30 days, once the clock is known (after hydration).
  const active = range ?? (today ? { from: shiftKey(today, -29), to: today } : null)

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["report", active?.from, active?.to],
    queryFn: () => getReport(active!.from, active!.to),
    enabled: !!active,
  })
  const report = data?.data

  const exportCsv = async (kind: "appointments" | "payments") => {
    if (!active) return
    setExporting(kind)
    const result = await downloadReportCsvAction(kind, active.from, active.to)
    setExporting(null)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    // BOM so Excel reads Bangla names correctly.
    const url = URL.createObjectURL(new Blob(["\uFEFF", result.csv], { type: "text/csv;charset=utf-8" }))
    const link = Object.assign(document.createElement("a"), { href: url, download: result.filename })
    link.click()
    URL.revokeObjectURL(url)
  }

  const s = report?.summary
  const presetActive = (id: string) => !!today && !!active && active.to === today && PRESETS.find((p) => p.id === id)!.from(today) === active.from

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx.reports}
        description={tx.howClinicDoingAttendance}
        action={
          <>
            <Button variant="outline" onClick={() => void exportCsv("appointments")} disabled={!active || !!exporting}>
              {exporting === "appointments" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Appointments CSV
            </Button>
            <Button variant="outline" onClick={() => void exportCsv("payments")} disabled={!active || !!exporting}>
              {exporting === "payments" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Payments CSV
            </Button>
          </>
        }
      />

      {/* Filters: one row above the charts */}
      <div className="flex flex-wrap items-end gap-3">
        <div role="group" aria-label={tx.dateRangePresets} className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant={presetActive(p.id) ? "default" : "outline"}
              aria-pressed={presetActive(p.id)}
              disabled={!today}
              onClick={() => today && setRange({ from: p.from(today), to: today })}
            >
              {presetLabel[p.id]}
            </Button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <label className="grid gap-1 text-xs text-muted-foreground">
            {tx.from}
            <Input type="date" className="h-9 w-40 bg-card" value={active?.from ?? ""} max={active?.to} onChange={(e) => e.target.value && active && setRange({ ...active, from: e.target.value })} />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            {tx.to}
            <Input type="date" className="h-9 w-40 bg-card" value={active?.to ?? ""} min={active?.from} max={today ?? undefined} onChange={(e) => e.target.value && active && setRange({ ...active, to: e.target.value })} />
          </label>
        </div>
      </div>

      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {data && !data.success && <p className="text-sm text-destructive">{data.message}</p>}
      {(isLoading || !active) && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      )}

      {report && s && (
        <>
          <section aria-labelledby="visits-heading" className="space-y-3">
            <h2 id="visits-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{tx.visits}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label={tx.bookings} value={s.bookings} hint={fmt(tx.seenCancelled, { seen: s.completed, cancelled: s.cancelled })} />
              <Stat label={tx.noShowRate} value={percent(s.noShowRate)} hint={fmt(s.noShows === 1 ? tx.noShowOne : tx.noShowMany, { n: s.noShows })} />
              <Stat label={tx.averageRealWait} value={minutes(s.avgWaitMinutes)} hint={s.timedVisits ? fmt(tx.onTime, { rate: percent(s.onTimeRate) }) : tx.recordedFromVisitsStarted} />
              <Stat label={tx.averageConsultation} value={minutes(s.avgConsultMinutes)} hint={tx.startComplete} />
            </div>
          </section>

          <section aria-labelledby="money-heading" className="space-y-3">
            <h2 id="money-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{tx.moneyServices}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label={tx.netRevenue} value={formatCurrency(s.netRevenue)} hint={tx.collectedMinusRefunds} />
              <Stat label={tx.refunds} value={formatCurrency(s.refunds)} />
              <Stat label={tx.healthPlanRequests} value={s.planRequests} />
              <Stat label={tx.medicineOrders} value={s.medicineOrders} />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{tx.revenueByMonth}</CardTitle>
                <CardDescription>{tx.consultationsLabTestsDelivered}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <RevenueChart rows={report.revenueByMonth} />
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{tx.month}</TableHead>
                        <TableHead className="text-right">{tx.consultations}</TableHead>
                        <TableHead className="text-right">{tx.labTests}</TableHead>
                        <TableHead className="text-right">{tx.medicine}</TableHead>
                        <TableHead className="text-right">{tx.refunds}</TableHead>
                        <TableHead className="text-right">{tx.net}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.revenueByMonth.map((m) => (
                        <TableRow key={m.month}>
                          <TableCell className="whitespace-nowrap">{monthName(m.month)}</TableCell>
                          <TableCell className="text-right tabular-nums">{formatCurrency(m.consultations)}</TableCell>
                          <TableCell className="text-right tabular-nums">{formatCurrency(m.diagnostics)}</TableCell>
                          <TableCell className="text-right tabular-nums">{formatCurrency(m.medicine)}</TableCell>
                          <TableCell className="text-right tabular-nums">{m.refunds ? `−${formatCurrency(m.refunds)}` : "—"}</TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{formatCurrency(m.net)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{tx.busiestDays}</CardTitle>
                <CardDescription>{tx.bookingsByDayVisit}</CardDescription>
              </CardHeader>
              <CardContent>
                {s.bookings ? <WeekdayChart rows={report.byWeekday} /> : <p className="py-10 text-center text-sm text-muted-foreground">{tx.noBookingsRange}</p>}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tx.doctors}</CardTitle>
              <CardDescription>
                {tx.realWaitHowLong}
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {report.doctors.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">{tx.noVisitsRange}</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tx.doctor}</TableHead>
                      <TableHead className="text-right">{tx.booked}</TableHead>
                      <TableHead className="text-right">{tx.seen}</TableHead>
                      <TableHead className="text-right">{tx.cancelled}</TableHead>
                      <TableHead className="text-right">{tx.noShows}</TableHead>
                      <TableHead className="text-right">{tx.avgWait}</TableHead>
                      <TableHead className="text-right">{tx.avgConsultation}</TableHead>
                      <TableHead className="text-right">{tx.paidFees}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.doctors.map((d) => (
                      <TableRow key={d.doctorId}>
                        <TableCell className="font-medium">{dr(d.name)}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.booked}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.completed}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.cancelled}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.noShows}{d.noShowRate !== null && d.noShows > 0 ? ` (${d.noShowRate}%)` : ""}</TableCell>
                        <TableCell className="text-right tabular-nums">{minutes(d.avgWaitMinutes)}</TableCell>
                        <TableCell className="text-right tabular-nums">{minutes(d.avgConsultMinutes)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatCurrency(d.revenue)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default ReportsView
