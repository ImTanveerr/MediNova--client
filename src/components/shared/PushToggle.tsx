"use client"

import { Switch } from "@/components/ui/switch"
import { getPushState, turnOffPush, turnOnPush } from "@/lib/browserPush"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { BellRing } from "lucide-react"
import { toast } from "sonner"
import { useT } from "@/i18n/I18nProvider"

/** "Alerts on this device" switch for browser push notifications. */
const PushToggle = () => {
  const queryClient = useQueryClient()
  const p = useT().shell.push
  const { data: state } = useQuery({ queryKey: ["push-state"], queryFn: getPushState, staleTime: Infinity })

  const toggle = useMutation({
    mutationFn: (on: boolean) => (on ? turnOnPush() : turnOffPush()),
    onSuccess: (_result, on) => toast.success(on ? p.turnedOn : p.turnedOff),
    onError: (error) => toast.error((error as Error).message || "Something went wrong"),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["push-state"] }),
  })

  const canToggle = state === "on" || state === "off"

  return (
    <div className="flex items-start gap-3 border-t px-4 py-3">
      <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <label htmlFor="push-toggle" className="text-sm font-medium">
          {p.title}
        </label>
        <p className="text-xs text-muted-foreground">{state ? p[state] : p.checking}</p>
      </div>
      <Switch
        id="push-toggle"
        checked={state === "on"}
        disabled={!canToggle || toggle.isPending}
        onCheckedChange={(on) => toggle.mutate(on)}
      />
    </div>
  )
}

export default PushToggle
