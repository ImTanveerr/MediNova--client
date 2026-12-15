import { getDefaultDashboardRoute, type UserRole } from "@/lib/auth/authUtils"
import { jwtUtils } from "@/lib/auth/jwtUtils"
import { cookies } from "next/headers"
import PublicNavbarContent from "./PublicNavbarContent"

/** Reads the session locally from the access-token cookie — no backend round trip. */
const PublicNavbar = async () => {
  const accessToken = (await cookies()).get("accessToken")?.value

  let dashboardHref: string | null = null
  if (accessToken) {
    const verified = jwtUtils.verifyAccessToken(accessToken)
    const role = verified.success ? (verified.data.role as UserRole | undefined) : undefined
    if (role) dashboardHref = getDefaultDashboardRoute(role)
  }

  return <PublicNavbarContent dashboardHref={dashboardHref} />
}

export default PublicNavbar
