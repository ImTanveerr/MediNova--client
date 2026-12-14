export interface IHealthPlanTest {
  id: string
  name: string
  category: string | null
  preparation: string | null
  price: number
  isActive: boolean
}

export interface IHealthPlan {
  id: string
  name: string
  summary: string
  description: string | null
  audience: string | null
  price: number
  includesConsultation: boolean
  features: string[]
  isActive: boolean
  sortOrder: number
  tests: IHealthPlanTest[]
  /** What the included tests would cost one by one. */
  testsValue: number
  requestCount: number
}

export interface IHealthPlanPayload {
  name: string
  summary: string
  description?: string | null
  audience?: string | null
  price: number
  includesConsultation?: boolean
  features?: string[]
  testIds?: string[]
  isActive?: boolean
  sortOrder?: number
}

export type PlanRequestStatus = "NEW" | "CONTACTED" | "SCHEDULED" | "COMPLETED" | "CANCELLED"

export interface IHealthPlanRequest {
  id: string
  price: number
  phone: string
  preferredDate: string | null
  note: string | null
  status: PlanRequestStatus
  adminNote: string | null
  createdAt: string
  updatedAt: string
  plan: { id: string; name: string; includesConsultation: boolean }
  patient: { id: string; name: string; email: string; contactNumber: string | null }
}
