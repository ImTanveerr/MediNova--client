"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import PrescriptionFormDialog from "@/components/modules/Prescriptions/PrescriptionFormDialog"
import PrescriptionItems, { prescriptionSummary } from "@/components/modules/Prescriptions/PrescriptionItems"
import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import DataTable from "@/components/shared/table/DataTable"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useClientDataTable } from "@/hooks/useClientDataTable"
import { useRowActionModalState } from "@/hooks/useRowActionModalState"
import { formatDate } from "@/lib/format"
import { deletePrescriptionAction, getAllPrescriptions, getMyPrescriptions } from "@/services/medical.services"
import { type IPrescription } from "@/types/medical.types"
import { useQuery } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { FileDown } from "lucide-react"
import { useCallback, useMemo } from "react"

type Mode = "admin" | "doctor" | "patient"


/** Opens the PDF in a new tab through the app (Cloudinary links need a fresh signed URL). */
const PdfLink = ({ id, url }: { id?: string; url?: string | null }) => {
  const tx = useT().doc.rxTable
  return id && url ? (
    <Button asChild variant="outline" size="sm">
      <a href={`/api/prescriptions/${id}`} target="_blank" rel="noopener noreferrer">
        <FileDown className="h-4 w-4" />
        {tx.pdf}
      </a>
    </Button>
  ) : (
    <span className="text-xs text-muted-foreground">{tx.notAvailable}</span>
  )
}

const PrescriptionsTable = ({ mode }: { mode: Mode }) => {
  const tx = useT().doc.rxTable
  const rxItems = useT().doc.rxItems
  const { data: response, isLoading, isFetching, error } = useQuery({
    queryKey: ["prescriptions", mode === "admin" ? "all" : "mine"],
    queryFn: mode === "admin" ? getAllPrescriptions : getMyPrescriptions,
  })

  const isDoctor = mode === "doctor"
  const {
    viewingItem,
    editingItem,
    deletingItem,
    isViewDialogOpen,
    isEditModalOpen,
    isDeleteDialogOpen,
    onViewOpenChange,
    onEditOpenChange,
    onDeleteOpenChange,
    tableActions,
  } = useRowActionModalState<IPrescription>({ enableEdit: isDoctor, enableDelete: isDoctor })

  const prescriptions = useMemo(
    () => [...(response?.data ?? [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [response],
  )
  const getSearchText = useCallback(
    (p: IPrescription) =>
      [p.patient?.name, p.doctor?.name, p.instructions, ...(p.medicines ?? []).map((m) => m.name), ...(p.tests ?? []).map((t) => t.name)]
        .filter(Boolean)
        .join(" "),
    [],
  )
  const table = useClientDataTable({ data: prescriptions, getSearchText })

  const columns = useMemo<ColumnDef<IPrescription>[]>(() => {
    const cols: ColumnDef<IPrescription>[] = []
    if (mode !== "doctor") {
      cols.push({
        id: "doctor",
        header: tx.doctor,
        cell: ({ row }) => <span className="text-sm font-medium">{row.original.doctor?.name ?? tx.unknown}</span>,
      })
    }
    if (mode !== "patient") {
      cols.push({
        id: "patient",
        header: tx.patient,
        cell: ({ row }) => <span className="text-sm font-medium">{row.original.patient?.name ?? tx.unknown}</span>,
      })
    }
    cols.push(
      {
        id: "items",
        header: tx.prescribed,
        meta: { card: "wide" },
        cell: ({ row }) => <p className="max-w-xs truncate text-sm text-muted-foreground">{prescriptionSummary(row.original, rxItems)}</p>,
      },
      { id: "issued", header: tx.issued, cell: ({ row }) => <span className="text-sm">{formatDate(row.original.createdAt)}</span> },
      { id: "followUp", header: tx.followUp, cell: ({ row }) => <span className="text-sm">{formatDate(row.original.followUpDate)}</span> },
      { id: "pdf", header: tx.file, cell: ({ row }) => <PdfLink id={row.original.id} url={row.original.pdfUrl} /> },
    )
    return cols
  }, [mode, tx, rxItems])

  return (
    <div>
      <PageHeader
        title={mode === "patient" ? tx.myPrescriptions : tx.prescriptions}
        description={mode === "admin" ? tx.allPrescriptionsIssuedPlatform : mode === "doctor" ? tx.prescriptionsVeWrittenWrite : tx.prescriptionsFromDoctorsDownload}
      />

      {error ? (
        <QueryError />
      ) : (
        <DataTable
          data={table.rows}
          columns={columns}
          isLoading={isLoading || isFetching}
          emptyMessage={tx.noPrescriptionsYet}
          pagination={table.pagination}
          meta={table.meta}
          search={{ ...table.search, placeholder: tx.searchPrescriptions }}
          actions={tableActions}
        />
      )}

      <Dialog open={isViewDialogOpen} onOpenChange={onViewOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{tx.prescription}</DialogTitle>
            <DialogDescription>
              Issued {formatDate(viewingItem?.createdAt)} by {viewingItem?.doctor?.name ?? "the doctor"} for{" "}
              {viewingItem?.patient?.name ?? "the patient"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {viewingItem && <PrescriptionItems prescription={viewingItem} />}
            <div className="flex items-center justify-between gap-3 text-sm">
              <span>
                <span className="text-muted-foreground">{tx.followUp2}</span> {formatDate(viewingItem?.followUpDate)}
              </span>
              <PdfLink id={viewingItem?.id} url={viewingItem?.pdfUrl} />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isDoctor && (
        <>
          <PrescriptionFormDialog open={isEditModalOpen} onOpenChange={onEditOpenChange} prescription={editingItem} />
          <ConfirmActionDialog
            open={isDeleteDialogOpen}
            onOpenChange={onDeleteOpenChange}
            title={tx.deletePrescription}
            description={fmt(tx.deleteConfirm, { name: deletingItem?.patient?.name ?? tx.thisPatient })}
            confirmLabel={tx.delete}
            pendingLabel={tx.deleting}
            destructive
            action={() => deletePrescriptionAction(deletingItem!.id)}
            invalidateKeys={[["prescriptions"]]}
            successMessage={tx.prescriptionDeleted}
          />
        </>
      )}
    </div>
  )
}

export default PrescriptionsTable
