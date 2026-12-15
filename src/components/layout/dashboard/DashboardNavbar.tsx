import { getDefaultDashboardRoute } from "@/lib/auth/authUtils"
import { getNavItemsByRole } from "@/lib/navItems"
import { getCurrentUser } from "@/lib/auth/currentUser"
import { NavSection } from "@/types/dashboard.types"
import DashboardNavbarContent from "./DashboardNavbarContent"

const DashboardNavbar = async () => {
   const userInfo = await getCurrentUser()
  // Backend unreachable or session invalid: render nothing rather than crash.
  if (!userInfo) {
    return null
  }
    const navItems : NavSection[] = getNavItemsByRole(userInfo.role)
  
    const dashboardHome = getDefaultDashboardRoute(userInfo.role)
  return (
    <DashboardNavbarContent userInfo={userInfo} navItems={navItems} dashboardHome={dashboardHome}/>
  )
}

export default DashboardNavbar