/** One doctor's session today, as served by GET /queue/:doctorId (serial numbers only). */
export interface IQueueSession {
  start: string
  end: string
  /** Serial being seen now, if any. */
  nowServing: number | null
  /** Highest serial already seen. */
  lastCompleted: number | null
  /** Serials still waiting, in order (patients marked absent are left out). */
  waiting: number[]
  /** Serials the doctor called who weren't there; they can still be seen if they turn up. */
  missed: number[]
  completedCount: number
  total: number
  /** How far behind schedule the session is, in minutes (0 = on time). */
  delayMinutes: number
}

export interface IQueueSnapshot {
  doctor: { id: string; name: string; designation: string; profilePhoto: string | null; workplace: string }
  /** Clinic-local date, YYYY-MM-DD. */
  date: string
  /** The session to show: running now, else the next one today, else the last one. */
  current: IQueueSession | null
  sessions: IQueueSession[]
  generatedAt: string
}
