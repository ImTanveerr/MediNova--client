"use client"
import { fmt } from "@/i18n/define"
import { useIsAdmin } from "@/providers/ViewerRoleProvider"
import { useT } from "@/i18n/I18nProvider"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  deleteDiagnosticTestAction,
  getDiagnosticOrders,
  getDiagnosticTests,
  updateDiagnosticTestAction,
} from "@/services/diagnostic.services"
import { type IDiagnosticTest } from "@/types/diagnostic.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ChevronRight, FlaskConical, Pencil, Plus, Power, Search, Trash2 } from "lucide-react"
import { useDeferredValue, useMemo, useState } from "react"
import { toast } from "sonner"
import DiagnosticTestFormDialog from "./DiagnosticTestFormDialog"
import OrderDetailsDialog, { PaymentBadge } from "./OrderDetailsDialog"

type View = "catalog" | "orders"
type StatusFilter = "all" | "active" | "inactive"
type OrderFilter = "all" | "UNPAID" | "PAID" | "AWAITING_REPORT" | "REFUNDED"

const dr = (name: string) => (/^dr\.?\s/i.test(name) ? name : `Dr. ${name}`)

const Segmented = <T extends string>({ value, options, onChange, label }: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  label: string
}) => (
  <div role="group" aria-label={label} className="inline-flex rounded-lg border bg-muted/40 p-0.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={cn(
          "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          value === option.value ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
)

const CatalogView = () => {
  const tx = useT().mgmt.diagnostics
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [editing, setEditing] = useState<IDiagnosticTest | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<IDiagnosticTest | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  const { data: response, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["diagnostic-tests", "admin"],
    queryFn: () => getDiagnosticTests(),
  })
  const all = useMemo(() => response?.data ?? [], [response])
  const categories = useMemo(
    () => [...new Set(all.map((t) => t.category).filter((c): c is string => !!c))].sort(),
    [all],
  )

  const tests = useMemo(() => {
    const term = search.trim().toLowerCase()
    return all.filter((t) => {
      if (statusFilter === "active" && !t.isActive) return false
      if (statusFilter === "inactive" && t.isActive) return false
      return !term || `${t.name} ${t.category ?? ""}`.toLowerCase().includes(term)
    })
  }, [all, search, statusFilter])

  const toggleActive = async (test: IDiagnosticTest) => {
    setToggling(test.id)
    const result = await updateDiagnosticTestAction(test.id, { isActive: !test.isActive })
    setToggling(null)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(fmt(test.isActive ? tx.deactivated : tx.reactivated, { name: test.name }))
    void queryClient.invalidateQueries({ queryKey: ["diagnostic-tests"] })
  }

  const openForm = (test: IDiagnosticTest | null) => {
    setEditing(test)
    setFormOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tx.searchTests} className="pl-9" aria-label={tx.searchTests2} />
          </div>
          <Segmented
            label={tx.filterByStatus}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[{ value: "all", label: tx.all }, { value: "active", label: tx.active }, { value: "inactive", label: tx.inactive }]}
          />
        </div>
        <Button onClick={() => openForm(null)}>
          <Plus className="size-4" /> Add test
        </Button>
      </div>

      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-72 rounded-xl" />}

      {!isLoading && !error && all.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <FlaskConical className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">{tx.noTestsYet}</p>
              <p className="text-sm text-muted-foreground">{tx.addTestsClinicOffers}</p>
            </div>
            <Button onClick={() => openForm(null)}><Plus className="size-4" /> {tx.addFirstTest}</Button>
          </CardContent>
        </Card>
      )}

      {all.length > 0 && (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>{tx.test}</TableHead>
                <TableHead>{tx.category}</TableHead>
                <TableHead className="text-right">{tx.price}</TableHead>
                <TableHead className="text-right">{tx.prescribed}</TableHead>
                <TableHead>{tx.status}</TableHead>
                <TableHead className="text-right">{tx.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">{tx.noTestsMatch}</TableCell>
                </TableRow>
              )}
              {tests.map((test) => {
                const used = test._count?.prescriptionTests ?? 0
                return (
                  <TableRow key={test.id} className={cn(!test.isActive && "text-muted-foreground")}>
                    <TableCell className="max-w-72 whitespace-normal">
                      <p className="font-medium text-foreground">{test.name}</p>
                      {test.preparation && <p className="text-xs text-muted-foreground">Prep: {test.preparation}</p>}
                    </TableCell>
                    <TableCell>{test.category ?? "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(test.price)}</TableCell>
                    <TableCell className="text-right tabular-nums">{used}</TableCell>
                    <TableCell>
                      {test.isActive ? <Badge className="bg-emerald-600 text-white">{tx.active}</Badge> : <Badge variant="secondary">{tx.inactive}</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" aria-label={`Edit ${test.name}`} onClick={() => openForm(test)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={test.isActive ? `Deactivate ${test.name}` : `Activate ${test.name}`}
                          title={test.isActive ? tx.deactivate : tx.activate}
                          disabled={toggling === test.id}
                          onClick={() => void toggleActive(test)}
                        >
                          <Power className={cn("size-4", test.isActive ? "text-emerald-600" : "")} />
                        </Button>
                        {used > 0 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span tabIndex={0}>
                                <Button size="icon" variant="ghost" disabled aria-label={`${test.name} can't be deleted`}>
                                  <Trash2 className="size-4" />
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>On {used} prescription(s): deactivate it instead</TooltipContent>
                          </Tooltip>
                        ) : (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:text-destructive"
                            aria-label={`Delete ${test.name}`}
                            onClick={() => setDeleting(test)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <DiagnosticTestFormDialog open={formOpen} onOpenChange={setFormOpen} test={editing} categories={categories} />
      <ConfirmActionDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={tx.deleteTest}
        description={fmt(tx.deleteConfirm, { name: deleting?.name ?? "" })}
        confirmLabel={tx.delete}
        pendingLabel={tx.deleting}
        destructive
        action={async () => {
          const result = await deleteDiagnosticTestAction(deleting!.id)
          return result.success ? { success: true as const, message: tx.testDeleted } : result
        }}
        invalidateKeys={[["diagnostic-tests"]]}
        successMessage={tx.testDeleted}
      />
    </div>
  )
}

const OrdersView = () => {
  const tx = useT().mgmt.diagnostics
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<OrderFilter>("all")
  const deferredSearch = useDeferredValue(search.trim())
  const queryString = new URLSearchParams({
    ...(filter !== "all" ? { status: filter } : {}),
    ...(deferredSearch ? { searchTerm: deferredSearch } : {}),
  }).toString()

  const { data: response, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["diagnostic-orders", queryString],
    queryFn: () => getDiagnosticOrders(queryString),
    placeholderData: (previous) => previous,
  })
  const orders = response?.data?.orders ?? []
  const summary = response?.data?.summary
  // Look the open order up in the latest data, so the dialog updates after each action.
  const [openId, setOpenId] = useState<string | null>(null)
  const openOrder = orders.find((o) => o.prescriptionId === openId) ?? null

  return (
    <div className="space-y-4">
      {summary && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">{tx.collectedTests}</p>
            <p className="text-2xl font-bold tabular-nums">{formatCurrency(summary.paid.amount)}</p>
            <p className="text-xs text-muted-foreground">{summary.paid.count} paid prescription(s)</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">{tx.awaitingPayment}</p>
            <p className="text-2xl font-bold tabular-nums">{formatCurrency(summary.unpaid.amount)}</p>
            <p className="text-xs text-muted-foreground">{summary.unpaid.count} unpaid prescription(s)</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tx.patientDoctorTest} className="pl-9" aria-label={tx.searchOrders} />
        </div>
        <Segmented
          label={tx.filterByPayment}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: tx.all },
            { value: "UNPAID", label: tx.unpaid },
            { value: "PAID", label: tx.paid },
            { value: "AWAITING_REPORT", label: tx.awaitingReports },
            { value: "REFUNDED", label: tx.refunded },
          ]}
        />
      </div>

      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-72 rounded-xl" />}

      {!isLoading && !error && (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>{tx.patient}</TableHead>
                <TableHead>{tx.doctor}</TableHead>
                <TableHead>{tx.tests}</TableHead>
                <TableHead className="text-right">{tx.total}</TableHead>
                <TableHead>{tx.payment}</TableHead>
                <TableHead>{tx.reports}</TableHead>
                <TableHead className="w-10"><span className="sr-only">{tx.open}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">{tx.noTestOrdersFound}</TableCell>
                </TableRow>
              )}
              {orders.map((order) => (
                <TableRow
                  key={order.prescriptionId}
                  className="cursor-pointer"
                  onClick={() => setOpenId(order.prescriptionId)}
                >
                  <TableCell>
                    <p className="font-medium">{order.patient?.name}</p>
                    <p className="text-xs text-muted-foreground">{order.patient?.email}</p>
                  </TableCell>
                  <TableCell>
                    <p>{dr(order.doctor.name)}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.prescribedAt)}</p>
                  </TableCell>
                  <TableCell className="max-w-80 whitespace-normal text-sm">{order.tests.map((t) => t.name).join(", ")}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(order.total)}</TableCell>
                  <TableCell>
                    <PaymentBadge order={order} />
                    {order.status === "PAID" && order.payment?.paidAt && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(order.payment.paidAt)}
                        {order.payment.method === "CASH" ? " · cash" : " · card"}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-sm tabular-nums">
                    {order.status === "REFUNDED" ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <span className={cn(order.tests.every((t) => t.status === "REPORT_READY") && "font-medium text-emerald-700 dark:text-emerald-400")}>
                        {order.tests.filter((t) => t.status === "REPORT_READY").length}/{order.tests.length} ready
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={fmt(tx.manageFor, { name: order.patient?.name ?? tx.patientWord })}
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenId(order.prescriptionId)
                      }}
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <OrderDetailsDialog order={openOrder} onOpenChange={(open) => !open && setOpenId(null)} />
    </div>
  )
}

const DiagnosticsManagement = () => {
  const tx = useT().mgmt.diagnostics
  const isAdmin = useIsAdmin()
  const [chosen, setView] = useState<View>("catalog")
  // Lab and front-desk staff work on orders only; the catalog is for admins.
  const view: View = isAdmin ? chosen : "orders"
  return (
    <div>
      <PageHeader
        title={tx.diagnosticTests}
        description={tx.testsClinicOffersTheir}
      />
      <div className={isAdmin ? "mb-5" : "hidden"}>
        <Segmented
          label={tx.section}
          value={view}
          onChange={setView}
          options={[{ value: "catalog", label: tx.testCatalog }, { value: "orders", label: tx.testOrders }]}
        />
      </div>
      {view === "catalog" ? <CatalogView /> : <OrdersView />}
    </div>
  )
}

export default DiagnosticsManagement
