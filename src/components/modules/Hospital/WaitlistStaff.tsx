"use client"

import { useT } from "@/i18n/I18nProvider"
import { formatDateTime } from "@/lib/format"
import { getWaitlist } from "@/services/hospital.services"
import { type IWaitlistStaffEntry } from "@/types/hospital.types"
import { useQuery } from "@tanstack/react-query"
import { Empty, Loading, PageHeader } from "./shared"

/** Front desk: who is waiting for which full session, in booking order. */
const WaitlistStaff = () => {
  const t = useT().hospital
  const w = t.waitlist
  const { data, isLoading, isError } = useQuery({ queryKey: ["waitlist-staff"], queryFn: getWaitlist, refetchInterval: 60_000 })
  const rows = data?.data ?? []

  // Group by session, keeping the order they'll be booked in.
  const groups = new Map<string, IWaitlistStaffEntry[]>()
  for (const row of rows) {
    const key = `${row.doctor.id}|${row.sessionStart}`
    groups.set(key, [...(groups.get(key) ?? []), row])
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title={w.staffTitle} lead={w.staffLead} />
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : rows.length === 0 ? (
        <Empty>{w.staffEmpty}</Empty>
      ) : (
        [...groups.values()].map((entries) => (
          <section key={`${entries[0].doctor.id}-${entries[0].sessionStart}`} className="space-y-2 rounded-2xl border bg-card p-4">
            <h2 className="font-semibold">
              {entries[0].doctor.name} <span className="font-normal text-muted-foreground">· {formatDateTime(entries[0].sessionStart)}</span>
            </h2>
            <ol className="divide-y">
              {entries.map((e, i) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary" aria-label={w.order}>{i + 1}</span>
                    {e.familyMember ? `${e.familyMember.name} (${e.patient.name})` : e.patient.name}
                    {e.patient.contactNumber && <span className="ml-2 text-muted-foreground">{e.patient.contactNumber}</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">{w.joinedAt}: {formatDateTime(e.createdAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  )
}

export default WaitlistStaff
