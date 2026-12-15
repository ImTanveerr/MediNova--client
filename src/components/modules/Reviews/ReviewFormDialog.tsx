"use client"

import { formatClinicDate } from "@/lib/clinicTime"
import { FormTextarea } from "@/components/shared/form/FormInput"
import RatingStars from "@/components/shared/RatingStars"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createReviewAction, updateReviewAction } from "@/services/medical.services"
import { type IAppointment } from "@/types/appointment.types"
import { type IReview } from "@/types/medical.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

interface ReviewFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit mode */
  review?: IReview | null
  /** Create mode: paid appointments that haven't been reviewed yet */
  reviewableAppointments?: IAppointment[]
}

const ReviewFormDialog = ({ open, onOpenChange, review, reviewableAppointments = [] }: ReviewFormDialogProps) => {
  const t = useT().reviews.form
  const isEdit = !!review
  const queryClient = useQueryClient()
  const [appointmentId, setAppointmentId] = useState("")
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)

  const key = open ? (review?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setErrors({})
    setAppointmentId("")
    setRating(review?.rating ?? 0)
    setComment(review?.comment ?? "")
  }

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () =>
      isEdit && review
        ? updateReviewAction(review.id, { rating, comment: comment.trim() })
        : createReviewAction({ appointmentId, rating, comment: comment.trim() }),
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!isEdit && !appointmentId) nextErrors.appointmentId = t.chooseAppointment
    if (rating < 1) nextErrors.rating = t.pickRating
    if (!comment.trim()) nextErrors.comment = t.writeComment
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const result = await mutateAsync()
    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(isEdit ? t.updated : t.thanks)
    onOpenChange(false)
    void queryClient.invalidateQueries({ queryKey: ["reviews"] })
    void queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? t.editTitle : t.newTitle}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? fmt(t.editLead, { doctor: review?.doctor?.name ?? t.theDoctor })
                : t.newLead}
            </DialogDescription>
          </DialogHeader>

          {!isEdit && (
            <div className="space-y-1.5">
              <Label htmlFor="review-appointment" className={errors.appointmentId ? "text-destructive" : undefined}>
                {t.appointment}
              </Label>
              <Select value={appointmentId} onValueChange={setAppointmentId}>
                <SelectTrigger id="review-appointment" className="w-full">
                  <SelectValue placeholder={t.chooseAppointment} />
                </SelectTrigger>
                <SelectContent>
                  {reviewableAppointments.map((appointment) => (
                    <SelectItem key={appointment.id} value={appointment.id}>
                      {appointment.doctor?.name ?? t.doctor} — {formatClinicDate(appointment.expectedTime)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.appointmentId && <p role="alert" className="text-sm text-destructive">{errors.appointmentId}</p>}
            </div>
          )}

          <div className="space-y-1.5">
            <Label className={errors.rating ? "text-destructive" : undefined}>{t.rating}</Label>
            <RatingStars value={rating} onChange={setRating} size="md" />
            {errors.rating && <p role="alert" className="text-sm text-destructive">{errors.rating}</p>}
          </div>

          <FormTextarea
            id="review-comment"
            label={t.comment}
            rows={4}
            placeholder={t.commentPlaceholder}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            error={errors.comment}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {t.cancel}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? t.save : t.submit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ReviewFormDialog
