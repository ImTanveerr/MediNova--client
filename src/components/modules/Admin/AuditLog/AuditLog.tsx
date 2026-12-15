"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDateTime } from "@/lib/format"
import { getAuditLog } from "@/services/audit.services"
import { type IAuditEntry } from "@/types/audit.types"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, Loader2, ScrollText } from "lucide-react"
import { useState } from "react"

type Dict = ReturnType<typeof useT>["audit"]

const actionLabel = (t: Dict, action: string) => (t.actions as Record<string, string>)[action] ?? action

const groupOf = (action: string) => action.split(".")[0]

/** "status: BLOCKED · reason: …" from the few decision fields the server keeps. */
const DetailChips = ({ details }: { details: IAuditEntry["details"] }) => {
  if (!details) return <span className="text-muted-foreground">—</span>
  const entries = Object.entries(details)
  if (!entries.length) return <span className="text-muted-foreground">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {entries.map(([key, value]) => (
        <span key={key} className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
          {key}: <span className="font-medium text-foreground">{String(value)}</span>
        </span>
      ))}
    </div>
  )
}

const Who = ({ entry, t }: { entry: IAuditEntry; t: Dict }) => {
  if (!entry.actorId) return <span className="text-muted-foreground">{t.system}</span>
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">{entry.actor?.name ?? t.deletedAccount}</p>
      {entry.actorRole && <p className="text-xs text-muted-foreground">{t.roles[entry.actorRole]}</p>}
    </div>
  )
}

const AuditLog = () => {
  const t = useT().audit
  const [page, setPage] = useState(1)
  const [action, setAction] = useState("ALL")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["audit-log", page, action, from, to],
    queryFn: () => getAuditLog({ page, action: action === "ALL" ? undefined : action, from, to }),
    placeholderData: keepPreviousData,
  })
  const entries = data?.data ?? []
  const pages = data?.meta?.totalPages ?? 1

  const resetTo = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }
  const filtered = action !== "ALL" || from || to

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <ScrollText className="size-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
          <p className="text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4">
        <div className="space-y-1.5">
          <Label htmlFor="audit-action">{t.filters.action}</Label>
          <Select value={action} onValueChange={resetTo(setAction)}>
            <SelectTrigger id="audit-action" className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t.filters.all}</SelectItem>
              {Object.entries(t.groups).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="audit-from">{t.filters.from}</Label>
          <Input id="audit-from" type="date" value={from} max={to || undefined} onChange={(e) => resetTo(setFrom)(e.target.value)} className="w-40" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="audit-to">{t.filters.to}</Label>
          <Input id="audit-to" type="date" value={to} min={from || undefined} onChange={(e) => resetTo(setTo)(e.target.value)} className="w-40" />
        </div>
        {filtered && (
          <Button
            variant="ghost"
            onClick={() => {
              setAction("ALL")
              setFrom("")
              setTo("")
              setPage(1)
            }}
          >
            {t.filters.clear}
          </Button>
        )}
        {isFetching && !isLoading && <Loader2 className="mb-2.5 size-4 animate-spin text-muted-foreground" aria-hidden />}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
        </div>
      ) : isError ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">{t.error}</p>
      ) : !entries.length ? (
        <p className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">{t.columns.when}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.columns.who}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.columns.action}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.columns.record}</th>
                <th scope="col" className="px-4 py-3 font-medium">{t.columns.details}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entries.map((entry) => (
                <tr key={entry.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDateTime(entry.createdAt)}</td>
                  <td className="px-4 py-3"><Who entry={entry} t={t} /></td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{actionLabel(t, entry.action)}</p>
                    <Badge variant="outline" className="mt-1 font-normal">
                      {(t.groups as Record<string, string>)[groupOf(entry.action)] ?? groupOf(entry.action)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {entry.entityId ? (
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs" title={entry.entityId}>
                        {entry.entityId.slice(0, 8)}
                      </code>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                    {entry.requestId && (
                      <p className="mt-1 text-xs text-muted-foreground" title={entry.requestId}>
                        {t.reference}: {entry.requestId.slice(0, 8)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3"><DetailChips details={entry.details} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-end gap-2" aria-label={t.title}>
          <span className="text-sm text-muted-foreground">{fmt(t.page, { page, pages })}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
            <ChevronLeft className="size-4" aria-hidden /> {t.previous}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= pages}>
            {t.next} <ChevronRight className="size-4" aria-hidden />
          </Button>
        </nav>
      )}
    </div>
  )
}

export default AuditLog
