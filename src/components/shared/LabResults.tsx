"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { type ILabResult, type ResultFlag } from "@/types/diagnostic.types"
import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, ClipboardList } from "lucide-react"
import { useState } from "react"

const FLAG_STYLE: Record<ResultFlag, { tone: string; icon: typeof ArrowUp }> = {
  LOW: { tone: "bg-warning-soft text-warning", icon: ArrowDown },
  NORMAL: { tone: "bg-success-soft text-success", icon: CheckCircle2 },
  HIGH: { tone: "bg-danger-soft text-danger", icon: ArrowUp },
}

/** Same rule as the API: LOW / NORMAL / HIGH for a number with a range, otherwise null. */
export const flagOf = (r: Pick<ILabResult, "value" | "low" | "high">): ResultFlag | null => {
  const value = Number(String(r.value).trim().replace(/,/g, ""))
  const hasLow = typeof r.low === "number"
  const hasHigh = typeof r.high === "number"
  if (!String(r.value).trim() || !Number.isFinite(value) || (!hasLow && !hasHigh)) return null
  if (hasLow && value < (r.low as number)) return "LOW"
  if (hasHigh && value > (r.high as number)) return "HIGH"
  return "NORMAL"
}

export const FlagBadge = ({ flag }: { flag: ResultFlag | null | undefined }) => {
  const labels = useT().lab.flag
  if (!flag) return null
  const { tone, icon: Icon } = FLAG_STYLE[flag]
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", tone)}>
      <Icon className="size-3" aria-hidden />
      {labels[flag]}
    </span>
  )
}

/**
 * Where the value sits against its normal range: the shaded band is the normal range, the dot is
 * the value. Only drawn for numbers with both ends of the range.
 */
const RangeBar = ({ result, flag }: { result: ILabResult; flag: ResultFlag | null }) => {
  const value = Number(String(result.value).replace(/,/g, ""))
  if (typeof result.low !== "number" || typeof result.high !== "number" || !Number.isFinite(value) || result.high <= result.low) return null
  const span = result.high - result.low
  const min = result.low - span * 0.5
  const max = result.high + span * 0.5
  const pos = (n: number) => `${Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100))}%`
  return (
    <div className="relative mt-1.5 h-1.5 w-full max-w-40 rounded-full bg-muted" aria-hidden>
      <span className="absolute inset-y-0 rounded-full bg-success/30" style={{ left: pos(result.low), right: `calc(100% - ${pos(result.high)})` }} />
      <span
        className={cn(
          "absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card",
          flag === "NORMAL" ? "bg-success" : flag === "HIGH" ? "bg-danger" : "bg-warning",
        )}
        style={{ left: pos(value) }}
      />
    </div>
  )
}

/** Normal range as text: "12 – 16 g/dL", "below 200", "above 40". */
export const useRangeText = () => {
  const t = useT().lab.view
  return (r: Pick<ILabResult, "low" | "high" | "unit">) => {
    const unit = r.unit ? ` ${r.unit}` : ""
    const hasLow = typeof r.low === "number"
    const hasHigh = typeof r.high === "number"
    if (hasLow && hasHigh) return `${r.low} – ${r.high}${unit}`
    if (hasHigh) return fmt(t.below, { n: `${r.high}${unit}` })
    if (hasLow) return fmt(t.above, { n: `${r.low}${unit}` })
    return t.noRange
  }
}

/** All values of one test, each with its normal range and flag. */
export const LabResultsTable = ({ results }: { results: ILabResult[] }) => {
  const t = useT().lab.view
  const rangeText = useRangeText()
  const rows = results.map((r) => ({ ...r, flag: r.flag ?? flagOf(r) }))
  const outside = rows.filter((r) => r.flag === "LOW" || r.flag === "HIGH").length

  return (
    <div className="space-y-3">
      <p
        className={cn(
          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm",
          outside ? "bg-warning-soft text-warning" : "bg-success-soft text-success",
        )}
      >
        {outside ? <AlertTriangle className="size-4 shrink-0" /> : <CheckCircle2 className="size-4 shrink-0" />}
        {outside ? (outside === 1 ? t.attentionOne : fmt(t.attention, { n: outside })) : t.allNormal}
      </p>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[28rem] text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">{t.value}</th>
              <th scope="col" className="px-3 py-2 text-left font-medium">{t.result}</th>
              <th scope="col" className="px-3 py-2 text-left font-medium">{t.range}</th>
              <th scope="col" className="px-3 py-2 text-left font-medium">{t.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={`${r.name}-${i}`} className={cn(r.flag === "HIGH" || r.flag === "LOW" ? "bg-warning-soft/30" : undefined)}>
                <th scope="row" className="px-3 py-2.5 text-left font-medium">
                  {r.name}
                  {r.note && <p className="text-xs font-normal text-muted-foreground">{r.note}</p>}
                </th>
                <td className="px-3 py-2.5">
                  <span className="font-semibold tabular-nums">{r.value}</span>
                  {r.unit && <span className="text-muted-foreground"> {r.unit}</span>}
                  <RangeBar result={r} flag={r.flag} />
                </td>
                <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{rangeText(r)}</td>
                <td className="px-3 py-2.5"><FlagBadge flag={r.flag} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">{t.disclaimer}</p>
    </div>
  )
}

/** "View results" button that opens the values in a dialog. */
export const LabResultsButton = ({ testName, results, enteredAt }: { testName: string; results: ILabResult[]; enteredAt?: string | null }) => {
  const t = useT().lab.view
  const [open, setOpen] = useState(false)
  const outside = results.filter((r) => {
    const flag = r.flag ?? flagOf(r)
    return flag === "LOW" || flag === "HIGH"
  }).length
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
      >
        <ClipboardList className="size-3.5" />
        {t.button}
        {outside > 0 && <span className="ml-0.5 rounded-full bg-warning-soft px-1.5 text-[10px] font-semibold text-warning">{outside}</span>}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{fmt(t.title, { test: testName })}</DialogTitle>
            {enteredAt && <DialogDescription>{fmt(t.entered, { date: formatDate(enteredAt) })}</DialogDescription>}
          </DialogHeader>
          <LabResultsTable results={results} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t.close}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
