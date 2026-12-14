"use client"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCurrency } from "@/lib/format"
import { getDiagnosticTests } from "@/services/diagnostic.services"
import { createHealthPlanAction, updateHealthPlanAction } from "@/services/healthPlan.services"
import { type IHealthPlan } from "@/types/healthPlan.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

type Values = {
  name: string; summary: string; audience: string; description: string; price: string; features: string
  includesConsultation: boolean; isActive: boolean; sortOrder: string; testIds: string[]
}

const toValues = (plan?: IHealthPlan | null): Values => ({
  name: plan?.name ?? "",
  summary: plan?.summary ?? "",
  audience: plan?.audience ?? "",
  description: plan?.description ?? "",
  price: plan ? String(plan.price) : "",
  features: plan?.features.join("\n") ?? "",
  includesConsultation: plan?.includesConsultation ?? true,
  isActive: plan?.isActive ?? true,
  sortOrder: plan ? String(plan.sortOrder) : "0",
  testIds: plan?.tests.map((t) => t.id) ?? [],
})

const HealthPlanFormDialog = ({ open, onOpenChange, plan }: { open: boolean; onOpenChange: (open: boolean) => void; plan?: IHealthPlan | null }) => {
  const isEdit = !!plan
  const queryClient = useQueryClient()
  const [values, setValues] = useState<Values>(() => toValues(plan))
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [testSearch, setTestSearch] = useState("")
  const [prevKey, setPrevKey] = useState<string | null>(null)
  const key = open ? (plan?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setValues(toValues(plan))
    setErrors({})
    setTestSearch("")
  }
  const set = <K extends keyof Values>(field: K, value: Values[K]) => setValues((v) => ({ ...v, [field]: value }))

  const { data: testsResponse } = useQuery({ queryKey: ["diagnostic-tests", "admin"], queryFn: () => getDiagnosticTests(), enabled: open })
  const tests = useMemo(() => testsResponse?.data ?? [], [testsResponse])
  const visibleTests = tests.filter((t) => (t.isActive || values.testIds.includes(t.id)) && t.name.toLowerCase().includes(testSearch.trim().toLowerCase()))
  const testsValue = tests.filter((t) => values.testIds.includes(t.id)).reduce((sum, t) => sum + t.price, 0)

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => {
      const payload = {
        name: values.name.trim(),
        summary: values.summary.trim(),
        audience: values.audience.trim() || null,
        description: values.description.trim() || null,
        price: Number(values.price),
        features: values.features.split("\n").map((f) => f.trim()).filter(Boolean),
        includesConsultation: values.includesConsultation,
        isActive: values.isActive,
        sortOrder: Number(values.sortOrder) || 0,
        testIds: values.testIds,
      }
      return isEdit ? updateHealthPlanAction(plan!.id, payload) : createHealthPlanAction(payload)
    },
  })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (values.name.trim().length < 3) next.name = "Enter the plan name"
    if (values.summary.trim().length < 5) next.summary = "Add a one-line summary"
    const price = Number(values.price)
    if (!Number.isFinite(price) || price <= 0) next.price = "Enter a price above 0"
    if (!values.testIds.length && !values.includesConsultation) next.testIds = "Include at least one test or a consultation"
    setErrors(next)
    if (Object.keys(next).length) return
    const result = await mutateAsync()
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(isEdit ? "Plan updated" : "Plan created")
    void queryClient.invalidateQueries({ queryKey: ["health-plans"] })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit plan" : "New health plan"}</DialogTitle>
            <DialogDescription>Patients see active plans on the Health Plans page and can request them.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput id="hp-name" label="Plan name" maxLength={80} placeholder="e.g. Diabetes checkup" value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <FormInput id="hp-price" label="Plan price (BDT)" type="number" inputMode="decimal" min={1} step="any" value={values.price} onChange={(e) => set("price", e.target.value)} error={errors.price}
              hint={testsValue ? `Selected tests cost ${formatCurrency(testsValue)} separately` : undefined} />
          </div>
          <FormInput id="hp-summary" label="One-line summary" maxLength={160} placeholder="e.g. Sugar, kidney and cholesterol checks with a doctor's review" value={values.summary} onChange={(e) => set("summary", e.target.value)} error={errors.summary} />
          <FormInput id="hp-audience" label="Who it's for (optional)" maxLength={120} placeholder="e.g. Adults with diabetes or pre-diabetes" value={values.audience} onChange={(e) => set("audience", e.target.value)} />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Included tests</legend>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={testSearch} onChange={(e) => setTestSearch(e.target.value)} placeholder="Search tests…" aria-label="Search tests" className="pl-9" />
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border p-2">
              {tests.length === 0 && <p className="p-2 text-sm text-muted-foreground">Add tests under Diagnostic Tests first.</p>}
              {visibleTests.map((t) => (
                <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
                  <Checkbox
                    checked={values.testIds.includes(t.id)}
                    onCheckedChange={(checked) => set("testIds", checked === true ? [...values.testIds, t.id] : values.testIds.filter((x) => x !== t.id))}
                  />
                  <span className="flex-1">{t.name}{!t.isActive && <span className="text-muted-foreground"> (inactive)</span>}</span>
                  <span className="tabular-nums text-muted-foreground">{formatCurrency(t.price)}</span>
                </label>
              ))}
            </div>
            {errors.testIds && <p role="alert" className="text-sm text-destructive">{errors.testIds}</p>}
          </fieldset>

          <FormTextarea id="hp-features" label="Other benefits (optional, one per line)" rows={3} value={values.features} onChange={(e) => set("features", e.target.value)} placeholder={"Free follow-up within 30 days\nDiet chart"} />
          <FormTextarea id="hp-description" label="Description (optional)" rows={3} maxLength={2000} value={values.description} onChange={(e) => set("description", e.target.value)} />

          <div className="flex flex-wrap items-end gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox checked={values.includesConsultation} onCheckedChange={(c) => set("includesConsultation", c === true)} /> Includes a doctor consultation
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox checked={values.isActive} onCheckedChange={(c) => set("isActive", c === true)} /> Shown to patients
            </label>
            <div className="grid gap-1">
              <Label htmlFor="hp-order" className="text-xs">Order on the page</Label>
              <Input id="hp-order" type="number" min={0} className="h-9 w-24" value={values.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending && <Loader2 className="size-4 animate-spin" />}{isEdit ? "Save changes" : "Create plan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default HealthPlanFormDialog
