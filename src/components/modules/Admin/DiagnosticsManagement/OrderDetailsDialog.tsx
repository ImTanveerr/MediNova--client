"use client"

import { LabResultsButton } from "@/components/shared/LabResults"
import { useIsAdmin } from "@/providers/ViewerRoleProvider"
import { LabReportLink, LabTestStatusBadge } from "@/components/shared/LabTestStatus"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  recordTestCashPaymentAction,
  refundTestPaymentAction,
  removeTestReportAction,
  resendTestInvoiceAction,
  setOrderedTestStatusAction,
  uploadTestReportAction,
} from "@/services/diagnostic.services"
import { type IDiagnosticOrder, type IOrderedTest } from "@/types/diagnostic.types"
import { useQueryClient } from "@tanstack/react-query"
import { Banknote, ClipboardPen, FileText, Loader2, Mail, RotateCcw, TestTube2, Trash2, Undo2, Upload } from "lucide-react"
import LabResultsEntryDialog from "./LabResultsEntryDialog"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { useSubmissionKey } from "@/hooks/useSubmissionKey"
import { keyFor } from "@/lib/http/idempotency"

const dr = (name: string) => (/^dr\.?\s/i.test(name) ? name : `Dr. ${name}`)

const REPORT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"]
const REPORT_MAX_BYTES = 10 * 1024 * 1024

type ActionResult = { success: true; data?: unknown } | { success: false; message: string }

export const PaymentBadge = ({ order }: { order: IDiagnosticOrder }) => {
  const tx = useT().mgmt.orderView
  return order.status === "PAID" ? (
    <Badge className="bg-emerald-600 text-white">{tx.paid}</Badge>
  ) : order.status === "UNPAID" ? (
    <Badge className="bg-amber-500 text-white">{tx.unpaid}</Badge>
  ) : order.status === "REFUNDED" ? (
    <Badge className="bg-violet-600 text-white">{tx.refunded}</Badge>
  ) : (
    <Badge variant="outline">{tx.lab}</Badge>
  )
}

/** The lab can work on a test once it's paid (older tests without a price are paid at the lab). */
const canProcess = (order: IDiagnosticOrder, test: IOrderedTest) =>
  test.price === null ? order.status !== "REFUNDED" : order.status === "PAID"

const TestRow = ({ order, test, busy, run, onEnterResults }: {
  order: IDiagnosticOrder
  test: IOrderedTest
  busy: string | null
  run: (key: string, action: () => Promise<ActionResult>, success: string) => Promise<void>
  onEnterResults: (test: IOrderedTest) => void
}) => {
  const tx = useT().mgmt.orderView
  const lab = useT().lab.entry
  const fileInput = useRef<HTMLInputElement>(null)
  const working = busy?.startsWith(test.id)
  const allowed = canProcess(order, test)

  const onFile = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = ""
    if (!file) return
    if (!REPORT_TYPES.includes(file.type)) return void toast.error(tx.reportMustPdfJpg)
    if (file.size > REPORT_MAX_BYTES) return void toast.error(tx.reportMust10Mb)
    const formData = new FormData()
    formData.append("report", file)
    await run(`${test.id}:upload`, () => uploadTestReportAction(test.id, formData), tx.reportUploaded)
  }

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{test.name}</p>
        <p className="text-xs text-muted-foreground">
          {test.price !== null ? formatCurrency(test.price) : tx.paidLab}
          {test.notes ? ` · ${test.notes}` : ""}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <LabTestStatusBadge status={test.status} />
          {test.sampleCollectedAt && <span className="text-xs text-muted-foreground">Sample {formatDate(test.sampleCollectedAt)}</span>}
          {test.hasReport && <LabReportLink testId={test.id} />}
          {test.results?.length ? <LabResultsButton testName={test.name} results={test.results} enteredAt={test.resultsEnteredAt} /> : null}
        </div>
      </div>

      {allowed && (
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileInput}
            type="file"
            accept={REPORT_TYPES.join(",")}
            className="hidden"
            aria-label={fmt(tx.reportFileFor, { name: test.name })}
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
          {working && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          {test.status === "ORDERED" && (
            <Button
              size="sm"
              variant="outline"
              disabled={!!busy}
              onClick={() => void run(`${test.id}:sample`, () => setOrderedTestStatusAction(test.id, "SAMPLE_COLLECTED"), tx.sampleMarked)}
            >
              <TestTube2 className="size-4" /> Sample collected
            </Button>
          )}
          {test.status === "SAMPLE_COLLECTED" && (
            <Button
              size="sm"
              variant="ghost"
              disabled={!!busy}
              title={tx.undoSampleWasnT}
              onClick={() => void run(`${test.id}:undo`, () => setOrderedTestStatusAction(test.id, "ORDERED"), tx.movedBack)}
            >
              <Undo2 className="size-4" />
              <span className="sr-only">{tx.undoSampleCollected}</span>
            </Button>
          )}
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => onEnterResults(test)}>
            <ClipboardPen className="size-4" /> {test.results?.length ? lab.editButton : lab.button}
          </Button>
          <Button size="sm" variant={test.hasReport ? "outline" : "default"} disabled={!!busy} onClick={() => fileInput.current?.click()}>
            <Upload className="size-4" /> {test.hasReport ? tx.replaceReport : tx.uploadReport}
          </Button>
          {test.hasReport && (
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              disabled={!!busy}
              title={tx.removeReport}
              onClick={() => void run(`${test.id}:remove`, () => removeTestReportAction(test.id), tx.reportRemoved)}
            >
              <Trash2 className="size-4" />
              <span className="sr-only">{tx.removeReport2}</span>
            </Button>
          )}
        </div>
      )}
    </li>
  )
}

/** One prescription's tests: payment (cash, refund, invoice) and the lab's progress on each test. */
const OrderDetailsDialog = ({ order, onOpenChange }: { order: IDiagnosticOrder | null; onOpenChange: (open: boolean) => void }) => {
  const tx = useT().mgmt.orderView
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState<string | null>(null)
  const [mode, setMode] = useState<"cash" | "refund" | null>(null)
  const isAdmin = useIsAdmin()
  const [note, setNote] = useState("")
  const [reason, setReason] = useState("")
  const [prevId, setPrevId] = useState<string | null>(null)
  const [resultsFor, setResultsFor] = useState<string | null>(null)

  // Fresh form for each order.
  const id = order?.prescriptionId ?? null
  if (id !== prevId) {
    setPrevId(id)
    setMode(null)
    setNote("")
    setReason("")
  }

  // Double-click protection for "record cash": one key per attempt and order.
  const cashSubmission = useSubmissionKey()
  const run = async (key: string, action: () => Promise<ActionResult>, success: string) => {
    setBusy(key)
    try {
      const result = await action()
      if (!result.success) {
        toast.error(result.message)
        return
      }
      const emailed = (result.data as { emailed?: boolean } | undefined)?.emailed
      toast.success(emailed === false ? `${success} ${tx.emailFailed}` : success)
      setMode(null)
      await queryClient.invalidateQueries({ queryKey: ["diagnostic-orders"] })
    } finally {
      setBusy(null)
    }
  }

  if (!order) return null
  const payment = order.payment
  const invoiceHref = `/api/test-invoices/${encodeURIComponent(order.prescriptionId)}`

  return (
    <Dialog open={!!order} onOpenChange={(open) => !busy && onOpenChange(open)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            {order.patient?.name ?? tx.patient} <PaymentBadge order={order} />
          </DialogTitle>
          <DialogDescription>
            {order.patient?.email}
            {order.patient?.contactNumber ? ` · ${order.patient.contactNumber}` : ""} · prescribed by {dr(order.doctor.name)} on{" "}
            {formatDate(order.prescribedAt)}
          </DialogDescription>
        </DialogHeader>

        {/* Payment */}
        <section className="space-y-3 rounded-lg border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">{tx.total}</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(payment?.amount ?? order.total)}</p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              {order.status === "PAID" && payment && (
                <p>
                  Paid {payment.paidAt ? formatDate(payment.paidAt) : ""} {payment.method === "CASH" ? "in cash" : "by card"}
                </p>
              )}
              {order.status === "REFUNDED" && payment && (
                <p>
                  Refunded {payment.refundedAt ? formatDate(payment.refundedAt) : ""}
                  {payment.refundReason ? ` · ${payment.refundReason}` : ""}
                </p>
              )}
              {order.status === "UNPAID" && <p>{tx.notPaidYetPatient}</p>}
              {!payment && <p>{tx.olderTestsWithoutPrices}</p>}
            </div>
          </div>

          {mode === null && payment && (
            <div className="flex flex-wrap gap-2">
              {order.status === "UNPAID" && (
                <Button size="sm" onClick={() => setMode("cash")} disabled={!!busy}>
                  <Banknote className="size-4" /> Record cash payment
                </Button>
              )}
              {order.status !== "UNPAID" && (
                <Button asChild size="sm" variant="outline">
                  <a href={invoiceHref} target="_blank" rel="noopener noreferrer">
                    <FileText className="size-4" /> Invoice
                  </a>
                </Button>
              )}
              {order.status !== "UNPAID" && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!busy}
                  onClick={() => void run("resend", () => resendTestInvoiceAction(order.prescriptionId), tx.invoiceEmailed)}
                >
                  {busy === "resend" ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />} Email invoice
                </Button>
              )}
              {order.status === "PAID" && isAdmin && (
                <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => setMode("refund")} disabled={!!busy}>
                  <RotateCcw className="size-4" /> Refund
                </Button>
              )}
            </div>
          )}

          {mode === "cash" && (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault()
                void run(
                  "cash",
                  async () => {
                    const result = await recordTestCashPaymentAction(order.prescriptionId, note.trim() || undefined, keyFor(cashSubmission.key, order.prescriptionId))
                    if (result.success) cashSubmission.renew()
                    return result
                  },
                  tx.cashRecorded,
                )
              }}
            >
              <Label htmlFor="cash-note">{tx.noteOptional}</Label>
              <Input id="cash-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder={tx.eGReceiptNumber} />
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={!!busy}>
                  {busy === "cash" && <Loader2 className="size-4 animate-spin" />} Confirm {formatCurrency(payment?.amount ?? order.total)} received
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setMode(null)} disabled={!!busy}>{tx.cancel}</Button>
              </div>
            </form>
          )}

          {mode === "refund" && (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (reason.trim().length < 3) return void toast.error(tx.giveReasonRefund)
                void run("refund", () => refundTestPaymentAction(order.prescriptionId, reason.trim()), tx.refunded2)
              }}
            >
              <Label htmlFor="refund-reason">{tx.reason}</Label>
              <Textarea id="refund-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={2} placeholder={tx.eGTestsCancelled} />
              <p className="text-xs text-muted-foreground">
                {payment?.method === "CARD"
                  ? tx.fullAmountGoesBack
                  : tx.handCashBackPatient}{" "}
                Tests that aren&apos;t finished can&apos;t be processed after a refund.
              </p>
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="destructive" disabled={!!busy}>
                  {busy === "refund" && <Loader2 className="size-4 animate-spin" />} Refund {formatCurrency(payment?.amount ?? order.total)}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setMode(null)} disabled={!!busy}>{tx.cancel}</Button>
              </div>
            </form>
          )}
        </section>

        {/* Lab progress */}
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">{tx.tests}</h3>
          {order.status === "UNPAID" && (
            <p className="text-xs text-muted-foreground">{tx.recordPaymentBeforeCollecting}</p>
          )}
          <ul className="divide-y rounded-lg border">
            {order.tests.map((test) => (
              <TestRow key={test.id} order={order} test={test} busy={busy} run={run} onEnterResults={(t) => setResultsFor(t.id)} />
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{tx.reportsPdfJpgPng}</p>
        </section>
        {/* Looked up by id so the dialog shows fresh data after a save. */}
        <LabResultsEntryDialog test={order.tests.find((t) => t.id === resultsFor) ?? null} onOpenChange={(open) => !open && setResultsFor(null)} />
      </DialogContent>
    </Dialog>
  )
}

export default OrderDetailsDialog
