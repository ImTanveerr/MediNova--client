"use client"

import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { FormTextarea } from "@/components/shared/form/FormInput"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { MedicineOrderBadge, useOrderStatusLabel } from "@/components/shared/ServiceStatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format"
import { getMedicineOrders, updateMedicineOrderAction } from "@/services/medicine.services"
import { type IMedicineOrder, type MedicineOrderStatus } from "@/types/medicine.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { FileText, Loader2, Package, Phone } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

const FILTERS: (MedicineOrderStatus | "ALL")[] = ["ALL", "PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"]
const NEXT_STEP: Partial<Record<MedicineOrderStatus, { status: MedicineOrderStatus }>> = {
  PENDING: { status: "CONFIRMED" },
  CONFIRMED: { status: "OUT_FOR_DELIVERY" },
  OUT_FOR_DELIVERY: { status: "DELIVERED" },
}
const dr = (name: string) => (/^dr\.?\s/i.test(name) ? name : `Dr. ${name}`)

const MedicineOrdersManagement = () => {
  const t = useT().svc.orderAdmin
  const orderStatusLabel = useOrderStatusLabel()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<MedicineOrderStatus | "ALL">("PENDING")
  const [cancelling, setCancelling] = useState<IMedicineOrder | null>(null)
  const [reason, setReason] = useState("")
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["medicine-orders", "admin", filter],
    queryFn: () => getMedicineOrders(filter === "ALL" ? undefined : filter),
    refetchInterval: 60_000,
  })
  const orders = data?.data ?? []

  const update = useMutation({
    mutationFn: (v: { id: string; status: MedicineOrderStatus; cancelReason?: string }) => updateMedicineOrderAction(v.id, { status: v.status, cancelReason: v.cancelReason }),
    onSuccess: (result, v) => {
      if (!result.success) return void toast.error(result.message)
      toast.success(fmt(t.updated, { status: orderStatusLabel(v.status) }))
      void queryClient.invalidateQueries({ queryKey: ["medicine-orders"] })
      setCancelling(null)
    },
  })

  return (
    <div className="space-y-6">
      <PageHeader title={t.title} description={t.lead} />
      <div role="group" aria-label={t.filter} className="flex flex-wrap gap-1.5">
        {FILTERS.map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s === "ALL" ? t.all : orderStatusLabel(s)}
          </Button>
        ))}
      </div>
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-48 rounded-xl" />}
      {!isLoading && !error && orders.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground"><Package className="size-10" aria-hidden="true" /> {t.none}</CardContent>
        </Card>
      )}
      <ul className="space-y-3">
        {orders.map((o) => {
          const next = NEXT_STEP[o.status]
          const busy = update.isPending && update.variables?.id === o.id
          return (
            <li key={o.id}>
              <Card className="py-4">
                <CardContent className="space-y-3 px-4 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2"><p className="font-semibold">{o.patient.name}</p><MedicineOrderBadge status={o.status} /></div>
                      <p className="text-sm"><span className="font-semibold tabular-nums">{formatCurrency(o.total)}</span> <span className="text-muted-foreground">{fmt(t.cashOn, { date: formatDateTime(o.createdAt) })}</span></p>
                      <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                        <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="size-3.5" aria-hidden="true" />{o.phone}</a>
                        <span>{o.deliveryAddress}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {next && <Button size="sm" disabled={busy} onClick={() => update.mutate({ id: o.id, status: next.status })}>{busy && <Loader2 className="size-4 animate-spin" />}{t.next[o.status as keyof typeof t.next]}</Button>}
                      {next && <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => { setReason(""); setCancelling(o) }}>{t.cancel}</Button>}
                    </div>
                  </div>
                  <ul className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                    {o.items.map((i) => (
                      <li key={i.id} className="flex justify-between gap-2">
                        <span>{i.name} × {i.quantity}{i.medicine.requiresPrescription && <span className="ml-1.5 text-xs text-amber-700 dark:text-amber-400">Rx</span>}</span>
                        <span className="tabular-nums text-muted-foreground">{formatCurrency(i.unitPrice * i.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  {o.prescription && (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <FileText className="size-4" aria-hidden="true" /> {fmt(t.prescriptionFrom, { doctor: dr(o.prescription.doctor.name), date: formatDate(o.prescription.createdAt) })}
                      {o.prescription.pdfUrl && <a href={o.prescription.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{t.view}</a>}
                    </p>
                  )}
                  {o.note && <p className="text-sm"><span className="text-muted-foreground">{t.patientNote}</span>{o.note}</p>}
                  {o.cancelReason && <p className="text-sm text-muted-foreground">{fmt(t.cancelled, { reason: o.cancelReason })}</p>}
                </CardContent>
              </Card>
            </li>
          )
        })}
      </ul>
      <Dialog open={!!cancelling} onOpenChange={(open) => !open && setCancelling(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.cancelTitle}</DialogTitle>
            <DialogDescription>{fmt(t.cancelLead, { patient: cancelling?.patient.name ?? "" })}</DialogDescription>
          </DialogHeader>
          <FormTextarea id="mo-reason" label={t.reason} rows={2} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t.reasonPlaceholder} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(null)}>{t.keep}</Button>
            <Button variant="destructive" disabled={reason.trim().length < 3 || update.isPending} onClick={() => update.mutate({ id: cancelling!.id, status: "CANCELLED", cancelReason: reason.trim() })}>
              {update.isPending && <Loader2 className="size-4 animate-spin" />} {t.cancelOrder}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MedicineOrdersManagement
