"use client"

import { useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { type PlanRequestStatus } from "@/types/healthPlan.types"
import { type MedicineOrderStatus } from "@/types/medicine.types"

const STYLES = {
  blue: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  gray: "bg-muted text-muted-foreground",
} as const

const PLAN: Record<PlanRequestStatus, { tone: keyof typeof STYLES }> = {
  NEW: { tone: "blue" },
  CONTACTED: { tone: "amber" },
  SCHEDULED: { tone: "violet" },
  COMPLETED: { tone: "green" },
  CANCELLED: { tone: "gray" },
}

const ORDER: Record<MedicineOrderStatus, { tone: keyof typeof STYLES }> = {
  PENDING: { tone: "blue" },
  CONFIRMED: { tone: "amber" },
  OUT_FOR_DELIVERY: { tone: "violet" },
  DELIVERED: { tone: "green" },
  CANCELLED: { tone: "gray" },
}

/** Status names in the current language. */
export const usePlanStatusLabel = () => {
  const labels = useT().svc.planStatus
  return (status: PlanRequestStatus) => labels[status]
}
export const useOrderStatusLabel = () => {
  const labels = useT().svc.orderStatus
  return (status: MedicineOrderStatus) => labels[status]
}

const Pill = ({ label, tone }: { label: string; tone: keyof typeof STYLES }) => (
  <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", STYLES[tone])}>{label}</span>
)

export const PlanRequestBadge = ({ status }: { status: PlanRequestStatus }) => <Pill label={useT().svc.planStatus[status]} tone={PLAN[status].tone} />
export const MedicineOrderBadge = ({ status }: { status: MedicineOrderStatus }) => <Pill label={useT().svc.orderStatus[status]} tone={ORDER[status].tone} />
