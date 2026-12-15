"use client"

import { FormTextarea } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { replyToReviewAction } from "@/services/medical.services"
import { type IReview } from "@/types/medical.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

/** The doctor writes (or edits) their public reply to one review. */
const ReviewReplyDialog = ({ review, onOpenChange }: { review: IReview | null; onOpenChange: (open: boolean) => void }) => {
  const t = useT().reviews.reply
  const queryClient = useQueryClient()
  const [text, setText] = useState("")
  const [error, setError] = useState<string>()
  const [prevId, setPrevId] = useState<string | null>(null)

  const id = review?.id ?? null
  if (id !== prevId) {
    setPrevId(id)
    setText(review?.doctorReply ?? "")
    setError(undefined)
  }

  const { mutateAsync, isPending } = useMutation({ mutationFn: () => replyToReviewAction(review!.id, text.trim()) })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return setError(t.tooShort)
    if (trimmed.length > 1000) return setError(t.tooLong)
    const result = await mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(t.saved)
    onOpenChange(false)
    void queryClient.invalidateQueries({ queryKey: ["reviews"] })
    void queryClient.invalidateQueries({ queryKey: ["rating-summary"] })
  }

  return (
    <Dialog open={!!review} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{fmt(t.title, { name: review?.patient?.name ?? t.anonymous })}</DialogTitle>
            <DialogDescription>{t.lead}</DialogDescription>
          </DialogHeader>
          {review?.comment && (
            <blockquote className="rounded-xl border-l-2 border-rating bg-muted/50 px-3 py-2 text-sm text-muted-foreground">“{review.comment}”</blockquote>
          )}
          <FormTextarea
            id="review-reply"
            label={t.reply}
            rows={4}
            maxLength={1000}
            placeholder={t.placeholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
            error={error}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {t.cancel}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? t.saving : t.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ReviewReplyDialog
