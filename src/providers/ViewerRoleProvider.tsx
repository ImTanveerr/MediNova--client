"use client"

import { type UserRole } from "@/lib/auth/authUtils"
import { createContext, useContext } from "react"

const ViewerRoleContext = createContext<UserRole | null>(null)

/** The signed-in user's role, for hiding buttons a role can't use (the API still enforces it). */
export const ViewerRoleProvider = ({ role, children }: { role: UserRole | null; children: React.ReactNode }) => (
  <ViewerRoleContext.Provider value={role}>{children}</ViewerRoleContext.Provider>
)

export const useViewerRole = () => useContext(ViewerRoleContext)

/** Admins and super admins (not hospital staff, doctors or patients). */
export const useIsAdmin = () => {
  const role = useViewerRole()
  return role === "ADMIN" || role === "SUPER_ADMIN"
}
