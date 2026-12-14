"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { PlanRequestBadge } from "@/components/shared/ServiceStatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateKey } from "@/lib/clinicTime"
import { formatCurrency, formatDate } from "@/lib/format"
import { cancelMyHealthPlanRequestAction, getMyHealthPlanRequests } from "@/services/healthPlan.services"
import { type IHealthPlanRequest } from "@/types/healthPlan.types"
import { useQuery } from "@tanstack/react-query"
import { HeartHandshake } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const OPEN = ["NEW", "CONTACTED", "SCHEDULED"]

const MyPlanRequests = () => {
  const [cancelling, setCancelling] = useState<IHealthPlanRequest | null>(null)
  const { data, isLoading, error, refetch, isRefetching } = useQuery({ queryKey: ["plan-requests", "mine"], queryFn: getMyHealthPlanRequests })
  const requests = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Plans"
        description="Plans you've asked for. The clinic calls you to fix a date; updates appear here and in your notifications."
        action={<Button asChild><Link href="/health-plans">Browse plans</Link></Button>}
      />
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-40 rounded-xl" />}
      {!isLoading && !error && requests.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <HeartHandshake className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">No plan requests yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">Checkup plans bundle the tests you need and a doctor&apos;s review at one price.</p>
            <Button asChild variant="outline"><Link href="/health-plans">See the plans</Link></Button>
          </CardContent>
        </Card>
      )}
      <ul className="space-y-3">
        {requests.map((r) => (
          <li key={r.id}>
            <Card className="py-4">
              <CardContent className="flex flex-wrap items-start gap-x-6 gap-y-3 px-4 sm:px-6">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{r.plan.name}</p>
                    <PlanRequestBadge status={r.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Requested {formatDate(r.createdAt)} · {formatCurrency(r.price)}
                    {r.preferredDate && ` · prefers ${formatDateKey(r.preferredDate)}`}
                  </p>
                  {r.adminNote && <p className="rounded-lg bg-muted px-3 py-2 text-sm"><span className="font-medium">From the clinic: </span>{r.adminNote}</p>}
                </div>
                {OPEN.includes(r.status) && (
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setCancelling(r)}>Cancel request</Button>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <ConfirmActionDialog
        open={!!cancelling}
        onOpenChange={(open) => !open && setCancelling(null)}
        title="Cancel this request?"
        description={<>The clinic won&apos;t contact you about <strong>{cancelling?.plan.name}</strong>. You can request it again later.</>}
        confirmLabel="Cancel request"
        pendingLabel="Cancelling..."
        destructive
        action={() => cancelMyHealthPlanRequestAction(cancelling!.id)}
        invalidateKeys={[["plan-requests"]]}
        successMessage="Request cancelled"
      />
    </div>
  )
}

export default MyPlanRequests
