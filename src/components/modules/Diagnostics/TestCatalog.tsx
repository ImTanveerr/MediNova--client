"use client"

import { ui } from "@/lib/theme"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { Clock3, FlaskConical, HeartPulse, Droplets, ScanLine, Search, TestTube2, X, type LucideIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { type IPublicDiagnosticTest } from "@/types/diagnostic.types"

const CATEGORY_STYLE: Record<string, { icon: LucideIcon; tone: string }> = {
  Blood: { icon: Droplets, tone: "bg-accent text-danger ring-primary/20" },
  Urine: { icon: TestTube2, tone: "bg-warning-soft text-warning ring-primary/20" },
  Imaging: { icon: ScanLine, tone: "bg-accent text-primary ring-primary/20" },
  Cardiac: { icon: HeartPulse, tone: "bg-accent text-primary ring-primary/20" },
}
const FALLBACK = { icon: FlaskConical, tone: "bg-accent text-primary ring-primary/20" }
const styleOf = (category: string | null) => CATEGORY_STYLE[category ?? ""] ?? FALLBACK

// Internal id for the "all" tab; the label is translated.
const ALL = "__all__"

/** Searchable list of tests with category filters. Pure presentation: no booking from here. */
const TestCatalog = ({ tests }: { tests: IPublicDiagnosticTest[] }) => {
  const t = useT()
  const c = t.diagnostics.catalog
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState(ALL)

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    tests.forEach((t) => counts.set(t.category ?? c.other, (counts.get(t.category ?? c.other) ?? 0) + 1))
    return [[ALL, tests.length] as const, ...counts.entries()]
  }, [tests, c.other])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return tests.filter(
      (t) =>
        (category === ALL || (t.category ?? c.other) === category) &&
        (!term || `${t.name} ${t.description ?? ""} ${t.category ?? ""}`.toLowerCase().includes(term)),
    )
  }, [tests, query, category, c.other])

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.search}
            className="h-11 rounded-full bg-card pl-10 pr-10"
            aria-label={c.searchLabel}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-ink"
              aria-label={t.common.actions.clearSearch}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 md:pb-0" role="tablist" aria-label={c.categories}>
          {categories.map(([name, count]) => {
            const active = category === name
            return (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(name)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors",
                  active ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-ink ring-border hover:bg-muted",
                )}
              >
                {name === ALL ? c.all : name}
                <span className={cn("text-xs tabular-nums", active ? "text-panel-muted" : "text-muted-foreground")}>{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {visible.length ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((test) => {
            const { icon: Icon, tone } = styleOf(test.category)
            return (
              <li
                key={test.id}
                className={cn(ui.hoverCard, "flex flex-col p-5 sm:p-6")}
              >
                <span className={ui.cornerBlob} aria-hidden="true" />
                <div className="relative flex items-start justify-between gap-3">
                  <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110", tone)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{test.category ?? c.other}</span>
                </div>
                <h3 className="relative mt-4 text-lg font-semibold leading-snug text-ink">{test.name}</h3>
                {test.description && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{test.description}</p>}

                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                  {test.preparation ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
                      <Clock3 className="h-3.5 w-3.5" />
                      {test.preparation}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">{c.noPrep}</span>
                  )}
                  <span className="shrink-0 text-lg font-bold tabular-nums text-ink">{formatCurrency(test.price)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <p className="font-medium text-ink">{fmt(c.noMatch, { query })}</p>
          <p className="mt-1 text-sm text-muted-foreground">{c.noMatchHint}</p>
        </div>
      )}
    </div>
  )
}

export default TestCatalog
