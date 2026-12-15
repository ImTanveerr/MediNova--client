"use client"

import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate } from "@/lib/format"
import { getMyFollowUps } from "@/services/hospital.services"
import { useQuery } from "@tanstack/react-query"
import { CalendarHeart } from "lucide-react"
import Link from "next/link"

/** Patients: follow-up visits their doctor asked for that they haven't booked yet. Hidden when none. */
const FollowUpsCard = () => {
  const f = useT().hospital.followUps
  const { data } = useQuery({ queryKey: ["my-follow-ups"], queryFn: getMyFollowUps })
  const rows = data?.data ?? []
  if (!rows.length) return null

  return (
    <section aria-labelledby="follow-ups" className="space-y-3 rounded-3xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
      <div>
        <h2 id="follow-ups" className="flex items-center gap-2 font-semibold"><CalendarHeart className="size-5 text-primary" aria-hidden /> {f.title}</h2>
        <p className="text-sm text-muted-foreground">{f.lead}</p>
      </div>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.prescriptionId} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-card p-3">
            <div className="min-w-0">
              <p className="font-medium">{r.doctor.name}</p>
              <p className="text-sm text-muted-foreground">
                {fmt(f.due, { date: formatDate(r.followUpDate) })}
                {r.forName && ` · ${fmt(f.forName, { name: r.forName })}`}
              </p>
            </div>
            <Button asChild size="sm"><Link href={r.bookingLink}>{f.book}</Link></Button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FollowUpsCard
