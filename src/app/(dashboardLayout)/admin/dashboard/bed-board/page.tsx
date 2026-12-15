import BedBoard from "@/components/modules/Hospital/BedBoard"
import { getCurrentUser } from "@/lib/auth/currentUser"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Bed Board" }

/** Nurses, the front desk and admins. Only admins see the ward set-up. */
const Page = async () => {
  const user = await getCurrentUser()
  return <BedBoard isAdmin={user?.role === "ADMIN" || user?.role === "SUPER_ADMIN"} />
}

export default Page
