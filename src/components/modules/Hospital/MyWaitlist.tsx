"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDateTime } from "@/lib/format"
import { getMyWaitlist, leaveWaitlistAction } from "@/services/hospital.services"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { toast } from "sonner"
import { Empty, Loading, PageHeader } from "./shared"

/** Patients: full sessions they're waiting for, and their place in line. */
const MyWaitlist = () => {
  const t = useT().hospital
  const w = t.waitlist
  const queryClient = useQueryClient()
  const { data, isLoading, isError } = useQuery({ queryKey: ["my-waitlist"], queryFn: getMyWaitlist })
  const rows = data?.data ?? []

  const leave = async (id: string) => {
    const result = await leaveWaitlistAction(id)
    if (!result.success) return void toast.error(result.message)
    toast.success(w.left)
    void queryClient.invalidateQueries({ queryKey: ["my-waitlist"] })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={w.myTitle} lead={w.myLead} />
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : rows.length === 0 ? (
        <Empty>{w.empty}</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div className="min-w-0 space-y-1">
                <p className="font-semibold">{e.doctor.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(e.sessionStart)}
                  {e.familyMember && ` · ${fmt(w.forName, { name: e.familyMember.name })}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={e.status === "WAITING" ? "default" : "secondary"}>
                  {e.status === "WAITING" && e.position ? fmt(w.position, { n: e.position }) : w.status[e.status]}
                </Badge>
                {e.status === "WAITING" && <Button size="sm" variant="outline" onClick={() => void leave(e.id)}>{w.leave}</Button>}
                {e.status === "BOOKED" && <Button asChild size="sm" variant="outline"><Link href="/dashboard/my-appointments">{w.viewVisit}</Link></Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default MyWaitlist
