"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import RatingBreakdown from "@/components/shared/RatingBreakdown"
import RatingStars from "@/components/shared/RatingStars"
import StatsCard from "@/components/shared/StatsCard"
import DataTable from "@/components/shared/table/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useClientDataTable } from "@/hooks/useClientDataTable"
import { useRowActionModalState } from "@/hooks/useRowActionModalState"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate } from "@/lib/format"
import { getMyAppointments } from "@/services/appointment.services"
import { deleteReviewAction, deleteReviewReplyAction, getAllReviews, getMyRatingSummary, getMyReviews } from "@/services/medical.services"
import { type IReview } from "@/types/medical.types"
import { useQuery } from "@tanstack/react-query"
import { type ColumnDef } from "@tanstack/react-table"
import { MessageSquareReply, PenLine, Trash2 } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import ReviewFormDialog from "./ReviewFormDialog"
import ReviewReplyDialog from "./ReviewReplyDialog"

type Mode = "admin" | "doctor" | "patient"

/** The doctor's reply under a review comment (all three views show it). */
const ReplyText = ({ text, label }: { text: string; label: string }) => (
  <div className="mt-2 rounded-lg border-l-2 border-primary bg-muted/50 px-2.5 py-1.5">
    <p className="flex items-center gap-1 text-[11px] font-medium text-primary">
      <MessageSquareReply className="h-3 w-3" aria-hidden />
      {label}
    </p>
    <p className="text-xs text-muted-foreground">{text}</p>
  </div>
)

const ReviewsTable = ({ mode }: { mode: Mode }) => {
  const all = useT().reviews
  const t = all.table
  const isPatient = mode === "patient"
  const isDoctor = mode === "doctor"
  const [createOpen, setCreateOpen] = useState(false)
  const [replyTo, setReplyTo] = useState<IReview | null>(null)
  const [removeReplyOf, setRemoveReplyOf] = useState<IReview | null>(null)

  const { data: response, isLoading, isFetching, error } = useQuery({
    queryKey: ["reviews", mode === "admin" ? "all" : "mine"],
    queryFn: mode === "admin" ? getAllReviews : getMyReviews,
  })

  const { data: summaryResponse } = useQuery({ queryKey: ["rating-summary"], queryFn: getMyRatingSummary, enabled: isDoctor })
  const summary = summaryResponse?.data

  // Patients: find paid appointments that don't have a review yet.
  const { data: appointmentsResponse } = useQuery({
    queryKey: ["appointments", "patient"],
    queryFn: getMyAppointments,
    enabled: isPatient,
  })

  const { editingItem, deletingItem, isEditModalOpen, isDeleteDialogOpen, onEditOpenChange, onDeleteOpenChange, tableActions } =
    useRowActionModalState<IReview>({ enableView: false, enableEdit: isPatient, enableDelete: isPatient })

  const reviews = useMemo(
    () => [...(response?.data ?? [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [response],
  )

  const reviewableAppointments = useMemo(() => {
    const reviewed = new Set(reviews.map((r) => r.appointmentId))
    return (appointmentsResponse?.data ?? []).filter((a) => a.paymentStatus === "PAID" && !reviewed.has(a.id))
  }, [appointmentsResponse, reviews])

  const averageRating = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
  const unanswered = reviews.filter((r) => !r.doctorReply).length

  const getSearchText = useCallback(
    (r: IReview) => `${r.patient?.name ?? ""} ${r.doctor?.name ?? ""} ${r.comment ?? ""} ${r.doctorReply ?? ""}`,
    [],
  )
  const table = useClientDataTable({ data: reviews, getSearchText })

  const columns = useMemo<ColumnDef<IReview>[]>(() => {
    const cols: ColumnDef<IReview>[] = []
    if (!isDoctor) {
      cols.push({ id: "doctor", header: t.doctor, cell: ({ row }) => <span className="text-sm font-medium">{row.original.doctor?.name ?? t.unknown}</span> })
    }
    if (!isPatient) {
      cols.push({ id: "patient", header: t.patient, cell: ({ row }) => <span className="text-sm font-medium">{row.original.patient?.name ?? t.unknown}</span> })
    }
    cols.push(
      {
        id: "rating",
        header: t.rating,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <RatingStars value={row.original.rating} />
            <span className="text-xs text-muted-foreground">{row.original.rating.toFixed(1)}</span>
          </div>
        ),
      },
      {
        id: "comment",
        header: t.comment,
        meta: { card: "wide" },
        cell: ({ row }) => (
          <div className="max-w-md whitespace-normal">
            <p className="text-sm text-muted-foreground">{row.original.comment || "-"}</p>
            {row.original.doctorReply && <ReplyText text={row.original.doctorReply} label={all.reply.fromDoctor} />}
          </div>
        ),
      },
      { id: "date", header: t.date, cell: ({ row }) => <span className="text-sm">{formatDate(row.original.createdAt)}</span> },
    )
    if (isDoctor) {
      cols.push({
        id: "reply",
        header: t.replyCol,
        meta: { card: "wide" },
        cell: ({ row }) => {
          const review = row.original
          return (
            <div className="flex flex-wrap items-center gap-2">
              {review.doctorReply ? (
                <Badge variant="secondary" className="bg-success-soft text-success">{all.reply.answered}</Badge>
              ) : (
                <Badge variant="outline">{all.reply.unanswered}</Badge>
              )}
              <Button size="sm" variant={review.doctorReply ? "outline" : "default"} onClick={() => setReplyTo(review)}>
                <MessageSquareReply className="h-3.5 w-3.5" />
                {review.doctorReply ? all.reply.editReply : all.reply.reply}
              </Button>
              {review.doctorReply && (
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" aria-label={all.reply.deleteReply} onClick={() => setRemoveReplyOf(review)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          )
        },
      })
    }
    return cols
  }, [isDoctor, isPatient, t, all.reply])

  const title = mode === "admin" ? t.adminTitle : isDoctor ? t.doctorTitle : t.patientTitle
  const lead = mode === "admin" ? t.adminLead : isDoctor ? t.doctorLead : t.patientLead

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={lead}
        action={
          isPatient && (
            <Button onClick={() => setCreateOpen(true)} disabled={reviewableAppointments.length === 0}>
              <PenLine className="h-4 w-4" />
              {t.write}
            </Button>
          )
        }
      />

      {isPatient && reviewableAppointments.length === 0 && !isLoading && <p className="-mt-3 text-sm text-muted-foreground">{t.afterPaying}</p>}

      {reviews.length > 0 && !isPatient && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatsCard title={t.total} value={reviews.length} iconName="MessageSquare" />
          <StatsCard title={t.average} value={fmt(t.outOf, { n: averageRating.toFixed(1) })} iconName="Star" />
          {isDoctor && <StatsCard title={t.unanswered} value={unanswered} iconName="MessageSquareReply" />}
        </div>
      )}

      {isDoctor && summary && summary.count > 0 && (
        <section className="rounded-2xl border bg-card p-5 sm:p-6" aria-label={all.breakdown.title}>
          <h2 className="mb-4 text-base font-semibold">{all.breakdown.title}</h2>
          <RatingBreakdown summary={summary} />
        </section>
      )}

      {error ? (
        <QueryError />
      ) : (
        <DataTable
          data={table.rows}
          columns={columns}
          isLoading={isLoading || isFetching}
          emptyMessage={t.empty}
          pagination={table.pagination}
          meta={table.meta}
          search={{ ...table.search, placeholder: t.search }}
          actions={isPatient ? tableActions : undefined}
        />
      )}

      {isPatient && (
        <>
          <ReviewFormDialog open={createOpen} onOpenChange={setCreateOpen} reviewableAppointments={reviewableAppointments} />
          <ReviewFormDialog open={isEditModalOpen} onOpenChange={onEditOpenChange} review={editingItem} />
          <ConfirmActionDialog
            open={isDeleteDialogOpen}
            onOpenChange={onDeleteOpenChange}
            title={t.deleteTitle}
            description={fmt(t.deleteBody, { doctor: deletingItem?.doctor?.name ?? t.thisDoctor })}
            confirmLabel={t.delete}
            pendingLabel={t.deleting}
            destructive
            action={() => deleteReviewAction(deletingItem!.id)}
            invalidateKeys={[["reviews"], ["dashboard-stats"]]}
            successMessage={t.deleted}
          />
        </>
      )}

      {isDoctor && (
        <>
          <ReviewReplyDialog review={replyTo} onOpenChange={(open) => !open && setReplyTo(null)} />
          <ConfirmActionDialog
            open={!!removeReplyOf}
            onOpenChange={(open) => !open && setRemoveReplyOf(null)}
            title={all.reply.removeTitle}
            description={all.reply.removeBody}
            confirmLabel={all.reply.remove}
            pendingLabel={all.reply.removing}
            destructive
            action={() => deleteReviewReplyAction(removeReplyOf!.id)}
            invalidateKeys={[["reviews"], ["rating-summary"]]}
            successMessage={all.reply.removed}
          />
        </>
      )}
    </div>
  )
}

export default ReviewsTable
