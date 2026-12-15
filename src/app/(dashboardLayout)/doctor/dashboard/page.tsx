import DashboardPage from "@/components/modules/Dashboard/DashboardPage"
import { DoctorDashboardContent } from "@/components/modules/Dashboard/RoleDashboardContent"

export const dynamic = "force-dynamic"

const DoctorDashboardPage = () => <DashboardPage role="doctor" Content={DoctorDashboardContent} />

export default DoctorDashboardPage
