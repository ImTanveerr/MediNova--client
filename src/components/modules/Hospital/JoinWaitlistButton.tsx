"use client"

import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { joinWaitlistAction } from "@/services/hospital.services"
import { useQueryClient } from "@tanstack/react-query"
import { ListPlus, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

/** Shown on a full session: the patient waits for a serial and is booked automatically if one frees up. */
const JoinWaitlistButton = ({ doctorId, date, startTime }: { doctorId: string; date: string; startTime: string }) => {
  const w = useT().hospital.waitlist
  const queryClient = useQueryClient()
  const [state, setState] = useState<"idle" | "saving" | "joined">("idle")

  const join = async () => {
    setState("saving")
    const result = await joinWaitlistAction({ doctorId, date, startTime })
    if (!result.success) {
      setState("idle")
      return void toast.error(result.message)
    }
    setState("joined")
    toast.success(fmt(w.joined, { n: result.data.position ?? 1 }))
    void queryClient.invalidateQueries({ queryKey: ["my-waitlist"] })
  }

  return (
    <Button type="button" size="sm" variant="outline" className="mt-2 w-full" onClick={() => void join()} disabled={state !== "idle"} title={w.fullHint}>
      {state === "saving" ? <Loader2 className="size-4 animate-spin" /> : <ListPlus className="size-4" />}
      {state === "saving" ? w.joining : w.join}
    </Button>
  )
}

export default JoinWaitlistButton
