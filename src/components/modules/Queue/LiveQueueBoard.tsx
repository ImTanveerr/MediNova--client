"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { useLiveQueue, type LiveQueueConnection } from "@/hooks/useLiveQueue"
import { useNow } from "@/hooks/useNow"
import { BRAND } from "@/lib/brand"
import { formatClinicTime } from "@/lib/clinicTime"
import { cn } from "@/lib/utils"
import { type IQueueSnapshot } from "@/types/queue.types"

const pad = (serial: number) => `#${String(serial).padStart(2, "0")}`

const ConnectionDot = ({ connection }: { connection: LiveQueueConnection }) => {
  const tx = useT().doc.queueBoard
  return (
  <span className="inline-flex items-center gap-2 text-sm text-slate-400" role="status">
    <span className="relative flex size-2.5">
      {connection === "live" && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />}
      <span className={cn("relative inline-flex size-2.5 rounded-full", connection === "live" ? "bg-emerald-400" : "bg-amber-400")} />
    </span>
    {connection === "live" ? tx.live : connection === "connecting" ? tx.connecting : tx.reconnecting}
  </span>
  )
}

/**
 * Full-screen waiting-room display for one doctor: who's being seen and who's next.
 * Designed for a TV or tablet in the chamber; shows serial numbers only.
 */
const LiveQueueBoard = ({ doctorId, initial }: { doctorId: string; initial: IQueueSnapshot }) => {
  const tx = useT().doc.queueBoard
  const { snapshot, connection } = useLiveQueue(doctorId, initial)
  const now = useNow()
  const data = snapshot ?? initial
  const session = data.current
  const upNext = session?.waiting.slice(0, 6) ?? []
  const serving = session?.nowServing ?? null
  const missed = session?.missed ?? []
  const delay = session?.waiting.length ? session.delayMinutes ?? 0 : 0

  return (
    <main id="main-content" className="flex min-h-dvh flex-col bg-slate-950 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-10">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">{BRAND.name} · Live queue</p>
          <h1 className="mt-1 truncate text-2xl font-bold sm:text-3xl">{/^dr\.?\s/i.test(data.doctor.name) ? data.doctor.name : `Dr. ${data.doctor.name}`}</h1>
          <p className="truncate text-sm text-slate-400">
            {[data.doctor.designation, data.doctor.workplace].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-6">
          <ConnectionDot connection={connection} />
          <p className="font-mono text-3xl font-semibold tabular-nums text-slate-200" aria-label={tx.currentTime}>
            {now ? formatClinicTime(new Date(now)) : "--:--"}
          </p>
        </div>
      </header>

      {session ? (
        <div className="grid flex-1 gap-6 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr]">
          <section
            className="flex flex-col items-center justify-center rounded-[2rem] bg-gradient-to-br from-teal-500 to-cyan-700 p-8 text-center shadow-2xl shadow-teal-900/40"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="text-lg font-semibold uppercase tracking-[0.25em] text-teal-50/90 sm:text-xl">
              {serving ? tx.nowServing : upNext.length ? tx.upNext : tx.session}
            </p>
            <p className="mt-2 font-mono text-[7rem] font-bold leading-none tracking-tight sm:text-[10rem] xl:text-[13rem]">
              {serving ? pad(serving) : upNext.length ? pad(upNext[0]) : "—"}
            </p>
            <p className="mt-4 text-lg text-teal-50/90 sm:text-xl">
              {serving
                ? tx.pleaseGo
                : upNext.length
                  ? session.completedCount
                    ? tx.pleaseReadyDoctorWill
                    : fmt(tx.sessionStarts, { time: formatClinicTime(session.start) })
                  : session.completedCount
                    ? tx.everyoneSessionHasBeen
                    : tx.noOneWaiting}
            </p>
            {delay > 0 && (
              <p className="mt-6 rounded-full bg-slate-950/25 px-5 py-2 text-base font-medium text-white sm:text-lg">
                {fmt(tx.runningLate, { n: delay })}
              </p>
            )}
          </section>

          <section className="flex flex-col gap-6">
            <div className="rounded-[2rem] bg-white/5 p-6 ring-1 ring-white/10">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">{tx.nextLine}</h2>
              {(serving ? upNext : upNext.slice(1)).length ? (
                <ol className="mt-4 grid grid-cols-3 gap-3">
                  {(serving ? upNext : upNext.slice(1)).map((serial, index) => (
                    <li
                      key={serial}
                      className={cn(
                        "rounded-2xl py-4 text-center font-mono text-3xl font-bold tabular-nums sm:text-4xl",
                        index === 0 ? "bg-white text-slate-950" : "bg-white/10 text-white",
                      )}
                    >
                      {pad(serial)}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-lg text-slate-400">{tx.nobodyElseWaiting}</p>
              )}
            </div>

            {missed.length > 0 && (
              <div className="rounded-[2rem] bg-orange-500/10 p-6 ring-1 ring-orange-400/30">
                <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">{tx.missedTheirTurn}</h2>
                <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-orange-100">{missed.map(pad).join("  ")}</p>
                <p className="mt-2 text-sm text-orange-100/90">{tx.ifPleaseTellReception}</p>
              </div>
            )}

            <dl className="grid grid-cols-3 gap-3">
              {[
                { label: tx.waiting, value: session.waiting.length },
                { label: tx.seen, value: session.completedCount },
                { label: tx.booked, value: session.total },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/5 p-4 text-center ring-1 ring-white/10">
                  <dt className="text-xs uppercase tracking-widest text-slate-400">{stat.label}</dt>
                  <dd className="mt-1 text-3xl font-bold tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <p className="rounded-2xl bg-white/5 px-5 py-4 text-slate-300 ring-1 ring-white/10">
              Session {formatClinicTime(session.start)} – {formatClinicTime(session.end)}
              {data.sessions.length > 1 && <span className="text-slate-400"> · {data.sessions.length} sessions today</span>}
            </p>
          </section>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
          <p className="text-3xl font-bold">{tx.noPatientsBookedToday}</p>
          <p className="max-w-md text-lg text-slate-400">{tx.updatesItself}</p>
        </div>
      )}

      <footer className="border-t border-white/10 px-6 py-4 text-center text-sm text-slate-400 sm:px-10">
        {fmt(tx.footer, { brand: BRAND.name })}
      </footer>
    </main>
  )
}

export default LiveQueueBoard
