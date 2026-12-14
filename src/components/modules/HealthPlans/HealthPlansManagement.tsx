"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatCurrency } from "@/lib/format"
import { deleteHealthPlanAction, getAllHealthPlans, updateHealthPlanAction } from "@/services/healthPlan.services"
import { type IHealthPlan } from "@/types/healthPlan.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Eye, EyeOff, HeartHandshake, Pencil, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import HealthPlanFormDialog from "./HealthPlanFormDialog"

const HealthPlansManagement = () => {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<IHealthPlan | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<IHealthPlan | null>(null)
  const { data, isLoading, error, refetch, isRefetching } = useQuery({ queryKey: ["health-plans", "admin"], queryFn: getAllHealthPlans })
  const plans = data?.data ?? []

  const open = (plan: IHealthPlan | null) => { setEditing(plan); setFormOpen(true) }
  const toggle = async (plan: IHealthPlan) => {
    const result = await updateHealthPlanAction(plan.id, { isActive: !plan.isActive })
    if (!result.success) return toast.error(result.message)
    toast.success(plan.isActive ? `${plan.name} is hidden from patients` : `${plan.name} is shown to patients`)
    void queryClient.invalidateQueries({ queryKey: ["health-plans"] })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Plans"
        description="Checkup bundles patients can request from the Health Plans page."
        action={
          <>
            <Button asChild variant="outline"><Link href="/admin/dashboard/health-plan-requests">Requests</Link></Button>
            <Button onClick={() => open(null)}><Plus className="size-4" /> New plan</Button>
          </>
        }
      />
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-64 rounded-xl" />}
      {!isLoading && !error && plans.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <HeartHandshake className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">No plans yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">Bundle lab tests (and a consultation) at one price, for example a diabetes or heart checkup.</p>
            <Button onClick={() => open(null)}><Plus className="size-4" /> Create the first plan</Button>
          </CardContent>
        </Card>
      )}
      {plans.length > 0 && (
        <Card className="py-0">
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Plan</TableHead>
                  <TableHead>Includes</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="pl-4">
                      <p className="font-medium">{plan.name}</p>
                      <p className="max-w-xs truncate text-xs text-muted-foreground">{plan.summary}</p>
                    </TableCell>
                    <TableCell className="text-sm">
                      {plan.tests.length} test{plan.tests.length === 1 ? "" : "s"}{plan.includesConsultation ? " + consultation" : ""}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(plan.price)}
                      {plan.testsValue > plan.price && <span className="block text-xs text-muted-foreground">tests {formatCurrency(plan.testsValue)}</span>}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{plan.requestCount}</TableCell>
                    <TableCell>{plan.isActive ? <span className="text-sm text-emerald-700 dark:text-emerald-400">Shown</span> : <span className="text-sm text-muted-foreground">Hidden</span>}</TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" aria-label={`Edit ${plan.name}`} onClick={() => open(plan)}><Pencil className="size-4" /></Button>
                        <Button size="icon" variant="ghost" aria-label={plan.isActive ? `Hide ${plan.name}` : `Show ${plan.name}`} onClick={() => void toggle(plan)}>
                          {plan.isActive ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label={`Delete ${plan.name}`} onClick={() => setDeleting(plan)}><Trash2 className="size-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      <HealthPlanFormDialog open={formOpen} onOpenChange={setFormOpen} plan={editing} />
      <ConfirmActionDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this plan?"
        description={<><strong>{deleting?.name}</strong> will be removed. Plans that have requests can&apos;t be deleted; hide them instead.</>}
        confirmLabel="Delete plan"
        pendingLabel="Deleting..."
        destructive
        action={() => deleteHealthPlanAction(deleting!.id)}
        invalidateKeys={[["health-plans"]]}
        successMessage="Plan deleted"
      />
    </div>
  )
}

export default HealthPlansManagement
