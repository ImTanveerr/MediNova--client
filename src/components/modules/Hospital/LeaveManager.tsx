"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate, formatDateTime } from "@/lib/format"
import { getDoctors } from "@/services/doctor.services"
import {
  addLeaveAction,
  addMyLeaveAction,
  getAllLeave,
  getLeaveConflicts,
  getMyLeave,
  removeLeaveAction,
  removeMyLeaveAction,
} from "@/services/hospital.services"
import { type IDoctorLeave } from "@/types/hospital.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarOff, Loader2, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Empty, Loading, PageHeader, todayKey } from "./shared"

type Mode = "doctor" | "admin" | "desk"

const range = (leave: IDoctorLeave, text: { days: string; oneDay: string }) =>
  leave.startDate.slice(0, 10) === leave.endDate.slice(0, 10)
    ? fmt(text.oneDay, { from: formatDate(leave.startDate) })
    : fmt(text.days, { from: formatDate(leave.startDate), to: formatDate(leave.endDate) })

const AddLeaveForm = ({ mode }: { mode: Mode }) => {
  const t = useT().hospital
  const l = t.leave
  const queryClient = useQueryClient()
  const doctors = useQuery({ queryKey: ["leave-doctors"], queryFn: () => getDoctors("limit=100"), enabled: mode === "admin" })
  const [doctorId, setDoctorId] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    const payload = { startDate: from, endDate: to || from, reason: reason.trim() || null }
    const result = mode === "admin" ? await addLeaveAction({ ...payload, doctorId }) : await addMyLeaveAction(payload)
    setSaving(false)
    if (!result.success) return void toast.error(result.message)
    toast.success(fmt(l.added, { n: result.data.affectedAppointments }))
    setFrom("")
    setTo("")
    setReason("")
    void queryClient.invalidateQueries({ queryKey: ["leave"] })
  }

  return (
    <section aria-labelledby="add-leave" className="space-y-4 rounded-3xl border bg-card p-4 sm:p-5">
      <h2 id="add-leave" className="flex items-center gap-2 font-semibold"><CalendarOff className="size-5 text-primary" aria-hidden /> {l.add}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {mode === "admin" && (
          <div className="space-y-1">
            <Label htmlFor="leave-doctor">{l.doctor}</Label>
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger id="leave-doctor" className="w-full"><SelectValue placeholder={l.pickDoctor} /></SelectTrigger>
              <SelectContent>
                {(doctors.data?.data ?? []).map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="leave-from">{l.from}</Label>
          <Input id="leave-from" type="date" min={todayKey()} value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="leave-to">{l.to}</Label>
          <Input id="leave-to" type="date" min={from || todayKey()} value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="leave-reason">{l.reason} <span className="font-normal text-muted-foreground">({t.common.optional})</span></Label>
          <Input id="leave-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={l.reasonPlaceholder} maxLength={200} />
        </div>
      </div>
      <Button onClick={() => void submit()} disabled={saving || !from || (mode === "admin" && !doctorId)}>
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} {l.add}
      </Button>
    </section>
  )
}

const Conflicts = () => {
  const t = useT().hospital
  const l = t.leave
  const { data, isLoading } = useQuery({ queryKey: ["leave", "conflicts"], queryFn: getLeaveConflicts })
  const rows = data?.data ?? []
  return (
    <section aria-labelledby="leave-conflicts" className="space-y-3">
      <div>
        <h2 id="leave-conflicts" className="text-lg font-semibold">{l.conflictsTitle}</h2>
        <p className="text-sm text-muted-foreground">{l.conflictsLead}</p>
      </div>
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : rows.length === 0 ? (
        <Empty>{l.noConflicts}</Empty>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {rows.map((c) => (
            <li key={c.appointmentId} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
              <span className="font-medium">{c.doctor.name}</span>
              <span className="text-muted-foreground">{formatDateTime(c.sessionStart)}{c.serial ? ` · ${fmt(l.serial, { n: c.serial })}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/**
 * Doctor leave. "doctor": a doctor's own days off. "admin": every doctor's leave, add/remove.
 * "desk": the front desk sees the leave and the visits still on leave days, without changing them.
 */
const LeaveManager = ({ mode }: { mode: Mode }) => {
  const t = useT().hospital
  const l = t.leave
  const [removing, setRemoving] = useState<IDoctorLeave | null>(null)
  const { data, isLoading, isError } = useQuery({
    queryKey: ["leave", mode],
    queryFn: () => (mode === "doctor" ? getMyLeave() : getAllLeave()),
  })
  const rows = data?.data ?? []


  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title={mode === "doctor" ? l.title : l.adminTitle} lead={mode === "doctor" ? l.lead : l.adminLead} />
      {mode !== "desk" && <AddLeaveForm mode={mode} />}
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : rows.length === 0 ? (
        <Empty>{l.empty}</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((leave) => (
            <li key={leave.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div className="min-w-0">
                {mode !== "doctor" && <p className="font-semibold">{leave.doctor.name}</p>}
                <p className={mode === "doctor" ? "font-semibold" : "text-sm"}>{range(leave, l)}</p>
                {leave.reason && <p className="text-sm text-muted-foreground">{leave.reason}</p>}
              </div>
              {mode !== "desk" && (
                <Button size="sm" variant="outline" onClick={() => setRemoving(leave)}>
                  <Trash2 className="size-4" /> {t.common.remove}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {mode !== "doctor" && <Conflicts />}
      {removing && (
        <ConfirmActionDialog
          open
          onOpenChange={(open) => !open && setRemoving(null)}
          title={t.common.remove}
          description={`${range(removing, l)} — ${l.removeConfirm}`}
          confirmLabel={t.common.remove}
          destructive
          action={() => (mode === "doctor" ? removeMyLeaveAction(removing.id) : removeLeaveAction(removing.id))}
          invalidateKeys={[["leave"]]}
          successMessage={l.removed}
        />
      )}
    </div>
  )
}

export default LeaveManager
