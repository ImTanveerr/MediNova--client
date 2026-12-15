export type AppointmentStatus =
  | "SCHEDULED"
  | "INPROGRESS"
  | "COMPLETED"
  | "CANCELED"
  | string

export type PaymentStatus = "PAID" | "UNPAID" | "REFUNDED" | string

export interface IAppointmentDoctor {
  id?: string
  name?: string
  email?: string
  profilePhoto?: string
  designation?: string
  currentWorkingPlace?: string
  appointmentFee?: number
}

export interface IAppointmentPatient {
  id?: string
  name?: string
  email?: string
  contactNumber?: string | null
  profilePhoto?: string | null
}

export interface IAppointmentPayment {
  id?: string
  amount?: number
  transactionId?: string
  status?: PaymentStatus
  invoiceUrl?: string | null
}

export interface IAppointment {
  id: string
  doctorId?: string
  patientId?: string
  videoCallingId?: string
  status?: AppointmentStatus
  paymentStatus?: PaymentStatus
  createdAt?: string | Date
  updatedAt?: string | Date
  /** Doctor's session this visit belongs to, e.g. Sat 18:00–20:00 (ISO instants). */
  sessionStart?: string
  sessionEnd?: string
  /** When this patient is expected: session start + (serial − 1) × minutes per patient. */
  expectedTime?: string
  /** Serial within the session (1, 2, 3 …); null once cancelled. tokenCode keeps the original. */
  tokenNumber?: number | null
  tokenCode?: string | null
  /** Visit day as a UTC-midnight date, e.g. "2026-12-08T00:00:00.000Z". */
  tokenDate?: string | null
  /** Real visit times, set when the doctor starts and completes the visit. */
  startedAt?: string | null
  completedAt?: string | null
  /** The doctor called this serial and the patient wasn't there (visit stays SCHEDULED). */
  noShowAt?: string | null
  /** How many times the patient moved this visit to another session. */
  rescheduleCount?: number
  /** The doctor is on leave that day: the patient is asked to move the visit (free, no limit). */
  doctorOnLeave?: boolean
  /** Set when the visit is for a family member of the account holder. */
  familyMemberId?: string | null
  familyMember?: { id: string; name: string; relation: FamilyRelation } | null
  doctor?: IAppointmentDoctor | null
  patient?: IAppointmentPatient | null
  payment?: IAppointmentPayment | null
}

export interface IBookAppointmentPayload {
  doctorId: string
  /** Session date, clinic-local "YYYY-MM-DD". */
  date: string
  /** Session start "HH:mm", as listed in the doctor's upcoming sessions. */
  startTime: string
  /** Book for someone on the family list instead of the account holder. */
  familyMemberId?: string | null
}

export type FamilyRelation = "CHILD" | "PARENT" | "SPOUSE" | "SIBLING" | "OTHER"
export type Gender = "MALE" | "FEMALE" | "OTHER"

export interface IFamilyMember {
  id: string
  name: string
  relation: FamilyRelation
  /** UTC-midnight date of birth, or null. */
  dateOfBirth: string | null
  gender: Gender | null
  createdAt: string
  visitCount?: number
}

export interface IFamilyMemberPayload {
  name: string
  relation: FamilyRelation
  dateOfBirth?: string | null
  gender?: Gender | null
}

/** Visits can be moved this many times, up to this many minutes before the expected time (same rules as the API). */
export const MAX_RESCHEDULES = 2
export const RESCHEDULE_CUTOFF_MINUTES = 60

export interface IBookAppointmentResult {
  appointment: IAppointment
  payment?: IAppointmentPayment
  paymentUrl?: string | null
}

export interface IInitiatePaymentResult {
  paymentUrl: string
}