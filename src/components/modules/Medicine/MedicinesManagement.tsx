"use client"
import { fmt } from "@/i18n/define"
import { useIsAdmin } from "@/providers/ViewerRoleProvider"
import { useT } from "@/i18n/I18nProvider"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatCurrency } from "@/lib/format"
import { FORM_LABEL, UNIT_LABEL } from "@/lib/medicineLabels"
import { deleteMedicineAction, getAllMedicines, updateMedicineAction } from "@/services/medicine.services"
import { type IMedicine } from "@/types/medicine.types"
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import { Eye, EyeOff, Pencil, Pill, Plus, Search, Trash2 } from "lucide-react"
import Link from "next/link"
import { useDeferredValue, useState } from "react"
import { toast } from "sonner"
import MedicineFormDialog from "./MedicineFormDialog"

const MedicinesManagement = () => {
  const tx = useT().mgmt.medicines
  // Pharmacists keep the catalog current; removing a medicine stays with admins.
  const isAdmin = useIsAdmin()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const deferred = useDeferredValue(search.trim())
  const [editing, setEditing] = useState<IMedicine | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<IMedicine | null>(null)

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["medicines", "admin", deferred, page],
    queryFn: () => getAllMedicines({ search: deferred || undefined, page }),
    placeholderData: keepPreviousData,
  })
  const list = data?.data
  const open = (m: IMedicine | null) => { setEditing(m); setFormOpen(true) }
  const toggle = async (m: IMedicine) => {
    const result = await updateMedicineAction(m.id, { isActive: !m.isActive })
    if (!result.success) return void toast.error(result.message)
    toast.success(fmt(m.isActive ? tx.hidden : tx.shown, { name: m.name }))
    void queryClient.invalidateQueries({ queryKey: ["medicines"] })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx.medicines}
        description={tx.clinicPharmacySPrice}
        action={
          <>
            <Button asChild variant="outline"><Link href="/admin/dashboard/medicine-orders">{tx.orders}</Link></Button>
            <Button onClick={() => open(null)}><Plus className="size-4" /> {tx.addMedicine}</Button>
          </>
        }
      />
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder={tx.searchBrandGenericMaker} aria-label={tx.searchMedicines} className="pl-9" />
      </div>
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-64 rounded-xl" />}
      {list && list.data.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Pill className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">{deferred ? tx.noMedicinesMatchSearch : tx.noMedicinesYet}</p>
            {!deferred && <Button onClick={() => open(null)}><Plus className="size-4" /> {tx.addFirstMedicine}</Button>}
          </CardContent>
        </Card>
      )}
      {list && list.data.length > 0 && (
        <Card className="py-0">
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">{tx.medicine}</TableHead>
                  <TableHead>{tx.form}</TableHead>
                  <TableHead className="text-right">{tx.price}</TableHead>
                  <TableHead>{tx.rx}</TableHead>
                  <TableHead>{tx.status}</TableHead>
                  <TableHead className="pr-4 text-right">{tx.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="pl-4">
                      <p className="font-medium">{m.name} {m.strength}</p>
                      <p className="text-xs text-muted-foreground">{m.genericName}{m.manufacturer && ` · ${m.manufacturer}`}</p>
                    </TableCell>
                    <TableCell>{FORM_LABEL[m.form]}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(m.unitPrice)}<span className="block text-xs text-muted-foreground">{UNIT_LABEL[m.form]}</span></TableCell>
                    <TableCell>{m.requiresPrescription ? tx.yes : "—"}</TableCell>
                    <TableCell>{m.isActive ? <span className="text-sm text-emerald-700 dark:text-emerald-400">{tx.shown}</span> : <span className="text-sm text-muted-foreground">{tx.hidden}</span>}</TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" aria-label={`Edit ${m.name}`} onClick={() => open(m)}><Pencil className="size-4" /></Button>
                        <Button size="icon" variant="ghost" aria-label={m.isActive ? `Hide ${m.name}` : `Show ${m.name}`} onClick={() => void toggle(m)}>{m.isActive ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button>
                        {isAdmin && <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label={`Delete ${m.name}`} onClick={() => setDeleting(m)}><Trash2 className="size-4" /></Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      {list && list.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{tx.previous}</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {list.meta.totalPages} · {list.meta.total} medicines</span>
          <Button size="sm" variant="outline" disabled={page >= list.meta.totalPages} onClick={() => setPage((p) => p + 1)}>{tx.next}</Button>
        </div>
      )}
      <MedicineFormDialog open={formOpen} onOpenChange={setFormOpen} medicine={editing} />
      <ConfirmActionDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={tx.deleteMedicine}
        description={fmt(tx.deleteConfirm, { name: `${deleting?.name ?? ""} ${deleting?.strength ?? ""}`.trim() })}
        confirmLabel={tx.delete}
        pendingLabel={tx.deleting}
        destructive
        action={() => deleteMedicineAction(deleting!.id)}
        invalidateKeys={[["medicines"]]}
        successMessage={tx.medicineDeleted}
      />
    </div>
  )
}

export default MedicinesManagement
