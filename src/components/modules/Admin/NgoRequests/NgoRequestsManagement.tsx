"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getNgoInquiries, updateNgoInquiryAction } from "@/services/ngo.services"
import { type INgoInquiry, type NgoInquiryStatus } from "@/types/ngo.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Building2, Loader2, Mail, Phone } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

const STATUSES: NgoInquiryStatus[] = ["NEW", "CONTACTED", "PARTNERED", "DECLINED"]

const TONE: Record<NgoInquiryStatus, string> = {
  NEW: "bg-primary text-primary-foreground",
  CONTACTED: "bg-accent text-accent-foreground",
  PARTNERED: "bg-success-soft text-success",
  DECLINED: "bg-muted text-muted-foreground",
}

const InquiryCard = ({ inquiry }: { inquiry: INgoInquiry }) => {
  const t = useT().ngo
  const a = t.admin
  const queryClient = useQueryClient()
  const [note, setNote] = useState(inquiry.adminNote ?? "")
  const { mutateAsync, isPending, variables } = useMutation({
    mutationFn: (payload: { status?: NgoInquiryStatus; adminNote?: string | null }) => updateNgoInquiryAction(inquiry.id, payload),
  })

  const save = async (payload: { status?: NgoInquiryStatus; adminNote?: string | null }) => {
    const result = await mutateAsync(payload)
    if (!result.success) return void toast.error(result.message)
    toast.success(a.saved)
    void queryClient.invalidateQueries({ queryKey: ["ngo-inquiries"] })
  }

  const noteChanged = note.trim() !== (inquiry.adminNote ?? "")

  return (
    <li className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-2 font-semibold">
            <Building2 className="size-4 shrink-0 text-primary" aria-hidden />
            <span className="truncate">{inquiry.organization}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {inquiry.contactName} · {fmt(a.received, { date: formatDate(inquiry.createdAt) })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={cn("border-0", TONE[inquiry.status])}>{t.status[inquiry.status]}</Badge>
          <Select value={inquiry.status} onValueChange={(status) => void save({ status: status as NgoInquiryStatus })} disabled={isPending}>
            <SelectTrigger size="sm" className="w-40" aria-label={a.changeStatus}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{t.status[s]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="whitespace-pre-line rounded-xl bg-muted/40 p-3 text-sm">{inquiry.message}</p>

      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={`mailto:${inquiry.email}`}><Mail className="size-4" /> {a.email}: {inquiry.email}</a>
        </Button>
        {inquiry.phone && (
          <Button asChild size="sm" variant="outline">
            <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, "")}`}><Phone className="size-4" /> {a.call}: {inquiry.phone}</a>
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor={`note-${inquiry.id}`} className="text-xs font-medium text-muted-foreground">{a.note}</label>
        <Textarea id={`note-${inquiry.id}`} rows={2} maxLength={1000} placeholder={a.notePlaceholder} value={note} onChange={(e) => setNote(e.target.value)} />
        {noteChanged && (
          <Button size="sm" onClick={() => void save({ adminNote: note.trim() || null })} disabled={isPending}>
            {isPending && variables?.adminNote !== undefined && <Loader2 className="size-4 animate-spin" />}
            {a.saveNote}
          </Button>
        )}
      </div>
    </li>
  )
}

/** Admin: partnership requests from the public NGO page. */
const NgoRequestsManagement = () => {
  const t = useT().ngo
  const a = t.admin
  const [status, setStatus] = useState<NgoInquiryStatus | "ALL">("ALL")
  const { data, isLoading, isError } = useQuery({
    queryKey: ["ngo-inquiries", status],
    queryFn: () => getNgoInquiries(status === "ALL" ? undefined : status),
  })
  const inquiries = data?.data ?? []

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{a.title}</h1>
        <p className="text-sm text-muted-foreground">{a.lead}</p>
      </div>

      <div role="tablist" aria-label={a.changeStatus} className="flex flex-wrap gap-2">
        {(["ALL", ...STATUSES] as const).map((s) => (
          <Button key={s} role="tab" aria-selected={status === s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>
            {s === "ALL" ? a.all : t.status[s]}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /></p>
      ) : isError ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{a.loadFailed}</p>
      ) : inquiries.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{a.empty}</p>
      ) : (
        <ul className="space-y-4">
          {inquiries.map((inquiry) => <InquiryCard key={`${inquiry.id}-${inquiry.updatedAt}`} inquiry={inquiry} />)}
        </ul>
      )}
    </div>
  )
}

export default NgoRequestsManagement
