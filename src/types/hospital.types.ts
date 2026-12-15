/** Doctor leave, waitlist, follow-ups, wards/beds/admissions and staff dashboards. */

export interface IDoctorLeave {
  id: string
  doctorId: string
  startDate: string
  endDate: string
  reason: string | null
  doctor: { id: string; name: string }
}

export interface ILeaveConflict {
  appointmentId: string
  sessionStart: string
  serial: number | null
  leaveId: string
  doctor: { id: string; name: string }
}

export interface ILeavePayload {
  startDate: string
  endDate: string
  reason?: string | null
}

export type WaitlistStatus = "WAITING" | "BOOKED" | "CANCELLED" | "EXPIRED"

export interface IWaitlistEntry {
  id: string
  status: WaitlistStatus
  sessionDate: string
  startTime: string
  sessionStart: string
  position: number | null
  appointmentId: string | null
  doctor: { id: string; name: string; profilePhoto?: string | null }
  familyMember: { id: string; name: string; relation: string } | null
}

export interface IWaitlistStaffEntry {
  id: string
  sessionStart: string
  createdAt: string
  doctor: { id: string; name: string }
  patient: { id: string; name: string; contactNumber: string | null }
  familyMember: { name: string; relation: string } | null
}

export interface IJoinWaitlistPayload {
  doctorId: string
  date: string
  startTime: string
  familyMemberId?: string | null
}

export interface IFollowUp {
  prescriptionId: string
  followUpDate: string
  doctor: { id: string; name: string; profilePhoto: string | null; designation: string }
  forName: string | null
  bookingLink: string
}

export type BedStatus = "AVAILABLE" | "OCCUPIED" | "CLEANING" | "MAINTENANCE"
export type AdmissionStatus = "ADMITTED" | "DISCHARGED"

export interface IBed {
  id: string
  wardId: string
  label: string
  status: BedStatus
  isActive: boolean
}

export interface IWard {
  id: string
  name: string
  floor: string | null
  dailyRate: number
  isActive: boolean
  beds: IBed[]
}

export interface IBoardBed extends IBed {
  admission: {
    id: string
    admittedAt: string
    reason: string
    patient: { id: string; name: string }
    doctor: { id: string; name: string }
  } | null
}

export interface IBoardWard extends Omit<IWard, "beds"> {
  beds: IBoardBed[]
}

export interface IAdmission {
  id: string
  status: AdmissionStatus
  reason: string
  admittedAt: string
  dischargedAt: string | null
  diagnosis: string | null
  treatmentSummary: string | null
  dischargeAdvice: string | null
  followUpDate: string | null
  summaryPdfUrl: string | null
  patient: { id: string; name: string; email: string; contactNumber: string | null }
  doctor: { id: string; name: string; designation: string }
  bed: { id: string; label: string; ward: { id: string; name: string; dailyRate: number } }
}

export interface IAdmitPayload {
  patientId: string
  bedId: string
  doctorId: string
  reason: string
}

export interface IDischargePayload {
  diagnosis: string
  treatmentSummary?: string | null
  dischargeAdvice?: string | null
  followUpDate?: string | null
}

export type StaffStats =
  | { role: "RECEPTIONIST"; visitsToday: number; unpaidToday: number; waiting: number; admitted: number; bedsAvailable: number; bedsOccupied: number; bedsCleaning: number }
  | { role: "NURSE"; admitted: number; admittedToday: number; bedsAvailable: number; bedsOccupied: number; bedsCleaning: number }
  | { role: "LAB_TECHNICIAN"; awaitingSample: number; inProgress: number; readyToday: number }
  | { role: "PHARMACIST"; pending: number; confirmed: number; outForDelivery: number; deliveredToday: number }
