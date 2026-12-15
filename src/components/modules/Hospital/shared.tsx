"use client"

import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

/** Page title and one-line explanation, used by every hospital screen. */
export const PageHeader = ({ title, lead, action }: { title: string; lead: string; action?: React.ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="max-w-3xl space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{lead}</p>
    </div>
    {action}
  </div>
)

export const Loading = ({ label }: { label: string }) => (
  <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground" role="status">
    <Loader2 className="size-4 animate-spin" aria-hidden /> {label}
  </p>
)

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">{children}</p>
)

export const Pager = ({
  page,
  pages,
  onPage,
  labels,
}: {
  page: number
  pages: number
  onPage: (page: number) => void
  labels: { previous: string; next: string; page: string }
}) =>
  pages > 1 ? (
    <div className="flex items-center justify-end gap-2 text-sm">
      <span className="text-muted-foreground">{labels.page}</span>
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>{labels.previous}</Button>
      <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>{labels.next}</Button>
    </div>
  ) : null

/** Whole days between two dates, at least 1. */
export const stayDays = (from: string, to?: string | null) =>
  Math.max(1, Math.ceil(((to ? new Date(to) : new Date()).getTime() - new Date(from).getTime()) / 86_400_000))

/** Today's clinic date as YYYY-MM-DD (for date inputs). */
export const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date())
