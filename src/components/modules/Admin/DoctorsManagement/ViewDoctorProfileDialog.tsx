"use client"
import { useT } from "@/i18n/I18nProvider"

import { formatClinicDateTime, formatClockRange, sortSlots, weekdayLabel } from "@/lib/clinicTime"
import { getDoctorByIdAction } from "@/app/(dashboardLayout)/admin/dashboard/doctors-management/_action"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { type IDoctor, type IDoctorDetails } from "@/types/doctor.types"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"

interface ViewDoctorProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctor: IDoctor | null
}

const formatDateTime = (value?: string | Date | null) => {
  if (!value) {
    return "N/A"
  }

  const dateValue = new Date(value)
  if (Number.isNaN(dateValue.getTime())) {
    return "N/A"
  }

  return format(dateValue, "MMM dd, yyyy hh:mm a")
}

const getAverageRating = (reviews: IDoctorDetails["reviews"]) => {
  if (!reviews || reviews.length === 0) {
    return 0
  }

  const totalRating = reviews.reduce((sum, review) => sum + (review.rating ?? 0), 0)
  return totalRating / reviews.length
}

const ViewDoctorProfileDialog = ({
  open,
  onOpenChange,
  doctor,
}: ViewDoctorProfileDialogProps) => {
  const tx = useT().mgmt.doctorView
  const doctorId = doctor ? String(doctor.id) : ""

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["doctor-details", doctorId],
    queryFn: () => getDoctorByIdAction(doctorId),
    enabled: open && doctorId.length > 0,
    staleTime: 1000 * 60,
  })

  const hasError = data && !data.success
  const doctorDetails = data && data.success ? data.data : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[calc(100vw-1.5rem)] max-w-[calc(100vw-1.5rem)] gap-0 overflow-hidden p-0 sm:w-[calc(100vw-3rem)] sm:max-w-[calc(100vw-3rem)] md:w-[calc(100vw-4rem)] md:max-w-[calc(100vw-4rem)] lg:w-[min(92vw,78rem)] lg:max-w-[min(92vw,78rem)] xl:w-[min(88vw,88rem)] xl:max-w-[min(88vw,88rem)] 2xl:w-[min(84vw,96rem)] 2xl:max-w-[min(84vw,96rem)]"
      >
        <DialogHeader className="shrink-0 border-b px-6 py-5 pr-14">
          <DialogTitle>{tx.doctorProfile}</DialogTitle>
          <DialogDescription>
            {tx.comprehensiveProfileViewDoctor}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="space-y-4 px-6 py-5">
            {(isLoading || isFetching) && (
              <div className="rounded-md border p-4 text-sm text-muted-foreground">
                {tx.loadingDoctorDetails}
              </div>
            )}

            {hasError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {tx.loadFailed}
              </div>
            )}

            {!isLoading && !isFetching && doctorDetails && (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border p-4">
                    <h3 className="mb-3 text-sm font-semibold">{tx.doctorInfo}</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">{tx.name}</span> {doctorDetails.name || "N/A"}</p>
                      <p><span className="font-medium">{tx.email}</span> {doctorDetails.email || "N/A"}</p>
                      <p><span className="font-medium">{tx.contact}</span> {doctorDetails.contactNumber || "N/A"}</p>
                      <p><span className="font-medium">{tx.gender}</span> {doctorDetails.gender || "N/A"}</p>
                      <p><span className="font-medium">{tx.registration}</span> {doctorDetails.registrationNumber || "N/A"}</p>
                      <p><span className="font-medium">{tx.experience}</span> {doctorDetails.experience ?? 0} years</p>
                      <p><span className="font-medium">{tx.fee}</span> {doctorDetails.appointmentFee ?? "N/A"}</p>
                      <p><span className="font-medium">{tx.qualification}</span> {doctorDetails.qualification || "N/A"}</p>
                      <p><span className="font-medium">{tx.designation}</span> {doctorDetails.designation || "N/A"}</p>
                      <p><span className="font-medium">{tx.currentWorkplace}</span> {doctorDetails.currentWorkingPlace || "N/A"}</p>
                      <p><span className="font-medium">{tx.address}</span> {doctorDetails.address || "N/A"}</p>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <h3 className="mb-3 text-sm font-semibold">{tx.userAccount}</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">{tx.userName}</span> {doctorDetails.user?.name || "N/A"}</p>
                      <p><span className="font-medium">{tx.userEmail}</span> {doctorDetails.user?.email || "N/A"}</p>
                      <p><span className="font-medium">{tx.role}</span> {doctorDetails.user?.role || "N/A"}</p>
                      <p><span className="font-medium">{tx.status}</span> {doctorDetails.user?.status || "N/A"}</p>
                      <p><span className="font-medium">{tx.emailVerified}</span> {doctorDetails.user?.emailVerified ? tx.yes : tx.no}</p>
                      <p><span className="font-medium">{tx.created}</span> {formatDateTime(doctorDetails.user?.createdAt)}</p>
                      <p><span className="font-medium">{tx.updated}</span> {formatDateTime(doctorDetails.user?.updatedAt)}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <h3 className="mb-3 text-sm font-semibold">{tx.specialties}</h3>
                  <div className="flex flex-wrap gap-2">
                    {doctorDetails.specialties?.length ? (
                      doctorDetails.specialties.map((item) => (
                        <Badge key={item.specialty.id} variant="secondary">
                          {item.specialty.title}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">{tx.noSpecialtiesAvailable}</span>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border p-4">
                    <h3 className="mb-3 text-sm font-semibold">{tx.reviews}</h3>
                    <p className="mb-3 text-sm text-muted-foreground">
                      Total: {doctorDetails.reviews?.length ?? 0}, Average: {getAverageRating(doctorDetails.reviews).toFixed(1)}
                    </p>
                    <div className="space-y-2">
                      {(doctorDetails.reviews ?? []).slice(0, 5).map((review, index) => (
                        <div key={review.id ?? `review-${index}`} className="rounded-md border p-2 text-sm">
                          <p><span className="font-medium">{tx.rating}</span> {review.rating ?? "N/A"}</p>
                          <p><span className="font-medium">{tx.comment}</span> {review.comment || "N/A"}</p>
                          <p className="text-xs text-muted-foreground">{formatDateTime(review.createdAt)}</p>
                        </div>
                      ))}
                      {!doctorDetails.reviews?.length && (
                        <p className="text-sm text-muted-foreground">{tx.noReviewsAvailable}</p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <h3 className="mb-3 text-sm font-semibold">{tx.weeklySchedule}</h3>
                    <div className="space-y-2">
                      {sortSlots(doctorDetails.availabilities ?? []).map((slot) => (
                        <div key={slot.id ?? `${slot.dayOfWeek}-${slot.startTime}`} className="flex justify-between rounded-md border p-2 text-sm">
                          <span className="font-medium">{weekdayLabel(slot.dayOfWeek)}</span>
                          <span>{formatClockRange(slot.startTime, slot.endTime)}</span>
                        </div>
                      ))}
                      {!doctorDetails.availabilities?.length && (
                        <p className="text-sm text-muted-foreground">{tx.doctorHasnTSet}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <h3 className="mb-3 text-sm font-semibold">{tx.appointments}</h3>
                  <div className="space-y-2">
                    {(doctorDetails.appointments ?? []).slice(0, 10).map((appointment, index) => (
                      <div key={appointment.id ?? `appointment-${index}`} className="rounded-md border p-2 text-sm">
                        <p><span className="font-medium">{tx.patient}</span> {appointment.patient?.name || "N/A"}</p>
                        <p><span className="font-medium">{tx.patientEmail}</span> {appointment.patient?.email || "N/A"}</p>
                        <p><span className="font-medium">{tx.status}</span> {appointment.status || "N/A"}</p>
                        <p><span className="font-medium">{tx.expected}</span> {formatClinicDateTime(appointment.expectedTime)}{appointment.tokenNumber ? ` (serial #${appointment.tokenNumber})` : ""}</p>
                        <p><span className="font-medium">{tx.hasPrescription}</span> {appointment.prescription ? tx.yes : tx.no}</p>
                      </div>
                    ))}
                    {!doctorDetails.appointments?.length && (
                      <p className="text-sm text-muted-foreground">{tx.noAppointmentsAvailable}</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ViewDoctorProfileDialog