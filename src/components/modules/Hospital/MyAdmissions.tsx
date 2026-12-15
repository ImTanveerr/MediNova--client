"use client"

import { Badge } from "@/components/ui/badge"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { formatDate, formatDateTime } from "@/lib/format"
import { getMyAdmissions } from "@/services/hospital.services"
import { useQuery } from "@tanstack/react-query"
import { BedDouble, CalendarClock } from "lucide-react"
import { Empty, Loading, PageHeader, stayDays } from "./shared"
import SummaryButton from "./SummaryButton"

/** Patients: their hospital stays and discharge summaries. */
const MyAdmissions = () => {
  const t = useT().hospital
  const m = t.myAdmissions
  const { data, isLoading, isError } = useQuery({ queryKey: ["my-admissions"], queryFn: getMyAdmissions })
  const rows = data?.data ?? []

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={m.title} lead={m.lead} />
      {isLoading ? (
        <Loading label={t.common.loading} />
      ) : isError ? (
        <Empty>{t.common.loadFailed}</Empty>
      ) : rows.length === 0 ? (
        <Empty>{m.empty}</Empty>
      ) : (
        <ul className="space-y-4">
          {rows.map((stay) => (
            <li key={stay.id} className="space-y-3 rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  {stay.status === "ADMITTED" && <Badge>{m.current}</Badge>}
                  <p className="flex items-center gap-2 font-semibold"><BedDouble className="size-4 text-primary" aria-hidden /> {fmt(m.inWard, { ward: stay.bed.ward.name, bed: stay.bed.label })}</p>
                  <p className="text-sm text-muted-foreground">{fmt(m.under, { name: stay.doctor.name })}</p>
                </div>
                <Badge variant="secondary">{fmt(t.admissions.stay, { n: stayDays(stay.admittedAt, stay.dischargedAt) })}</Badge>
              </div>
              <p className="text-sm">
                {formatDateTime(stay.admittedAt)}
                {stay.dischargedAt && <> → {formatDateTime(stay.dischargedAt)}</>}
              </p>
              {stay.diagnosis && <p className="rounded-xl bg-muted/40 p-3 text-sm">{stay.diagnosis}</p>}
              <div className="flex flex-wrap items-center gap-3">
                {stay.status === "DISCHARGED" && <SummaryButton admissionId={stay.id} label={m.downloadSummary} />}
                {stay.followUpDate && (
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <CalendarClock className="size-4" aria-hidden /> {fmt(m.followUp, { date: formatDate(stay.followUpDate) })}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default MyAdmissions
