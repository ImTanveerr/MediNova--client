export type DiagnosticPaymentStatus = "PAID" | "UNPAID" | "REFUNDED"

/** Lab progress of one prescribed test. */
export type DiagnosticTestStatus = "ORDERED" | "SAMPLE_COLLECTED" | "REPORT_READY"

/** What the public price list shows (no sign-in). */
export type IPublicDiagnosticTest = Pick<IDiagnosticTest, "id" | "name" | "category" | "description" | "preparation" | "price">

/** A test in the clinic's catalog (managed by admins). */
export interface IDiagnosticTest {
  id: string
  name: string
  category: string | null
  description: string | null
  preparation: string | null
  price: number
  isActive: boolean
  /** What the lab measures for this test, with normal ranges (null for tests without values). */
  parameters?: IResultParameter[] | null
  createdAt: string
  updatedAt: string
  /** Admins only: how many prescriptions include the test. */
  _count?: { prescriptionTests: number }
}

export interface IDiagnosticTestPayload {
  name: string
  category?: string | null
  description?: string | null
  preparation?: string | null
  price: number
  isActive?: boolean
  parameters?: IResultParameter[] | null
}

/** One value the lab measures, with its normal range (either end may be missing). */
export interface IResultParameter {
  name: string
  unit?: string | null
  low?: number | null
  high?: number | null
}

export type ResultFlag = "LOW" | "NORMAL" | "HIGH"

/** A value the lab entered for an ordered test. */
export interface ILabResult extends IResultParameter {
  /** As written by the lab: usually a number ("13.4"), sometimes text ("Negative"). */
  value: string
  note?: string | null
  /** LOW / NORMAL / HIGH when the value is a number with a range. */
  flag?: ResultFlag | null
}

export interface IOrderedTest {
  id: string
  name: string
  notes: string | null
  /** Null on older free-text tests (paid at the lab). */
  price: number | null
  category: string | null
  description: string | null
  status: DiagnosticTestStatus
  sampleCollectedAt: string | null
  reportReadyAt: string | null
  /** Open it at /api/test-reports/[id]. */
  hasReport: boolean
  reportName: string | null
  /** Values entered by the lab (in-app results), or null. */
  results?: ILabResult[] | null
  resultsEnteredAt?: string | null
  /** What the lab measures for this test (from the catalog), to pre-fill result entry. */
  parameters?: IResultParameter[] | null
}

/** All tests from one prescription, with what they cost and whether they're paid. */
export interface IDiagnosticOrder {
  prescriptionId: string
  prescribedAt: string
  doctor: { name: string; designation: string | null; profilePhoto: string | null }
  appointment: { expectedTime: string | null; tokenCode: string | null } | null
  tests: IOrderedTest[]
  total: number
  unpricedCount: number
  payment: {
    id: string
    amount: number
    status: DiagnosticPaymentStatus
    method: "CARD" | "CASH" | null
    paidAt: string | null
    transactionId: string
    updatedAt: string
    createdAt: string
    refundedAt: string | null
    refundReason: string | null
  } | null
  status: DiagnosticPaymentStatus | null
  /** Admin list only. */
  patient?: { name: string; email: string; contactNumber: string | null }
}

export interface IDiagnosticOrdersResponse {
  orders: IDiagnosticOrder[]
  summary: { paid: { count: number; amount: number }; unpaid: { count: number; amount: number } }
}

export interface IVerifiedTestPayment {
  prescriptionId: string
  checkoutStatus: string
  payment: { status: DiagnosticPaymentStatus; amount: number; paidAt: string | null } | null
}
