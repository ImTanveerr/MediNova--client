"use client"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useT } from "@/i18n/I18nProvider"
import { createDiagnosticTestAction, updateDiagnosticTestAction } from "@/services/diagnostic.services"
import { type IDiagnosticTest, type IResultParameter } from "@/types/diagnostic.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2, Plus, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface DiagnosticTestFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit this test; create a new one when empty. */
  test?: IDiagnosticTest | null
  /** Existing categories, offered as suggestions. */
  categories: string[]
}

type Param = { name: string; unit: string; low: string; high: string }
type Values = { name: string; category: string; price: string; preparation: string; description: string; isActive: boolean; params: Param[] }

const text = (n?: number | null) => (typeof n === "number" ? String(n) : "")
const num = (s: string) => (s.trim() === "" ? null : Number(s))

const toValues = (test?: IDiagnosticTest | null): Values => ({
  name: test?.name ?? "",
  category: test?.category ?? "",
  price: test ? String(test.price) : "",
  preparation: test?.preparation ?? "",
  description: test?.description ?? "",
  isActive: test?.isActive ?? true,
  params: (test?.parameters ?? []).map((p) => ({ name: p.name, unit: p.unit ?? "", low: text(p.low), high: text(p.high) })),
})

const DiagnosticTestFormDialog = ({ open, onOpenChange, test, categories }: DiagnosticTestFormDialogProps) => {
  const tt = useT()
  const t = tt.admin.testForm
  const p = tt.lab.params
  const isEdit = !!test
  const queryClient = useQueryClient()
  const [values, setValues] = useState<Values>(() => toValues(test))
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)

  // Reset whenever the dialog opens for a different test.
  const key = open ? (test?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setValues(toValues(test))
    setErrors({})
  }

  const set = <K extends keyof Values>(field: K, value: Values[K]) => setValues((v) => ({ ...v, [field]: value }))
  const setParam = (index: number, patch: Partial<Param>) =>
    setValues((v) => ({ ...v, params: v.params.map((row, i) => (i === index ? { ...row, ...patch } : row)) }))

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (parameters: IResultParameter[]) => {
      const payload = {
        name: values.name.trim(),
        category: values.category.trim() || null,
        price: Number(values.price),
        preparation: values.preparation.trim() || null,
        description: values.description.trim() || null,
        isActive: values.isActive,
        parameters: parameters.length ? parameters : null,
      }
      return isEdit ? updateDiagnosticTestAction(test!.id, payload) : createDiagnosticTestAction(payload)
    },
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (values.name.trim().length < 2) next.name = t.nameRequired
    const price = Number(values.price)
    if (!values.price.trim() || !Number.isFinite(price) || price <= 0) next.price = t.priceRequired

    const rows = values.params.filter((r) => r.name.trim() || r.unit.trim() || r.low.trim() || r.high.trim())
    const parameters = rows.map((r) => ({ name: r.name.trim(), unit: r.unit.trim() || null, low: num(r.low), high: num(r.high) }))
    if (rows.some((r) => !r.name.trim())) next.params = t.paramNeedsName
    else if (parameters.some((r) => (r.low !== null && !Number.isFinite(r.low)) || (r.high !== null && !Number.isFinite(r.high)) || (r.low !== null && r.high !== null && r.low > r.high))) {
      next.params = t.paramBadRange
    }
    setErrors(next)
    if (Object.keys(next).length) return

    const result = await mutateAsync(parameters)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(isEdit ? t.updated : t.added)
    void queryClient.invalidateQueries({ queryKey: ["diagnostic-tests"] })
    void queryClient.invalidateQueries({ queryKey: ["diagnostic-orders"] })
    onOpenChange(false)
  }

  const priceChanged = isEdit && values.price.trim() !== "" && Number(values.price) !== test?.price

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{isEdit ? t.editTitle : t.addTitle}</DialogTitle>
            <DialogDescription>{t.lead}</DialogDescription>
          </DialogHeader>

          <FormInput id="dt-name" label={t.name} placeholder={t.namePlaceholder} maxLength={120} value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="dt-category"
              label={t.category}
              placeholder={t.categoryPlaceholder}
              list="dt-categories"
              maxLength={60}
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
            />
            <FormInput
              id="dt-price"
              label={t.price}
              type="number"
              inputMode="decimal"
              min={1}
              step="any"
              placeholder={t.pricePlaceholder}
              value={values.price}
              onChange={(e) => set("price", e.target.value)}
              error={errors.price}
              hint={priceChanged ? t.priceChanged : undefined}
            />
          </div>
          <datalist id="dt-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
          <FormInput
            id="dt-preparation"
            label={t.preparation}
            placeholder={t.preparationPlaceholder}
            maxLength={200}
            value={values.preparation}
            onChange={(e) => set("preparation", e.target.value)}
            hint={t.preparationHint}
          />
          <FormTextarea
            id="dt-description"
            label={t.description}
            rows={3}
            maxLength={1000}
            placeholder={t.descriptionPlaceholder}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
          />

          {/* Values the lab measures, so results can be entered in the app with normal ranges. */}
          <fieldset className="space-y-2 rounded-xl border p-4">
            <legend className="px-1 text-sm font-medium">{p.title}</legend>
            <p className="text-xs text-muted-foreground">{p.hint}</p>
            {values.params.length === 0 && <p className="text-xs text-muted-foreground">{p.none}</p>}
            {values.params.map((row, index) => {
              const id = (field: string) => `dt-param-${index}-${field}`
              return (
                <div key={index} className="grid grid-cols-2 gap-2 sm:grid-cols-[1.6fr_0.8fr_0.7fr_0.7fr_auto] sm:items-end">
                  <label htmlFor={id("name")} className="col-span-2 space-y-1 sm:col-span-1">
                    <span className="text-xs text-muted-foreground">{t.paramName}</span>
                    <Input id={id("name")} value={row.name} placeholder={t.paramNamePlaceholder} maxLength={80} onChange={(e) => setParam(index, { name: e.target.value })} />
                  </label>
                  <label htmlFor={id("unit")} className="space-y-1">
                    <span className="text-xs text-muted-foreground">{t.paramUnit}</span>
                    <Input id={id("unit")} value={row.unit} placeholder="g/dL" maxLength={20} onChange={(e) => setParam(index, { unit: e.target.value })} />
                  </label>
                  <label htmlFor={id("low")} className="space-y-1">
                    <span className="text-xs text-muted-foreground">{t.paramLow}</span>
                    <Input id={id("low")} inputMode="decimal" value={row.low} onChange={(e) => setParam(index, { low: e.target.value })} />
                  </label>
                  <label htmlFor={id("high")} className="space-y-1">
                    <span className="text-xs text-muted-foreground">{t.paramHigh}</span>
                    <Input id={id("high")} inputMode="decimal" value={row.high} onChange={(e) => setParam(index, { high: e.target.value })} />
                  </label>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="justify-self-end text-muted-foreground"
                    aria-label={t.removeParam}
                    onClick={() => set("params", values.params.filter((_, i) => i !== index))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={values.params.length >= 40}
              onClick={() => set("params", [...values.params, { name: "", unit: "", low: "", high: "" }])}
            >
              <Plus className="h-4 w-4" />
              {p.add}
            </Button>
            {errors.params && <p role="alert" className="text-sm text-destructive">{errors.params}</p>}
          </fieldset>

          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <Checkbox checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked === true)} className="mt-0.5" />
            <span>
              {t.active}
              <span className="block text-xs text-muted-foreground">{t.activeHint}</span>
            </span>
          </label>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>{t.cancel}</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? t.save : t.add}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default DiagnosticTestFormDialog
