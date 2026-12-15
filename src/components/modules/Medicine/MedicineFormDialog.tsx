"use client"
import { useT } from "@/i18n/I18nProvider"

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
  const tx = useT().mgmt.medicineForm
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
    if (values.name.trim().length < 2) next.name = tx.enterBrandName
    if (values.genericName.trim().length < 2) next.genericName = tx.enterGenericName
    const price = Number(values.unitPrice)
    if (!Number.isFinite(price) || price <= 0) next.unitPrice = tx.enterPriceAbove0
    setErrors(next)
    if (Object.keys(next).length) return
    const result = await mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(isEdit ? tx.medicineUpdated : tx.medicineAdded)
    void queryClient.invalidateQueries({ queryKey: ["medicines"] })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? tx.editMedicine : tx.addMedicine}</DialogTitle>
            <DialogDescription>{tx.shownPublicPriceList}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput id="md-name" label={tx.brandName} placeholder={tx.eGNapa} maxLength={80} value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
            <FormInput id="md-generic" label={tx.genericName} placeholder={tx.eGParacetamol} maxLength={120} value={values.genericName} onChange={(e) => set("genericName", e.target.value)} error={errors.genericName} />
            <FormInput id="md-strength" label={tx.strengthOptional} placeholder={tx.eG500Mg} maxLength={40} value={values.strength} onChange={(e) => set("strength", e.target.value)} />
            <div className="grid gap-2">
              <Label htmlFor="md-form">{tx.form}</Label>
              <Select value={values.form} onValueChange={(v) => set("form", v as MedicineForm)}>
                <SelectTrigger id="md-form" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{MEDICINE_FORMS.map((f) => <SelectItem key={f} value={f}>{FORM_LABEL[f]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <FormInput id="md-maker" label={tx.manufacturerOptional} maxLength={80} value={values.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} />
            <FormInput id="md-price" label={`Price (BDT, ${UNIT_LABEL[values.form]})`} type="number" inputMode="decimal" min={0.01} step="any" value={values.unitPrice} onChange={(e) => set("unitPrice", e.target.value)} error={errors.unitPrice} />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm"><Checkbox checked={values.requiresPrescription} onCheckedChange={(c) => set("requiresPrescription", c === true)} /> {tx.needsRx}</label>
            <label className="flex cursor-pointer items-center gap-2 text-sm"><Checkbox checked={values.isActive} onCheckedChange={(c) => set("isActive", c === true)} /> {tx.stockShown}</label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>{tx.cancel}</Button>
            <Button type="submit" disabled={isPending}>{isPending && <Loader2 className="size-4 animate-spin" />}{isEdit ? tx.saveChanges : tx.addMedicine2}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default MedicineFormDialog
