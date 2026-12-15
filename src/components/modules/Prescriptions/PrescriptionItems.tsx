import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { LabResultsButton } from "@/components/shared/LabResults"
import { LabReportLink, LabTestStatusBadge } from "@/components/shared/LabTestStatus"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type IPrescription, type IPrescriptionMedicine } from "@/types/medical.types"
import { FlaskConical, Pill } from "lucide-react"

const SLOTS: (keyof Pick<IPrescriptionMedicine, "morning" | "noon" | "night">)[] = ["morning", "noon", "night"]

/** "3 medicines · 2 tests" style one-liner for tables. */
export const prescriptionSummary = (
  p: IPrescription,
  t: { medicineOne: string; medicineMany: string; testOne: string; testMany: string },
) => {
  const count = (n: number, one: string, many: string) => fmt(n === 1 ? one : many, { n })
  const parts = [
    p.medicines?.length ? count(p.medicines.length, t.medicineOne, t.medicineMany) : null,
    p.tests?.length ? count(p.tests.length, t.testOne, t.testMany) : null,
  ].filter(Boolean)
  return parts.length ? parts.join(" · ") : p.instructions ?? "—"
}

/** Read-only view of a prescription's medicines, tests and advice. */
const PrescriptionItems = ({ prescription }: { prescription: IPrescription }) => {
  const tx = useT().doc.rxItems
  const medicines = prescription.medicines ?? []
  const tests = prescription.tests ?? []

  return (
    <div className="space-y-4">
      {medicines.length > 0 && (
        <section className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Pill className="size-3.5" /> {tx.medicines}
          </h4>
          <ol className="divide-y rounded-lg border">
            {medicines.map((m, index) => {
              const anyTime = m.morning || m.noon || m.night
              return (
                <li key={m.id ?? index} className="flex flex-wrap items-start gap-x-4 gap-y-2 p-3">
                  <div className="min-w-40 flex-1">
                    <p className="text-sm font-medium">
                      {index + 1}. {m.name}
                    </p>
                    {(m.dosage || m.notes) && (
                      <p className="text-xs text-muted-foreground">{[m.dosage, m.notes].filter(Boolean).join(" · ")}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {anyTime ? (
                      SLOTS.map((slot) => (
                        <span
                          key={slot}
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                            m[slot] ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground/60",
                          )}
                        >
                          {tx[slot]}
                        </span>
                      ))
                    ) : (
                      <Badge variant="outline" className="text-amber-700 dark:text-amber-300">{tx.whenNeeded}</Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-transparent",
                        m.mealTiming === "BEFORE_MEAL" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
                      )}
                    >
                      {m.mealTiming === "BEFORE_MEAL" ? tx.beforeMeal : tx.afterMeal}
                    </Badge>
                  </div>
                  <span className="w-20 text-right text-sm font-medium">{m.duration || "—"}</span>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {tests.length > 0 && (
        <section className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <FlaskConical className="size-3.5" /> {tx.tests}
          </h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {tests.map((t, index) => (
              <li key={t.id ?? index} className="rounded-lg border p-2.5">
                <p className="text-sm font-medium">{t.name}</p>
                {t.notes && <p className="text-xs text-muted-foreground">{t.notes}</p>}
                {t.id && t.diagnosticTestId && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <LabTestStatusBadge status={t.status} />
                    {t.reportUrl && <LabReportLink testId={t.id} />}
                    {t.id && t.results?.length ? <LabResultsButton testName={t.name} results={t.results} enteredAt={t.resultsEnteredAt} /> : null}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {prescription.instructions && (
        <section className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tx.advice}</h4>
          <p className="whitespace-pre-wrap rounded-lg bg-muted/40 p-3 text-sm">{prescription.instructions}</p>
        </section>
      )}
    </div>
  )
}

export default PrescriptionItems
