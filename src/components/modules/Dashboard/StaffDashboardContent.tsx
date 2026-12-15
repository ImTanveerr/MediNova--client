"use client"

import { QueryError } from "@/components/shared/QueryStatus"
import { useT } from "@/i18n/I18nProvider"
import { staffNavItems } from "@/lib/navItems"
import { getIconComponent } from "@/lib/iconMapper"
import { getMyStats } from "@/services/dashboard.services"
import { type StaffStats } from "@/types/hospital.types"
import { useQuery } from "@tanstack/react-query"
import { BedDouble, CalendarCheck2, CircleDollarSign, ClipboardList, FlaskConical, ListOrdered, type LucideIcon, Package, PackageCheck, Sparkles, TestTube2, Truck } from "lucide-react"
import Link from "next/link"
import { createElement } from "react"
import { DashboardGreeting, DashboardSkeleton, Kpi, KpiGrid } from "./widgets"

export const STAFF_STATS_KEY = ["dashboard-stats", "staff"] as const

type StatKey = keyof ReturnType<typeof useT>["hospital"]["staffHome"]["stats"]

/** Which numbers each role sees, and where each one leads. */
const CARDS: Record<StaffStats["role"], { key: StatKey; icon: LucideIcon; href?: string }[]> = {
  RECEPTIONIST: [
    { key: "visitsToday", icon: CalendarCheck2, href: "/admin/dashboard/appointments-management" },
    { key: "unpaidToday", icon: CircleDollarSign, href: "/admin/dashboard/payments-management" },
    { key: "waiting", icon: ListOrdered, href: "/admin/dashboard/waitlist" },
    { key: "bedsAvailable", icon: BedDouble, href: "/admin/dashboard/bed-board" },
  ],
  NURSE: [
    { key: "admitted", icon: ClipboardList, href: "/admin/dashboard/admissions" },
    { key: "bedsAvailable", icon: BedDouble, href: "/admin/dashboard/bed-board" },
    { key: "bedsCleaning", icon: Sparkles, href: "/admin/dashboard/bed-board" },
    { key: "admittedToday", icon: CalendarCheck2, href: "/admin/dashboard/admissions" },
  ],
  LAB_TECHNICIAN: [
    { key: "awaitingSample", icon: TestTube2, href: "/admin/dashboard/diagnostics-management" },
    { key: "inProgress", icon: FlaskConical, href: "/admin/dashboard/diagnostics-management" },
    { key: "readyToday", icon: PackageCheck, href: "/admin/dashboard/diagnostics-management" },
  ],
  PHARMACIST: [
    { key: "pending", icon: Package, href: "/admin/dashboard/medicine-orders" },
    { key: "confirmed", icon: PackageCheck, href: "/admin/dashboard/medicine-orders" },
    { key: "outForDelivery", icon: Truck, href: "/admin/dashboard/medicine-orders" },
    { key: "deliveredToday", icon: CalendarCheck2, href: "/admin/dashboard/medicine-orders" },
  ],
}

interface Props {
  greeting: string
  dateLabel: string
  name?: string
}

/** Dashboard home for receptionists, nurses, lab technicians and pharmacists. */
const StaffDashboardContent = ({ greeting, dateLabel, name }: Props) => {
  const t = useT()
  const h = t.hospital.staffHome
  const { data: response, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: STAFF_STATS_KEY,
    queryFn: () => getMyStats<StaffStats>(),
    staleTime: 30_000,
  })
  const data = response?.data

  if (isLoading) return <DashboardSkeleton />
  if (error || !data) return <QueryError onRetry={() => void refetch()} retrying={isFetching} />

  const values = data as unknown as Record<string, number>
  const shortcuts = staffNavItems[data.role].flatMap((section) => section.items)

  return (
    <div className="space-y-4 sm:space-y-6">
      <DashboardGreeting
        greeting={greeting}
        name={name}
        dateLabel={dateLabel}
        subtitle={`${t.hospital.roles[data.role]} · ${h.lead[data.role]}`}
      />

      <KpiGrid>
        {CARDS[data.role].map((card) => (
          <Kpi key={card.key} icon={card.icon} label={h.stats[card.key]} value={values[card.key] ?? 0} href={card.href} />
        ))}
      </KpiGrid>

      <section aria-labelledby="staff-shortcuts" className="space-y-3">
        <h2 id="staff-shortcuts" className="text-sm font-semibold text-muted-foreground">{h.shortcuts}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex items-center gap-3 rounded-2xl border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {createElement(getIconComponent(item.icon), { className: "size-5", "aria-hidden": true })}
                </span>
                <span className="font-medium">{(t.shell.navTitles as Record<string, string>)[item.title] ?? item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default StaffDashboardContent
