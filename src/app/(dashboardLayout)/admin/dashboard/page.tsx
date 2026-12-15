import AdminDashboardContent from "@/components/modules/Dashboard/AdminDashboardContent"
import DashboardPage from "@/components/modules/Dashboard/DashboardPage"
import StaffDashboardContent from "@/components/modules/Dashboard/StaffDashboardContent"
import { isStaffRole } from "@/lib/auth/authUtils"
import { getCurrentUser } from "@/lib/auth/currentUser"

// Uses request cookies for the authenticated API call; never prerender.
export const dynamic = "force-dynamic"

/** Admins see the hospital overview; receptionists, nurses, lab and pharmacy staff see their own work. */
const AdminDashboardPage = async () => {
  const user = await getCurrentUser()
  return isStaffRole(user?.role)
    ? <DashboardPage role="staff" Content={StaffDashboardContent} />
    : <DashboardPage role="admin" Content={AdminDashboardContent} />
}

export default AdminDashboardPage
