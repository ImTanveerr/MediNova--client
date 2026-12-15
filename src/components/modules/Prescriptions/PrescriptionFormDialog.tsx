"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getDiagnosticTests } from "@/services/diagnostic.services"
import { createPrescriptionAction, updatePrescriptionAction } from "@/services/medical.services"
import { type IDiagnosticTest } from "@/types/diagnostic.types"
import { type IPrescription, type IPrescriptionMedicine, type IPrescriptionTest, type MealTiming } from "@/types/medical.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { AlertTriangle, FlaskConical, Loader2, Pill, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import DiagnosticTestPicker from "./DiagnosticTestPicker"

interface PrescriptionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Create mode: the appointment to prescribe for. */
  appointmentId?: string | null
  patientName?: string
  /** Edit mode: the prescription to update. */
  prescription?: IPrescription | null
}

type MedicineDraft = { key: number; name: string; dosage: string; morning: boolean; noon: boolean; night: boolean; mealTiming: MealTiming; duration: string; notes: string }
/** A test on the prescription. `diagnosticTestId` is null for older free-text tests, which must be re-picked. */
type TestDraft = { key: number; diagnosticTestId: string | null; name: string; price: number | null; preparation: string | null; notes: string }

let nextKey = 1
const newMedicine = (from?: IPrescriptionMedicine): MedicineDraft => ({
  key: nextKey++,
  name: from?.name ?? "",
  dosage: from?.dosage ?? "",
  morning: from?.morning ?? false,
  noon: from?.noon ?? false,
  night: from?.night ?? false,
  mealTiming: from?.mealTiming ?? "AFTER_MEAL",
  duration: from?.duration ?? "",
  notes: from?.notes ?? "",
})
const testFromPrescription = (from: IPrescriptionTest): TestDraft => ({
  key: nextKey++,
  diagnosticTestId: from.diagnosticTestId ?? null,
  name: from.name,
  price: from.price ?? null,
  preparation: null,
  notes: from.notes ?? "",
})
const testFromCatalog = (test: IDiagnosticTest): TestDraft => ({
  key: nextKey++,
  diagnosticTestId: test.id,
  name: test.name,
  price: test.price,
  preparation: test.preparation,
  notes: "",
})

const DURATIONS = ["3 days", "5 days", "7 days", "10 days", "14 days", "1 month", "3 months", "Continue"]

const toDateInput = (value?: string | Date | null) => {
  if (!value) return ""
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd")
}

const blankToNull = (value: string) => value.trim() || null

/** A compact on/off button used for Morning / Noon / Night and the meal choice. */
const Toggle = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onClick}
    className={cn(
      "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-muted-foreground hover:bg-muted",
    )}
  >
    {children}
  </button>
)

type FormErrors = { form?: string; followUp?: string; medicines?: Record<number, string>; tests?: Record<number, string> }

const PrescriptionFormDialog = ({ open, onOpenChange, appointmentId, patientName, prescription }: PrescriptionFormDialogProps) => {
  const tx = useT().doc.rxForm
  const isEdit = !!prescription
  const queryClient = useQueryClient()
  const [medicines, setMedicines] = useState<MedicineDraft[]>([])
  const [tests, setTests] = useState<TestDraft[]>([])
  const [advice, setAdvice] = useState("")
  const [followUpDate, setFollowUpDate] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)

  // Reset the form each time it opens for a different appointment or prescription.
  const key = open ? (prescription?.id ?? appointmentId ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setErrors({})
    setMedicines(prescription ? (prescription.medicines ?? []).map((m) => newMedicine(m)) : [newMedicine()])
    setTests((prescription?.tests ?? []).map(testFromPrescription))
    setAdvice(prescription?.instructions ?? "")
    setFollowUpDate(toDateInput(prescription?.followUpDate))
  }

  const updateMedicine = (rowKey: number, patch: Partial<MedicineDraft>) =>
    setMedicines((list) => list.map((m) => (m.key === rowKey ? { ...m, ...patch } : m)))
  const updateTest = (rowKey: number, patch: Partial<TestDraft>) =>
    setTests((list) => list.map((t) => (t.key === rowKey ? { ...t, ...patch } : t)))

  // The clinic's test catalog (active tests only for doctors).
  const catalogQuery = useQuery({
    queryKey: ["diagnostic-tests", "catalog"],
    queryFn: () => getDiagnosticTests(),
    enabled: open,
    staleTime: 60_000,
  })
  const catalog = catalogQuery.data?.data ?? []

  // Rows the doctor added but left completely empty are ignored.
  const filledMedicines = medicines.filter((m) => m.name.trim() || m.dosage.trim() || m.duration.trim() || m.notes.trim())
  const testsTotal = tests.reduce((sum, t) => sum + (t.diagnosticTestId ? (t.price ?? 0) : 0), 0)

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      // Backend expects an ISO date string.
      const followUp = followUpDate ? new Date(`${followUpDate}T00:00:00`).toISOString() : undefined
      const payload = {
        instructions: blankToNull(advice),
        followUpDate: followUp,
        medicines: filledMedicines.map((m) => ({
          name: m.name.trim(),
          dosage: blankToNull(m.dosage),
          morning: m.morning,
          noon: m.noon,
          night: m.night,
          mealTiming: m.mealTiming,
          duration: blankToNull(m.duration),
          notes: blankToNull(m.notes),
        })),
        tests: tests
          .filter((t) => t.diagnosticTestId)
          .map((t) => ({ diagnosticTestId: t.diagnosticTestId!, notes: blankToNull(t.notes) })),
      }
      if (isEdit && prescription) return updatePrescriptionAction(prescription.id, payload)
      return createPrescriptionAction({ appointmentId: appointmentId!, ...payload })
    },
  })

  const validate = () => {
    const next: FormErrors = {}
    const medicineErrors: Record<number, string> = {}
    filledMedicines.forEach((m) => {
      if (!m.name.trim()) medicineErrors[m.key] = tx.enterMedicineName
    })
    const testErrors: Record<number, string> = {}
    tests.forEach((t) => {
      if (!t.diagnosticTestId) testErrors[t.key] = tx.testIsnTCatalog
    })
    if (Object.keys(medicineErrors).length) next.medicines = medicineErrors
    if (Object.keys(testErrors).length) next.tests = testErrors
    if (!filledMedicines.length && !tests.length && !advice.trim()) next.form = tx.addLeastOneMedicine
    if (!isEdit && !followUpDate) next.followUp = tx.pickFollowUpDate
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate()) return

    const result = await mutateAsync()
    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(isEdit ? tx.prescriptionUpdatedReSent : tx.prescriptionCreatedEmailedPatient)
    onOpenChange(false)
    void queryClient.invalidateQueries({ queryKey: ["prescriptions"] })
    void queryClient.invalidateQueries({ queryKey: ["appointments"] })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <form onSubmit={handleSubmit} noValidate className="flex max-h-[90vh] flex-col">
          <DialogHeader className="shrink-0 border-b px-6 py-5 pr-14">
            <DialogTitle>{isEdit ? tx.editPrescription : tx.writePrescription}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? fmt(tx.newPdfEmailed, { name: prescription?.patient?.name ?? tx.thePatient })
                : fmt(tx.pdfEmailed, { name: patientName ?? tx.thePatient })}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-5">
            {/* Medicines */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Pill className="size-4 text-primary" /> {tx.medicines}
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{filledMedicines.length}</span>
                </h3>
                <Button type="button" size="sm" variant="outline" onClick={() => setMedicines((list) => [...list, newMedicine()])}>
                  <Plus className="size-4" /> {tx.addMedicine}
                </Button>
              </div>

              {medicines.length === 0 && (
                <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{tx.noMedicinesAddOne}</p>
              )}

              {medicines.map((m, index) => {
                const code = [m.morning, m.noon, m.night].map((on) => (on ? 1 : 0)).join(" + ")
                const anyTime = m.morning || m.noon || m.night
                const nameError = errors.medicines?.[m.key]
                return (
                  <div key={m.key} className="space-y-3 rounded-xl border bg-card p-3 sm:p-4">
                    <div className="flex items-start gap-2">
                      <span className="mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {index + 1}
                      </span>
                      <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_9rem]">
                        <div>
                          <Input
                            aria-label={fmt(tx.ariaName, { n: index + 1 })}
                            placeholder={tx.medicineNameStrengthE}
                            value={m.name}
                            maxLength={120}
                            aria-invalid={!!nameError}
                            onChange={(event) => updateMedicine(m.key, { name: event.target.value })}
                          />
                          {nameError && <p role="alert" className="mt-1 text-xs text-destructive">{nameError}</p>}
                        </div>
                        <Input
                          aria-label={fmt(tx.ariaDose, { n: index + 1 })}
                          placeholder={tx.doseEG1}
                          value={m.dosage}
                          maxLength={60}
                          onChange={(event) => updateMedicine(m.key, { dosage: event.target.value })}
                        />
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={fmt(tx.ariaRemove, { n: index + 1 })}
                        onClick={() => setMedicines((list) => list.filter((item) => item.key !== m.key))}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-8">
                      <div className="flex items-center gap-1.5" role="group" aria-label={fmt(tx.ariaWhen, { n: index + 1 })}>
                        <Toggle on={m.morning} onClick={() => updateMedicine(m.key, { morning: !m.morning })}>{tx.morning}</Toggle>
                        <Toggle on={m.noon} onClick={() => updateMedicine(m.key, { noon: !m.noon })}>{tx.noon}</Toggle>
                        <Toggle on={m.night} onClick={() => updateMedicine(m.key, { night: !m.night })}>{tx.night}</Toggle>
                        <span className="ml-1 min-w-16 text-xs tabular-nums text-muted-foreground">{anyTime ? code : tx.whenNeeded}</span>
                      </div>
                      <div className="flex items-center gap-1.5" role="group" aria-label={fmt(tx.ariaMeal, { n: index + 1 })}>
                        <Toggle on={m.mealTiming === "BEFORE_MEAL"} onClick={() => updateMedicine(m.key, { mealTiming: "BEFORE_MEAL" })}>{tx.beforeMeal}</Toggle>
                        <Toggle on={m.mealTiming === "AFTER_MEAL"} onClick={() => updateMedicine(m.key, { mealTiming: "AFTER_MEAL" })}>{tx.afterMeal}</Toggle>
                      </div>
                    </div>

                    <div className="grid gap-2 pl-8 sm:grid-cols-[9rem_1fr]">
                      <Input
                        aria-label={fmt(tx.ariaDuration, { n: index + 1 })}
                        placeholder={tx.duration}
                        list="prescription-durations"
                        value={m.duration}
                        maxLength={40}
                        onChange={(event) => updateMedicine(m.key, { duration: event.target.value })}
                      />
                      <Input
                        aria-label={fmt(tx.ariaNote, { n: index + 1 })}
                        placeholder={tx.noteOptionalEG}
                        value={m.notes}
                        maxLength={200}
                        onChange={(event) => updateMedicine(m.key, { notes: event.target.value })}
                      />
                    </div>
                  </div>
                )
              })}
              <datalist id="prescription-durations">
                {DURATIONS.map((d) => <option key={d} value={d} />)}
              </datalist>
            </section>

            {/* Tests: picked from the admin's catalog */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <FlaskConical className="size-4 text-primary" /> {tx.tests}
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{tests.length}</span>
                </h3>
                {testsTotal > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {tx.patientPays} <span className="font-semibold text-foreground">{formatCurrency(testsTotal)}</span>
                  </p>
                )}
              </div>

              {tests.length > 0 && (
                <ul className="space-y-2">
                  {tests.map((t, index) => {
                    const testError = errors.tests?.[t.key]
                    return (
                      <li key={t.key} className={cn("rounded-xl border p-3", testError && "border-destructive/60")}>
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                              <p className="font-medium">{t.name}</p>
                              {t.diagnosticTestId && t.price !== null && (
                                <p className="text-sm tabular-nums text-muted-foreground">{formatCurrency(t.price)}</p>
                              )}
                            </div>
                            {testError ? (
                              <p role="alert" className="flex items-start gap-1.5 text-xs text-destructive">
                                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {testError}
                              </p>
                            ) : (
                              <Input
                                aria-label={fmt(tx.ariaTestNote, { name: t.name })}
                                placeholder={t.preparation ? `Note (optional). Default: ${t.preparation}` : tx.noteOptionalEG2}
                                value={t.notes}
                                maxLength={200}
                                onChange={(event) => updateTest(t.key, { notes: event.target.value })}
                              />
                            )}
                          </div>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label={fmt(tx.ariaRemoveTest, { name: t.name })}
                            onClick={() => setTests((list) => list.filter((item) => item.key !== t.key))}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}

              <DiagnosticTestPicker
                catalog={catalog}
                selectedIds={tests.map((t) => t.diagnosticTestId).filter((id): id is string => !!id)}
                onSelect={(test) => setTests((list) => [...list, testFromCatalog(test)])}
                isLoading={catalogQuery.isLoading}
                error={!!catalogQuery.error}
              />
            </section>

            <FormTextarea
              id="prescription-advice"
              label={tx.adviceOptional}
              rows={3}
              maxLength={3000}
              placeholder={tx.advicePlaceholder}
              value={advice}
              onChange={(event) => setAdvice(event.target.value)}
            />

            <FormInput
              id="prescription-followup"
              label={tx.followUpDate}
              type="date"
              className="max-w-xs"
              min={isEdit ? undefined : format(new Date(), "yyyy-MM-dd")}
              value={followUpDate}
              onChange={(event) => setFollowUpDate(event.target.value)}
              error={errors.followUp}
            />

            {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}
          </div>

          <DialogFooter className="shrink-0 border-t px-6 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {tx.cancel}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? tx.saving : isEdit ? tx.saveChanges : tx.createPrescription}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default PrescriptionFormDialog
