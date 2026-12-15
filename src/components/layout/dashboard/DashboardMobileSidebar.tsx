"use client"

import { SheetTitle } from "@/components/ui/sheet"
import { useT } from "@/i18n/I18nProvider"
import { type NavSection } from "@/types/dashboard.types"
import { type UserInfo } from "@/types/user.types"
import SidebarNav from "./SidebarNav"

interface DashboardMobileSidebarProps {
  userInfo: UserInfo
  navItems: NavSection[]
  dashboardHome: string
  onNavigate?: () => void
}

const DashboardMobileSidebar = (props: DashboardMobileSidebarProps) => {
  const t = useT().site.sidebar
  return (
    <>
      <SheetTitle className="sr-only">{t.menu}</SheetTitle>
      <SidebarNav {...props} />
    </>
  )
}

export default DashboardMobileSidebar
