"use client"

import { findSession, useLiveQueue } from "@/hooks/useLiveQueue"
import { formatClinicTime } from "@/lib/clinicTime"
import { cn } from "@/lib/utils"
import { Radio } from "lucide-react"
import Link from "next/link"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

/**
 * Live "where am I in the queue" strip for a patient's appointment today.
 * Render it only for today's scheduled or in-progress visits.
 */
const MyQueuePosition = ({
  doctorId,
  serial,
  sessionStart,
  expectedTime,
}: {
  doctorId: string
  serial: number
  sessionStart: string
  /** The booked expected time; with the session's delay it gives a realistic estimate. */
  expectedTime?: string
}) => {
  const { snapshot, connection } = useLiveQueue(doctorId)
  const q = useT().patient.queue
  const session = findSession(snapshot, sessionStart)
  if (!session) return null

  const isMyTurn = session.nowServing === serial
  const ahead = session.waiting.filter((s) => s < serial).length
  const isWaiting = session.waiting.includes(serial)
  const isMissed = (session.missed ?? []).includes(serial)
  if (!isMyTurn && !isWaiting && !isMissed) return null

  const delay = session.delayMinutes ?? 0
  const estimate =
    isWaiting && delay > 0 && expectedTime
      ? fmt(q.late, { n: delay, time: formatClinicTime(new Date(new Date(expectedTime).getTime() + delay * 60_000)) })
      : ""

  const message = isMissed
    ? q.missed
    : isMyTurn
      ? q.yourTurn
      : ahead === 0
        ? q.next
        : ahead === 1
          ? q.aheadOne
          : fmt(q.ahead, { n: ahead })

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-2.5 text-sm",
        isMissed
          ? "border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-100"
          : isMyTurn || ahead === 0
          ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100"
          : "border-primary/30 bg-primary/5",
      )}
      role="status"
      aria-live="polite"
    >
      <Radio className={cn("size-4 shrink-0", connection === "live" ? "text-emerald-600" : "text-muted-foreground")} aria-hidden="true" />
      <span>
        {session.nowServing ? (
          <>{q.nowServing} <strong className="font-mono">#{session.nowServing}</strong> · </>
        ) : null}
        <strong>{message}</strong>
        {estimate}
      </span>
      <Link href={`/queue/${doctorId}`} className="ml-auto text-xs font-medium text-primary underline-offset-4 hover:underline" target="_blank">
        {q.liveScreen}
      </Link>
    </div>
  )
}

export default MyQueuePosition
