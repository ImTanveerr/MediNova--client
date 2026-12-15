"use client"

import { FlagBadge, flagOf } from "@/components/shared/LabResults"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { clearTestResultsAction, saveTestResultsAction } from "@/services/diagnostic.services"
import { type ILabResult, type IOrderedTest } from "@/types/diagnostic.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2, Plus, Trash2, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

type Row = { name: string; value: string; unit: string; low: string; high: string; note: string }

const EMPTY_ROW: Row = { name: "", value: "", unit: "", low: "", high: "", note: "" }
const toText = (n: number | null | undefined) => (typeof n === "number" ? String(n) : "")
const toNumber = (text: string) => (text.trim() === "" ? null : Number(text))

/** Rows to start from: entered results, else the catalog's values, else one empty row. */
const initialRows = (test: IOrderedTest): Row[] => {
  if (test.results?.length) {
    return test.results.map((r) => ({ name: r.name, value: r.value, unit: r.unit ?? "", low: toText(r.low), high: toText(r.high), note: r.note ?? "" }))
  }
  if (test.parameters?.length) {
    return test.parameters.map((p) => ({ ...EMPTY_ROW, name: p.name, unit: p.unit ?? "", low: toText(p.low), high: toText(p.high) }))
  }
  return [{ ...EMPTY_ROW }]
}

/** Admin: type in a test's result values (replaces earlier ones) or remove them. */
const LabResultsEntryDialog = ({ test, onOpenChange }: { test: IOrderedTest | null; onOpenChange: (open: boolean) => void }) => {
  const t = useT().lab.entry
  const queryClient = useQueryClient()
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState<string>()
  const [prevId, setPrevId] = useState<string | null>(null)

  if ((test?.id ?? null) !== prevId) {
    setPrevId(test?.id ?? null)
    setRows(test ? initialRows(test) : [])
    setError(undefined)
  }

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["diagnostic-orders"] })

  const save = useMutation({
    mutationFn: (results: Omit<ILabResult, "flag">[]) => saveTestResultsAction(test!.id, results),
  })
  const clear = useMutation({ mutationFn: () => clearTestResultsAction(test!.id) })

  const update = (index: number, patch: Partial<Row>) => setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const filled = rows.filter((r) => Object.values(r).some((v) => v.trim()))
    if (!filled.length) return setError(t.needRow)
    if (filled.some((r) => !r.name.trim())) return setError(t.needName)
    if (filled.some((r) => !r.value.trim())) return setError(t.needValue)
    const results = filled.map((r) => ({
      name: r.name.trim(),
      value: r.value.trim(),
      unit: r.unit.trim() || null,
      low: toNumber(r.low),
      high: toNumber(r.high),
      note: r.note.trim() || null,
    }))
    if (results.some((r) => (r.low !== null && !Number.isFinite(r.low)) || (r.high !== null && !Number.isFinite(r.high)) || (r.low !== null && r.high !== null && r.low > r.high))) {
      return setError(t.badRange)
    }
    setError(undefined)
    const result = await save.mutateAsync(results)
    if (!result.success) return void toast.error(result.message)
    toast.success(t.saved)
    refresh()
    onOpenChange(false)
  }

  const removeAll = async () => {
    const result = await clear.mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(t.cleared)
    refresh()
    onOpenChange(false)
  }

  const busy = save.isPending || clear.isPending

  return (
    <Dialog open={!!test} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{fmt(t.title, { test: test?.name ?? "" })}</DialogTitle>
            <DialogDescription>
              {t.lead} {!test?.results?.length && test?.parameters?.length ? t.fromCatalog : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
            {rows.map((row, index) => {
              const flag = flagOf({ value: row.value, low: toNumber(row.low), high: toNumber(row.high) })
              const id = (field: string) => `result-${index}-${field}`
              return (
                <fieldset key={index} className="grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-[1.6fr_1fr_0.8fr_0.7fr_0.7fr_auto] sm:items-end">
                  <legend className="sr-only">{row.name || `${t.name} ${index + 1}`}</legend>
                  <label className="col-span-2 space-y-1 sm:col-span-1" htmlFor={id("name")}>
                    <span className="text-xs text-muted-foreground">{t.name}</span>
                    <Input id={id("name")} value={row.name} placeholder={t.namePlaceholder} maxLength={80} onChange={(e) => update(index, { name: e.target.value })} />
                  </label>
                  <label className="space-y-1" htmlFor={id("value")}>
                    <span className="flex items-center justify-between gap-1 text-xs text-muted-foreground">
                      {t.value}
                      <FlagBadge flag={flag} />
                    </span>
                    <Input id={id("value")} value={row.value} placeholder={t.valuePlaceholder} maxLength={60} onChange={(e) => update(index, { value: e.target.value })} />
                  </label>
                  <label className="space-y-1" htmlFor={id("unit")}>
                    <span className="text-xs text-muted-foreground">{t.unit}</span>
                    <Input id={id("unit")} value={row.unit} placeholder="g/dL" maxLength={20} onChange={(e) => update(index, { unit: e.target.value })} />
                  </label>
                  <label className="space-y-1" htmlFor={id("low")}>
                    <span className="text-xs text-muted-foreground">{t.low}</span>
                    <Input id={id("low")} inputMode="decimal" value={row.low} onChange={(e) => update(index, { low: e.target.value })} />
                  </label>
                  <label className="space-y-1" htmlFor={id("high")}>
                    <span className="text-xs text-muted-foreground">{t.high}</span>
                    <Input id={id("high")} inputMode="decimal" value={row.high} onChange={(e) => update(index, { high: e.target.value })} />
                  </label>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="justify-self-end text-muted-foreground"
                    aria-label={t.removeRow}
                    disabled={rows.length === 1}
                    onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <label className="col-span-2 space-y-1 sm:col-span-6" htmlFor={id("note")}>
                    <span className="text-xs text-muted-foreground">{t.note}</span>
                    <Input id={id("note")} value={row.note} maxLength={200} onChange={(e) => update(index, { note: e.target.value })} />
                  </label>
                </fieldset>
              )
            })}
            <Button type="button" variant="outline" size="sm" disabled={rows.length >= 40} onClick={() => setRows((current) => [...current, { ...EMPTY_ROW }])}>
              <Plus className="h-4 w-4" />
              {t.addRow}
            </Button>
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <DialogFooter className="gap-2 sm:justify-between">
            {test?.results?.length ? (
              <Button type="button" variant="ghost" className="text-destructive hover:text-destructive" disabled={busy} onClick={() => void removeAll()}>
                <Trash2 className="h-4 w-4" />
                {t.clear}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>{t.cancel}</Button>
              <Button type="submit" disabled={busy}>
                {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {save.isPending ? t.saving : t.save}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default LabResultsEntryDialog
