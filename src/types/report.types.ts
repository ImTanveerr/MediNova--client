export interface IReport {
  range: { from: string; to: string; timeZone: string }
  summary: {
    bookings: number
    completed: number
    cancelled: number
    noShows: number
    /** Percent of attended-or-absent visits where the patient didn't come. */
    noShowRate: number | null
    avgWaitMinutes: number | null
    avgConsultMinutes: number | null
    /** Percent of timed visits started within 10 minutes of the expected time. */
    onTimeRate: number | null
    timedVisits: number
    netRevenue: number
    refunds: number
    planRequests: number
    medicineOrders: number
  }
  doctors: {
    doctorId: string
    name: string
    booked: number
    completed: number
    cancelled: number
    noShows: number
    noShowRate: number | null
    avgWaitMinutes: number | null
    avgConsultMinutes: number | null
    revenue: number
  }[]
  revenueByMonth: { month: string; consultations: number; diagnostics: number; medicine: number; refunds: number; net: number }[]
  byWeekday: { day: string; bookings: number; noShows: number }[]
}
