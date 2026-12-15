"use server"

import { httpClient } from "@/lib/http/httpClient"
import { toQueryString } from "@/lib/http/queryString"
import { type IAuditEntry, type IAuditQuery } from "@/types/audit.types"

/** Super admin only: the audit log, newest first, 20 per page. */
export const getAuditLog = async (query: IAuditQuery) => {
  const params: Record<string, string | undefined> = {
    page: String(query.page ?? 1),
    limit: "20",
    action: query.action || undefined,
    // Whole days in the admin's time zone are sent as the day's start and end.
    from: query.from ? new Date(`${query.from}T00:00:00`).toISOString() : undefined,
    to: query.to ? new Date(`${query.to}T23:59:59.999`).toISOString() : undefined,
  }
  return httpClient.get<IAuditEntry[]>(`/audit-logs?${toQueryString(params)}`)
}
