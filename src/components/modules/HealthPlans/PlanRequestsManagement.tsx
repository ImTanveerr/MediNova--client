"use client"

import { FormTextarea } from "@/components/shared/form/FormInput"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { PlanRequestBadge, planStatusLabel } from "@/components/shared/ServiceStatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateKey } from "@/lib/clinicTime"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { getHealthPlanRequests, updateHealthPlanRequestAction } from "@/services/healthPlan.services"
import { type IHealthPlanRequest, type PlanRequestStatus } from "@/types/healthPlan.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ClipboardCheck, Loader2, Mail, Phone } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

const STATUSES: PlanRequestStatus[] = ["NEW", "CONTACTED", "SCHEDULED", "COMPLETED", "CANCELLED"]

const UpdateDialog = ({ request, onClose }: { request: IHealthPlanRequest | null; onClose: () => void }) => {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<PlanRequestStatus>("CONTACTED")
  const [note, setNote] = useState("")
  const [prevId, setPrevId] = useState<string | null>(null)
  if ((request?.id ?? null) !== prevId) {
    setPrevId(request?.id ?? null)
    setStatus(request?.status ?? "CONTACTED")
    setNote(request?.adminNote ?? "")
  }
  const mutation = useMutation({
    mutationFn: () => updateHealthPlanRequestAction(request!.id, { status, adminNote: note.trim() || null }),
    onSuccess: (result) => {
      if (!result.success) return void toast.error(result.message)
      toast.success("Request updated and patient notified")
      void queryClient.invalidateQueries({ queryKey: ["plan-requests"] })
      onClose()
    },
  })
  return (
    <Dialog open={!!request} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update request</DialogTitle>
          <DialogDescription>{request?.patient.name} · {request?.plan.name}. The patient is notified of the change and sees your note.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="pr-status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as PlanRequestStatus)}>
              <SelectTrigger id="pr-status" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{planStatusLabel(s)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <FormTextarea id="pr-note" label="Note to the patient (optional)" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Booked for Sat 20 Dec, 9 AM. Come fasting." />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>{mutation.isPending && <Loader2 className="size-4 animate-spin" />} Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const PlanRequestsManagement = () => {
  const [filter, setFilter] = useState<PlanRequestStatus | "ALL">("ALL")
  const [updating, setUpdating] = useState<IHealthPlanRequest | null>(null)
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["plan-requests", "admin", filter],
    queryFn: () => getHealthPlanRequests(filter === "ALL" ? undefined : filter),
  })
  const requests = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Plan Requests" description="Patients who asked for a health plan. Call them, fix a date, and keep the status up to date." />
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
        {(["ALL", ...STATUSES] as const).map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s === "ALL" ? "All" : planStatusLabel(s)}
          </Button>
        ))}
      </div>
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-48 rounded-xl" />}
      {!isLoading && !error && requests.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground">
            <ClipboardCheck className="size-10" aria-hidden="true" /> No requests {filter === "ALL" ? "yet" : "with this status"}.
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
                    <p className="font-semibold">{r.patient.name}</p>
                    <PlanRequestBadge status={r.status} />
                  </div>
                  <p className="text-sm">{r.plan.name} · {formatCurrency(r.price)}</p>
                  <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                    <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="size-3.5" aria-hidden="true" />{r.phone}</a>
                    <a href={`mailto:${r.patient.email}`} className="inline-flex items-center gap-1 hover:underline"><Mail className="size-3.5" aria-hidden="true" />{r.patient.email}</a>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Requested {formatDateTime(r.createdAt)}{r.preferredDate && ` · prefers ${formatDateKey(r.preferredDate)}`}
                  </p>
                  {r.note && <p className="text-sm"><span className="text-muted-foreground">Patient: </span>{r.note}</p>}
                  {r.adminNote && <p className="text-sm"><span className="text-muted-foreground">Your note: </span>{r.adminNote}</p>}
                </div>
                <Button size="sm" variant="outline" onClick={() => setUpdating(r)}>Update</Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <UpdateDialog request={updating} onClose={() => setUpdating(null)} />
    </div>
  )
}

export default PlanRequestsManagement
