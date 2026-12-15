export interface IAuditEntry {
  id: string
  action: string
  entityType: string
  entityId: string | null
  details: Record<string, unknown> | null
  actorId: string | null
  actorRole: "SUPER_ADMIN" | "ADMIN" | "DOCTOR" | "PATIENT" | "RECEPTIONIST" | "NURSE" | "LAB_TECHNICIAN" | "PHARMACIST" | null
  actor: { id: string; name: string; email: string } | null
  ip: string | null
  requestId: string | null
  createdAt: string
}

export interface IAuditQuery {
  page?: number
  action?: string
  from?: string
  to?: string
}
