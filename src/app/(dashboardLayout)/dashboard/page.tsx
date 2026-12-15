import DashboardPage from "@/components/modules/Dashboard/DashboardPage"
import { PatientDashboardContent } from "@/components/modules/Dashboard/RoleDashboardContent"

export const dynamic = "force-dynamic"

const PatientDashboardPage = () => <DashboardPage role="patient" Content={PatientDashboardContent} />

export default PatientDashboardPage
