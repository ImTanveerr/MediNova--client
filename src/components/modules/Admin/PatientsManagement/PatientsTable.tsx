"use client"
import { fmt } from "@/i18n/define"
import { useIsAdmin } from "@/providers/ViewerRoleProvider"
import { useT } from "@/i18n/I18nProvider"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import DateCell from "@/components/shared/cell/DateCell"
import StatusBadgeCell from "@/components/shared/cell/StatusBadgeCell"
import UserInfoCell from "@/components/shared/cell/UserInfoCell"
import PageHeader from "@/components/shared/PageHeader"
import DataTable from "@/components/shared/table/DataTable"
import { type DataTableFilterConfig, type DataTableFilterValues } from "@/components/shared/table/DataTableFilters"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useRowActionModalState } from "@/hooks/useRowActionModalState"
import { useServerManagedDataTable } from "@/hooks/useServerManagedDataTable"
import { serverManagedFilter, useServerManagedDataTableFilters } from "@/hooks/useServerManagedDataTableFilters"
import { useServerManagedDataTableSearch } from "@/hooks/useServerManagedDataTableSearch"
import { changeUserStatusAction } from "@/services/admin.services"
import { deletePatientAction, getPatients } from "@/services/patient.services"
import { type PaginationMeta } from "@/types/api.types"
import { UserStatus } from "@/types/doctor.types"
import { type IAdminPatient } from "@/types/patient.types"
import { useQuery } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import EditPatientDialog from "./EditPatientDialog"
import { BLOOD_GROUP_LABEL } from "./patientLabels"
import ViewPatientDialog from "./ViewPatientDialog"

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const STATUS_FILTER_KEY = "user.status"
const GENDER_FILTER_KEY = "patientHealthData.gender"
const BLOOD_GROUP_FILTER_KEY = "patientHealthData.bloodGroup"

const PATIENT_FILTER_DEFINITIONS = [
  serverManagedFilter.single(STATUS_FILTER_KEY),
  serverManagedFilter.single(GENDER_FILTER_KEY),
  serverManagedFilter.single(BLOOD_GROUP_FILTER_KEY),
]

const buildFilterConfigs = (tx: Record<"fAccount" | "fActive" | "fBlocked" | "fGender" | "fMale" | "fFemale" | "fOther" | "fBlood", string>): DataTableFilterConfig[] => [
  {
    id: STATUS_FILTER_KEY,
    label: tx.fAccount,
    type: "single-select",
    options: [
      { label: tx.fActive, value: "ACTIVE" },
      { label: tx.fBlocked, value: "BLOCKED" },
    ],
  },
  {
    id: GENDER_FILTER_KEY,
    label: tx.fGender,
    type: "single-select",
    options: [
      { label: tx.fMale, value: "MALE" },
      { label: tx.fFemale, value: "FEMALE" },
      { label: tx.fOther, value: "OTHER" },
    ],
  },
  {
    id: BLOOD_GROUP_FILTER_KEY,
    label: tx.fBlood,
    type: "single-select",
    options: Object.entries(BLOOD_GROUP_LABEL).map(([value, label]) => ({ label, value })),
  },
]

/** Admin-only list of patient accounts: monitor, edit contact details, block/unblock, delete. */
const PatientsTable = ({ initialQueryString }: { initialQueryString: string }) => {
  const tx = useT().mgmt.patients
  const filterConfigs = useMemo(() => buildFilterConfigs(tx), [tx])
  const searchParams = useSearchParams()
  const [statusTarget, setStatusTarget] = useState<IAdminPatient | null>(null)
  // The front desk and nurses look patients up; only admins edit, block or delete them.
  const isAdmin = useIsAdmin()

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
  } = useRowActionModalState<IAdminPatient>({ enableEdit: isAdmin, enableDelete: isAdmin })

  const {
    queryStringFromUrl,
    optimisticSortingState,
    optimisticPaginationState,
    isRouteRefreshPending,
    updateParams,
    handleSortingChange,
    handlePaginationChange,
  } = useServerManagedDataTable({ searchParams, defaultPage: DEFAULT_PAGE, defaultLimit: DEFAULT_LIMIT })

  const queryString = queryStringFromUrl || initialQueryString

  const { searchTermFromUrl, handleDebouncedSearchChange } = useServerManagedDataTableSearch({ searchParams, updateParams })

  const { filterValues, handleFilterChange, clearAllFilters } = useServerManagedDataTableFilters({
    searchParams,
    definitions: PATIENT_FILTER_DEFINITIONS,
    updateParams,
  })

  const { data: response, isLoading, isFetching } = useQuery({
    queryKey: ["patients", queryString],
    queryFn: () => getPatients(queryString),
  })

  const patients = response?.data ?? []
  const meta: PaginationMeta | undefined = response?.meta

  const filterValuesForTable = useMemo<DataTableFilterValues>(
    () => ({
      [STATUS_FILTER_KEY]: filterValues[STATUS_FILTER_KEY],
      [GENDER_FILTER_KEY]: filterValues[GENDER_FILTER_KEY],
      [BLOOD_GROUP_FILTER_KEY]: filterValues[BLOOD_GROUP_FILTER_KEY],
    }),
    [filterValues],
  )

  const columns = useMemo<ColumnDef<IAdminPatient>[]>(
    () => [
      {
        id: "name",
        accessorKey: "name",
        header: tx.patient,
        cell: ({ row }) => (
          <UserInfoCell name={row.original.name} email={row.original.email} profilePhoto={row.original.profilePhoto ?? undefined} />
        ),
      },
      {
        id: "contactNumber",
        accessorKey: "contactNumber",
        header: tx.contact,
        enableSorting: false,
        cell: ({ row }) => <span className="text-sm">{row.original.contactNumber || "-"}</span>,
      },
      {
        id: "health",
        header: tx.health,
        enableSorting: false,
        cell: ({ row }) => {
          const health = row.original.patientHealthData
          if (!health) return <span className="text-xs text-muted-foreground">{tx.notFilled}</span>
          return (
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary" className="font-normal capitalize">{health.gender.toLowerCase()}</Badge>
              <Badge variant="outline" className="font-normal">{BLOOD_GROUP_LABEL[health.bloodGroup]}</Badge>
            </div>
          )
        },
      },
      {
        id: "visits",
        header: tx.visits,
        enableSorting: false,
        cell: ({ row }) => <span className="text-sm tabular-nums">{row.original._count.appointments}</span>,
      },
      {
        id: "status",
        header: tx.account,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1">
            <StatusBadgeCell status={(row.original.user?.status ?? "ACTIVE") as UserStatus} />
            {!row.original.user?.emailVerified && <span className="text-xs text-muted-foreground">{tx.emailNotVerified}</span>}
          </div>
        ),
      },
      {
        id: "createdAt",
        accessorKey: "createdAt",
        header: tx.joined,
        cell: ({ row }) => <DateCell date={row.original.createdAt} />,
      },
      {
        id: "access",
        header: tx.access,
        enableSorting: false,
        cell: ({ row }) => {
          const blocked = row.original.user?.status === "BLOCKED"
          if (!isAdmin) return <span className="text-sm text-muted-foreground">{blocked ? tx.unblock : "—"}</span>
          return (
            <Button size="sm" variant={blocked ? "outline" : "ghost"} onClick={() => setStatusTarget(row.original)}>
              {blocked ? tx.unblock : tx.block}
            </Button>
          )
        },
      },
    ],
    [tx, isAdmin],
  )

  const statusTargetBlocked = statusTarget?.user?.status === "BLOCKED"

  return (
    <>
      <PageHeader
        eyebrow={tx.userManagement}
        title={tx.patients}
        description={tx.monitorPatientAccountsReview}
      />

      <DataTable
        data={patients}
        columns={columns}
        isLoading={isLoading || isFetching || isRouteRefreshPending}
        emptyMessage={tx.noPatientsFound}
        sorting={{ state: optimisticSortingState, onSortingChange: handleSortingChange }}
        pagination={{ state: optimisticPaginationState, onPaginationChange: handlePaginationChange }}
        search={{
          initialValue: searchTermFromUrl,
          placeholder: tx.searchByNameEmail,
          debounceMs: 700,
          onDebouncedChange: handleDebouncedSearchChange,
        }}
        filters={{
          configs: filterConfigs,
          values: filterValuesForTable,
          onFilterChange: handleFilterChange,
          onClearAll: clearAllFilters,
        }}
        meta={meta}
        actions={tableActions}
      />

      <ViewPatientDialog open={isViewDialogOpen} onOpenChange={onViewOpenChange} patientId={viewingItem?.id} />

      <EditPatientDialog open={isEditModalOpen} onOpenChange={onEditOpenChange} patient={editingItem} />

      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={onDeleteOpenChange}
        title={tx.deletePatient}
        description={
          <>
            Remove <strong>{deletingItem?.name}</strong> ({deletingItem?.email})? They are signed out and can no longer log in.
            Their upcoming appointments are cancelled; past visits, prescriptions and reports are kept.
          </>
        }
        confirmLabel={tx.delete}
        pendingLabel={tx.deleting}
        destructive
        action={() => deletePatientAction(deletingItem!.id)}
        invalidateKeys={[["patients"], ["dashboard-stats"]]}
        successMessage={tx.patientDeleted}
      />

      <ConfirmActionDialog
        open={!!statusTarget}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={statusTargetBlocked ? tx.unblockPatient : tx.blockPatient}
        description={
          statusTargetBlocked ? (
            fmt(tx.unblockConfirm, { name: statusTarget?.name ?? "" })
          ) : (
            fmt(tx.blockConfirm, { name: statusTarget?.name ?? "" })
          )
        }
        confirmLabel={statusTargetBlocked ? tx.unblock : tx.block}
        destructive={!statusTargetBlocked}
        action={() =>
          changeUserStatusAction({ userId: statusTarget!.userId, userStatus: statusTargetBlocked ? "ACTIVE" : "BLOCKED" })
        }
        invalidateKeys={[["patients"]]}
        successMessage={statusTargetBlocked ? tx.patientUnblocked : tx.patientBlocked}
      />
    </>
  )
}

export default PatientsTable
