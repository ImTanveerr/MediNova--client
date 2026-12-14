"use client"

import { FormInput } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FORM_LABEL, UNIT_LABEL } from "@/lib/medicineLabels"
import { createMedicineAction, updateMedicineAction } from "@/services/medicine.services"
import { MEDICINE_FORMS, type IMedicine, type MedicineForm } from "@/types/medicine.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

type Values = { name: string; genericName: string; strength: string; form: MedicineForm; manufacturer: string; unitPrice: string; requiresPrescription: boolean; isActive: boolean }

const toValues = (m?: IMedicine | null): Values => ({
  name: m?.name ?? "",
  genericName: m?.genericName ?? "",
  strength: m?.strength ?? "",
  form: m?.form ?? "TABLET",
  manufacturer: m?.manufacturer ?? "",
  unitPrice: m ? String(m.unitPrice) : "",
  requiresPrescription: m?.requiresPrescription ?? false,
  isActive: m?.isActive ?? true,
})

const MedicineFormDialog = ({ open, onOpenChange, medicine }: { open: boolean; onOpenChange: (open: boolean) => void; medicine?: IMedicine | null }) => {
  const isEdit = !!medicine
  const queryClient = useQueryClient()
  const [values, setValues] = useState<Values>(() => toValues(medicine))
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)
  const key = open ? (medicine?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setValues(toValues(medicine))
    setErrors({})
  }
  const set = <K extends keyof Values>(field: K, value: Values[K]) => setValues((v) => ({ ...v, [field]: value }))

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => {
      const payload = {
        name: values.name.trim(),
        genericName: values.genericName.trim(),
        strength: values.strength.trim() || null,
        form: values.form,
        manufacturer: values.manufacturer.trim() || null,
        unitPrice: Number(values.unitPrice),
        requiresPrescription: values.requiresPrescription,
        isActive: values.isActive,
      }
      return isEdit ? updateMedicineAction(medicine!.id, payload) : createMedicineAction(payload)
    },
  })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (values.name.trim().length < 2) next.name = "Enter the brand name"
    if (values.genericName.trim().length < 2) next.genericName = "Enter the generic name"
    const price = Number(values.unitPrice)
    if (!Number.isFinite(price) || price <= 0) next.unitPrice = "Enter a price above 0"
    setErrors(next)
    if (Object.keys(next).length) return
    const result = await mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(isEdit ? "Medicine updated" : "Medicine added")
    void queryClient.invalidateQueries({ queryKey: ["medicines"] })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit medicine" : "Add a medicine"}</DialogTitle>
            <DialogDescription>Shown on the public price list when active. Price changes don&apos;t affect orders already placed.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput id="md-name" label="Brand name" placeholder="e.g. Napa" maxLength={80} value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <FormInput id="md-generic" label="Generic name" placeholder="e.g. Paracetamol" maxLength={120} value={values.genericName} onChange={(e) => set("genericName", e.target.value)} error={errors.genericName} />
            <FormInput id="md-strength" label="Strength (optional)" placeholder="e.g. 500 mg" maxLength={40} value={values.strength} onChange={(e) => set("strength", e.target.value)} />
            <div className="grid gap-2">
              <Label htmlFor="md-form">Form</Label>
              <Select value={values.form} onValueChange={(v) => set("form", v as MedicineForm)}>
                <SelectTrigger id="md-form" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{MEDICINE_FORMS.map((f) => <SelectItem key={f} value={f}>{FORM_LABEL[f]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <FormInput id="md-maker" label="Manufacturer (optional)" maxLength={80} value={values.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} />
            <FormInput id="md-price" label={`Price (BDT, ${UNIT_LABEL[values.form]})`} type="number" inputMode="decimal" min={0.01} step="any" value={values.unitPrice} onChange={(e) => set("unitPrice", e.target.value)} error={errors.unitPrice} />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm"><Checkbox checked={values.requiresPrescription} onCheckedChange={(c) => set("requiresPrescription", c === true)} /> Needs a prescription (Rx)</label>
            <label className="flex cursor-pointer items-center gap-2 text-sm"><Checkbox checked={values.isActive} onCheckedChange={(c) => set("isActive", c === true)} /> In stock / shown</label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending && <Loader2 className="size-4 animate-spin" />}{isEdit ? "Save changes" : "Add medicine"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default MedicineFormDialog
