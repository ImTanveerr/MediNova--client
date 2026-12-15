"use client"

import { Button } from "@/components/ui/button"
import { useT } from "@/i18n/I18nProvider"
import { getDischargeSummaryAction } from "@/services/hospital.services"
import { FileText, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

/** Opens the discharge summary PDF through a short-lived link. */
const SummaryButton = ({ admissionId, label }: { admissionId: string; label?: string }) => {
  const t = useT().hospital.admissions
  const [opening, setOpening] = useState(false)
  const open = async () => {
    // Open the tab first (inside the click), so browsers don't block it as a pop-up.
    const tab = window.open("about:blank", "_blank")
    setOpening(true)
    const result = await getDischargeSummaryAction(admissionId)
    setOpening(false)
    if (!result.success) {
      tab?.close()
      return void toast.error(result.message)
    }
    if (tab) {
      tab.opener = null
      tab.location.href = result.data.url
    } else {
      window.location.href = result.data.url
    }
  }
  return (
    <Button size="sm" variant="outline" onClick={() => void open()} disabled={opening}>
      {opening ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} {opening ? t.openingSummary : (label ?? t.summary)}
    </Button>
  )
}

export default SummaryButton
