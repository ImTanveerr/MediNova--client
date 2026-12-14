"use client"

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
    toast.success(m.isActive ? `${m.name} hidden from the price list` : `${m.name} is back on the price list`)
    void queryClient.invalidateQueries({ queryKey: ["medicines"] })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicines"
        description="The clinic pharmacy's price list. Active medicines appear on the public Medicine page and can be ordered."
        action={
          <>
            <Button asChild variant="outline"><Link href="/admin/dashboard/medicine-orders">Orders</Link></Button>
            <Button onClick={() => open(null)}><Plus className="size-4" /> Add medicine</Button>
          </>
        }
      />
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search brand, generic or maker…" aria-label="Search medicines" className="pl-9" />
      </div>
      {error && <QueryError onRetry={() => void refetch()} retrying={isRefetching} />}
      {isLoading && <Skeleton className="h-64 rounded-xl" />}
      {list && list.data.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Pill className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">{deferred ? "No medicines match your search" : "No medicines yet"}</p>
            {!deferred && <Button onClick={() => open(null)}><Plus className="size-4" /> Add the first medicine</Button>}
          </CardContent>
        </Card>
      )}
      {list && list.data.length > 0 && (
        <Card className="py-0">
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Medicine</TableHead>
                  <TableHead>Form</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Rx</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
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
                    <TableCell>{m.requiresPrescription ? "Yes" : "—"}</TableCell>
                    <TableCell>{m.isActive ? <span className="text-sm text-emerald-700 dark:text-emerald-400">Shown</span> : <span className="text-sm text-muted-foreground">Hidden</span>}</TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" aria-label={`Edit ${m.name}`} onClick={() => open(m)}><Pencil className="size-4" /></Button>
                        <Button size="icon" variant="ghost" aria-label={m.isActive ? `Hide ${m.name}` : `Show ${m.name}`} onClick={() => void toggle(m)}>{m.isActive ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button>
                        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label={`Delete ${m.name}`} onClick={() => setDeleting(m)}><Trash2 className="size-4" /></Button>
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
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {list.meta.totalPages} · {list.meta.total} medicines</span>
          <Button size="sm" variant="outline" disabled={page >= list.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
      <MedicineFormDialog open={formOpen} onOpenChange={setFormOpen} medicine={editing} />
      <ConfirmActionDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this medicine?"
        description={<><strong>{deleting?.name} {deleting?.strength}</strong> will be removed. Medicines that were ordered can&apos;t be deleted; hide them instead.</>}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        destructive
        action={() => deleteMedicineAction(deleting!.id)}
        invalidateKeys={[["medicines"]]}
        successMessage="Medicine deleted"
      />
    </div>
  )
}

export default MedicinesManagement
