"use client" // Error boundaries must be client components.

import ErrorPanel from "@/components/shared/ErrorPanel"
import { getDefaultDashboardRoute } from "@/lib/auth/authUtils"
import { useViewerRole } from "@/providers/ViewerRoleProvider"

// Profile and password pages are shared by every role: link back to the viewer's own dashboard.
const AccountPageError = ({ error, retry }: { error: unknown; retry: () => void }) => {
  const role = useViewerRole()
  return <ErrorPanel error={error} retry={retry} homeHref={role ? getDefaultDashboardRoute(role) : undefined} />
}

export default AccountPageError
