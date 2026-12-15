import AuditLog from "@/components/modules/Admin/AuditLog/AuditLog"
import { getCurrentUser } from "@/lib/auth/currentUser"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = { title: "Audit Log" }

/** Super admin only; other admins get a 404 (the API refuses them too). */
const Page = async () => {
  const user = await getCurrentUser()
  if (user?.role !== "SUPER_ADMIN") notFound()
  return <AuditLog />
}

export default Page
