"use client"

import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { getPublicDoctorById } from "@/services/doctor.services"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import JoinWaitlistButton from "@/components/modules/Hospital/JoinWaitlistButton"
import { formatClinicTime, formatClockRange, formatDateKey } from "@/lib/clinicTime"
import { type IDoctorSession } from "@/types/availability.types"
import { useQuery } from "@tanstack/react-query"
import { CalendarPlus, Loader2, Ticket } from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

interface BookAppointmentModalProps {
  doctorId: string
  doctorName?: string
  isAuthenticated: boolean
  viewerRole?: string | null
  triggerClassName?: string
  fullWidth?: boolean
}

const sessionKey = (session: Pick<IDoctorSession, "date" | "startTime">) => `${session.date}|${session.startTime}`

const BookAppointmentModal = ({
  doctorId,
  doctorName,
  isAuthenticated,
  viewerRole,
  triggerClassName,
  fullWidth = false,
}: BookAppointmentModalProps) => {
  const b = useT().consult.book
  const [open, setOpen] = useState(false)
  const [selectedKey, setSelectedKey] = useState<string>("")

  const router = useRouter()

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["consultation-booking-doctor", doctorId],
    queryFn: () => getPublicDoctorById(doctorId),
    enabled: open,
    staleTime: 1000 * 30,
  })

  const settings = data?.data.settings

  // Upcoming sessions grouped by date (the backend already orders them).
  const sessionsByDay = useMemo(() => {
    const groups = new Map<string, IDoctorSession[]>()
    for (const session of data?.data.upcomingSessions ?? []) {
      groups.set(session.date, [...(groups.get(session.date) ?? []), session])
    }
    return [...groups.entries()]
  }, [data?.data.upcomingSessions])

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)

    if (!nextOpen) {
      setSelectedKey("")
    }
  }

  const handleProceed = () => {
    if (!selectedKey) {
      toast.error(b.selectFirst)
      return
    }

    const [date, startTime] = selectedKey.split("|")
    const targetPath = `/dashboard/book-appointments?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}&startTime=${encodeURIComponent(startTime)}`

    if (!isAuthenticated) {
      setOpen(false)
      router.push(`/login?redirect=${encodeURIComponent(targetPath)}`)
      return
    }

    if (viewerRole && viewerRole !== "PATIENT") {
      toast.error(b.patientsOnly)
      return
    }

    setOpen(false)
    router.push(targetPath)
  }

  const isBusy = isLoading || isFetching

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" className={triggerClassName}>
          <CalendarPlus className="size-4" />
          {b.trigger}
        </Button>
      </DialogTrigger>

      <DialogContent className="overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b px-6 py-5 pr-14">
          <DialogTitle>{b.title}</DialogTitle>
          <DialogDescription>
            {fmt(b.pick, { doctor: doctorName || data?.data.name || b.thisDoctor })}
            {settings ? fmt(b.perPatient, { n: settings.slotDurationMinutes }) : ""}.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="space-y-4 px-6 py-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{fmt(b.nextDays, { n: settings?.bookingWindowDays ?? 14 })}</Badge>
              <Badge variant="secondary">{b.inOrder}</Badge>
              {!isAuthenticated && <Badge variant="outline">{b.loginRequired}</Badge>}
            </div>

            {isBusy && (
              <div className="flex items-center gap-2 rounded-xl border p-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {b.loading}
              </div>
            )}

            {!isBusy && sessionsByDay.length === 0 && (
              <div className="rounded-xl border p-4 text-sm text-muted-foreground">
                {fmt(b.none, { n: settings?.bookingWindowDays ?? 14 })}
              </div>
            )}

            {!isBusy &&
              sessionsByDay.map(([date, sessions]) => (
                <div key={date} className="space-y-2">
                  <p className="text-sm font-semibold">{formatDateKey(date)}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {sessions.map((session) => {
                      const key = sessionKey(session)
                      const isSelected = selectedKey === key
                      const isFull = !session.nextSerial

                      return (
                        <div key={key}>
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => setSelectedKey(key)}
                          aria-pressed={isSelected}
                          className={`w-full rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            isSelected
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "bg-card hover:border-primary/40 hover:bg-muted/30"
                          }`}
                        >
                          <p className="font-medium">{formatClockRange(session.startTime, session.endTime)}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {isFull ? b.full : fmt(b.left, { available: session.available, capacity: session.capacity })}
                          </p>
                          {!isFull && (
                            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary">
                              <Ticket className="size-3.5" />
                              {fmt(b.serialAround, { serial: session.nextSerial ?? "", time: formatClinicTime(session.nextExpectedTime) })}
                            </p>
                          )}
                        </button>
                        {isFull && isAuthenticated && viewerRole === "PATIENT" && (
                          <JoinWaitlistButton doctorId={doctorId} date={session.date} startTime={session.startTime} />
                        )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            {b.cancel}
          </Button>
          {/* Nothing to proceed with until a session is picked (and none exist when the doctor has no hours). */}
          <Button
            type="button"
            onClick={handleProceed}
            disabled={!selectedKey}
            className={fullWidth ? "w-full sm:w-auto" : undefined}
          >
            {isAuthenticated ? b.proceed : b.login}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default BookAppointmentModal