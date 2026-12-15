"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { dischargePatientAction } from "@/services/hospital.services"
import { type IAdmission } from "@/types/hospital.types"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { todayKey } from "./shared"

/** The doctor in charge (or an admin) writes the discharge summary; the bed goes for cleaning. */
const DischargeDialog = ({ admission, open, onOpenChange }: { admission: IAdmission; open: boolean; onOpenChange: (open: boolean) => void }) => {
  const t = useT().hospital
  const d = t.discharge
  const queryClient = useQueryClient()
  const [diagnosis, setDiagnosis] = useState("")
  const [treatment, setTreatment] = useState("")
  const [advice, setAdvice] = useState("")
  const [followUp, setFollowUp] = useState("")
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    const result = await dischargePatientAction(admission.id, {
      diagnosis: diagnosis.trim(),
      treatmentSummary: treatment.trim() || null,
      dischargeAdvice: advice.trim() || null,
      followUpDate: followUp || null,
    })
    setSaving(false)
    if (!result.success) return void toast.error(result.message)
    toast.success(d.done)
    void queryClient.invalidateQueries({ queryKey: ["admissions"] })
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{fmt(d.title, { name: admission.patient.name })}</DialogTitle>
          <DialogDescription>{d.lead}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dc-diagnosis">{d.diagnosis}</Label>
            <Textarea id="dc-diagnosis" rows={2} maxLength={2000} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dc-treatment">{d.treatment} <span className="font-normal text-muted-foreground">({t.common.optional})</span></Label>
            <Textarea id="dc-treatment" rows={3} maxLength={4000} value={treatment} onChange={(e) => setTreatment(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dc-advice">{d.advice} <span className="font-normal text-muted-foreground">({t.common.optional})</span></Label>
            <Textarea id="dc-advice" rows={3} maxLength={4000} value={advice} onChange={(e) => setAdvice(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dc-follow">{d.followUp} <span className="font-normal text-muted-foreground">({t.common.optional})</span></Label>
            <Input id="dc-follow" type="date" min={todayKey()} value={followUp} onChange={(e) => setFollowUp(e.target.value)} className="w-48" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t.common.cancel}</Button>
          <Button onClick={() => void submit()} disabled={saving || diagnosis.trim().length < 3}>
            {saving && <Loader2 className="size-4 animate-spin" />} {d.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DischargeDialog
