"use client"

import { useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { CheckCircle2, Clock3, FileText, TestTube2 } from "lucide-react"

export type LabTestStatusValue = "ORDERED" | "SAMPLE_COLLECTED" | "REPORT_READY"

const STATUS = {
  ORDERED: { icon: Clock3, tone: "bg-muted text-muted-foreground" },
  SAMPLE_COLLECTED: { icon: TestTube2, tone: "bg-accent text-accent-foreground" },
  REPORT_READY: { icon: CheckCircle2, tone: "bg-success-soft text-success" },
} as const

/** Where a prescribed test is: ordered → sample collected → report ready. */
export const LabTestStatusBadge = ({ status, className }: { status?: LabTestStatusValue | null; className?: string }) => {
  const labels = useT().lab.status
  const key = status ?? "ORDERED"
  const { icon: Icon, tone } = STATUS[key]
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", tone, className)}>
      <Icon className="size-3" />
      {labels[key]}
    </span>
  )
}

/** Opens a test's lab report in a new tab (the server checks who may see it). */
export const LabReportLink = ({ testId, className }: { testId: string; className?: string }) => (
  <a
    href={`/api/test-reports/${encodeURIComponent(testId)}`}
    target="_blank"
    rel="noopener noreferrer"
    className={cn("inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline", className)}
  >
    <FileText className="size-3.5" />
    {useT().lab.viewReport}
  </a>
)
