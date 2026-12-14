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

const PLAN: Record<PlanRequestStatus, { label: string; tone: keyof typeof STYLES }> = {
  NEW: { label: "Received", tone: "blue" },
  CONTACTED: { label: "Contacted", tone: "amber" },
  SCHEDULED: { label: "Scheduled", tone: "violet" },
  COMPLETED: { label: "Completed", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "gray" },
}

const ORDER: Record<MedicineOrderStatus, { label: string; tone: keyof typeof STYLES }> = {
  PENDING: { label: "Placed", tone: "blue" },
  CONFIRMED: { label: "Confirmed", tone: "amber" },
  OUT_FOR_DELIVERY: { label: "On the way", tone: "violet" },
  DELIVERED: { label: "Delivered", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "gray" },
}

export const planStatusLabel = (status: PlanRequestStatus) => PLAN[status].label
export const orderStatusLabel = (status: MedicineOrderStatus) => ORDER[status].label

const Pill = ({ label, tone }: { label: string; tone: keyof typeof STYLES }) => (
  <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", STYLES[tone])}>{label}</span>
)

export const PlanRequestBadge = ({ status }: { status: PlanRequestStatus }) => <Pill {...PLAN[status]} />
export const MedicineOrderBadge = ({ status }: { status: MedicineOrderStatus }) => <Pill {...ORDER[status]} />
