import LeaveManager from "@/components/modules/Hospital/LeaveManager"
import { getCurrentUser } from "@/lib/auth/currentUser"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Doctor Leave" }

/** Admins add and remove leave; the front desk sees it and the visits it affects. */
const Page = async () => {
  const user = await getCurrentUser()
  return <LeaveManager mode={user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" ? "admin" : "desk"} />
}

export default Page
