import AdmissionsList from "@/components/modules/Hospital/AdmissionsList"
import { getCurrentUser } from "@/lib/auth/currentUser"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Admissions" }

/** Ward staff move patients between beds; admins can also discharge (usually the doctor does). */
const Page = async () => {
  const user = await getCurrentUser()
  return <AdmissionsList mode="staff" canDischarge={user?.role === "ADMIN" || user?.role === "SUPER_ADMIN"} />
}

export default Page
