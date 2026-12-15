"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { getDoctors } from "@/services/doctor.services"
import { admitPatientAction } from "@/services/hospital.services"
import { getPatients } from "@/services/patient.services"
import { type IBoardWard } from "@/types/hospital.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Check, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  wards: IBoardWard[]
  /** Pre-selects a bed when opened from that bed on the board. */
  bedId?: string
}

/** Admit a patient: pick the patient, the doctor in charge and a free bed. */
const AdmitDialog = ({ open, onOpenChange, wards, bedId: initialBed }: Props) => {
  const t = useT().hospital
  const a = t.admit
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [patientId, setPatientId] = useState("")
  const [doctorId, setDoctorId] = useState("")
  const [bedId, setBedId] = useState(initialBed ?? "")
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)

  const term = search.trim()
  const patients = useQuery({
    queryKey: ["admit-patients", term],
    queryFn: () => getPatients(new URLSearchParams({ limit: "8", ...(term ? { searchTerm: term } : {}) }).toString()),
    enabled: open,
  })
  const doctors = useQuery({ queryKey: ["admit-doctors"], queryFn: () => getDoctors("limit=100"), enabled: open })
  const freeBeds = wards.flatMap((w) => w.beds.filter((b) => b.status === "AVAILABLE").map((b) => ({ ...b, ward: w.name })))

  const reset = () => {
    setSearch("")
    setPatientId("")
    setDoctorId("")
    setReason("")
    setBedId(initialBed ?? "")
  }

  const submit = async () => {
    setSaving(true)
    const result = await admitPatientAction({ patientId, doctorId, bedId, reason: reason.trim() })
    setSaving(false)
    if (!result.success) return void toast.error(result.message)
    toast.success(a.done)
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
    void queryClient.invalidateQueries({ queryKey: ["admissions"] })
    reset()
    onOpenChange(false)
  }

  const ready = patientId && doctorId && bedId && reason.trim().length >= 3

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) reset(); onOpenChange(next) }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{a.title}</DialogTitle>
          <DialogDescription>{a.lead}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admit-patient-search">{a.patient}</Label>
            <Input id="admit-patient-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={a.searchPatient} autoComplete="off" />
            <ul className="max-h-44 space-y-1 overflow-y-auto rounded-xl border p-1" aria-label={a.patient}>
              {patients.isLoading ? (
                <li className="p-2 text-sm text-muted-foreground">{t.common.loading}</li>
              ) : (patients.data?.data ?? []).length === 0 ? (
                <li className="p-2 text-sm text-muted-foreground">{a.noPatients}</li>
              ) : (
                (patients.data?.data ?? []).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setPatientId(p.id)}
                      aria-pressed={patientId === p.id}
                      className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted", patientId === p.id && "bg-primary/10")}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{p.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{p.email}</span>
                      </span>
                      {patientId === p.id && <Check className="size-4 text-primary" aria-hidden />}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="admit-doctor">{a.doctor}</Label>
              <Select value={doctorId} onValueChange={setDoctorId}>
                <SelectTrigger id="admit-doctor" className="w-full"><SelectValue placeholder={a.pickDoctor} /></SelectTrigger>
                <SelectContent>
                  {(doctors.data?.data ?? []).map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="admit-bed">{a.bed}</Label>
              <Select value={bedId} onValueChange={setBedId} disabled={freeBeds.length === 0}>
                <SelectTrigger id="admit-bed" className="w-full"><SelectValue placeholder={freeBeds.length ? a.pickBed : a.noFreeBeds} /></SelectTrigger>
                <SelectContent>
                  {freeBeds.map((b) => <SelectItem key={b.id} value={b.id}>{b.ward} · {b.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admit-reason">{a.reason}</Label>
            <Textarea id="admit-reason" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={a.reasonPlaceholder} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t.common.cancel}</Button>
          <Button onClick={() => void submit()} disabled={!ready || saving}>
            {saving && <Loader2 className="size-4 animate-spin" />} {a.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AdmitDialog
