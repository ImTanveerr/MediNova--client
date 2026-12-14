"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { MedicineOrderBadge } from "@/components/shared/ServiceStatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { cancelMyMedicineOrderAction, getMyMedicineOrders } from "@/services/medicine.services"
import { type IMedicineOrder, type MedicineOrderStatus } from "@/types/medicine.types"
import { useQuery } from "@tanstack/react-query"
import { Package } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const STEPS: { status: MedicineOrderStatus; label: string }[] = [
  { status: "PENDING", label: "Placed" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "OUT_FOR_DELIVERY", label: "On the way" },
  { status: "DELIVERED", label: "Delivered" },
]

const Progress = ({ status }: { status: MedicineOrderStatus }) => {
  const reached = STEPS.findIndex((s) => s.status === status)
  return (
    <ol className="flex items-center gap-1" aria-label="Order progress">
      {STEPS.map((step, i) => (
        <li key={step.status} className="flex flex-1 flex-col gap-1">
          <span className={cn("h-1.5 rounded-full", i <= reached ? "bg-teal-600" : "bg-muted")} aria-hidden="true" />
          <span className={cn("text-[11px]", i <= reached ? "font-medium" : "text-muted-foreground")}>
            {step.label}{i === reached && <span className="sr-only"> (current)</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

const MyMedicineOrders = () => {
  const [cancelling, setCancelling] = useState<IMedicineOrder | null>(null)
  const { data, isLoading, error, refetch, isRefetching } = useQuery({ queryKey: ["medicine-orders", "mine"], queryFn: getMyMedicineOrders, refetchInterval: 60_000 })
  const orders = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Medicine Orders" description="Track your deliveries. Pay cash when the order arrives." action={<Button asChild><Link href="/dashboard/order-medicine">Order medicine</Link></Button>} />
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-40 rounded-xl" />}
      {!isLoading && !error && orders.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Package className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">No orders yet</p>
            <Button asChild variant="outline"><Link href="/medicine">Browse medicines</Link></Button>
          </CardContent>
        </Card>
      )}
      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id}>
            <Card className="py-4">
              <CardContent className="space-y-3 px-4 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2"><p className="font-semibold tabular-nums">{formatCurrency(o.total)}</p><MedicineOrderBadge status={o.status} /></div>
                    <p className="text-xs text-muted-foreground">Ordered {formatDateTime(o.createdAt)} · cash on delivery</p>
                  </div>
                  {(o.status === "PENDING" || o.status === "CONFIRMED") && (
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setCancelling(o)}>Cancel order</Button>
                  )}
                </div>
                {o.status !== "CANCELLED" && <Progress status={o.status} />}
                {o.status === "CANCELLED" && o.cancelReason && <p className="text-sm text-muted-foreground">Reason: {o.cancelReason}</p>}
                <ul className="text-sm">
                  {o.items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-2"><span>{i.name} × {i.quantity}</span><span className="tabular-nums text-muted-foreground">{formatCurrency(i.unitPrice * i.quantity)}</span></li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">Deliver to: {o.deliveryAddress} · {o.phone}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <ConfirmActionDialog
        open={!!cancelling}
        onOpenChange={(open) => !open && setCancelling(null)}
        title="Cancel this order?"
        description={<>Your {formatCurrency(cancelling?.total)} order will be cancelled and the pharmacy told.</>}
        confirmLabel="Cancel order"
        pendingLabel="Cancelling..."
        destructive
        action={() => cancelMyMedicineOrderAction(cancelling!.id)}
        invalidateKeys={[["medicine-orders"]]}
        successMessage="Order cancelled"
      />
    </div>
  )
}

export default MyMedicineOrders
