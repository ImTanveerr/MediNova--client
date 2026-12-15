import BookAppointmentModal from "@/components/modules/Patient/Appointments/BookAppointmentModal"
import RatingBreakdown from "@/components/shared/RatingBreakdown"
import RatingStars from "@/components/shared/RatingStars"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth/currentUser"
import { formatClockRange, formatDateKey, sortSlots, weekdayLabel } from "@/lib/clinicTime"
import { formatCurrency } from "@/lib/format"
import { getPublicDoctorById } from "@/services/doctor.services"
import { getDoctorReviewData } from "@/services/public.services"
import { type IPublicDoctorProfile } from "@/types/doctor.types"
import { format } from "date-fns"
import { ArrowLeft, BadgeCheck, MessageSquareReply, Briefcase, CalendarClock, GraduationCap, MapPin, ShieldCheck, Star, Ticket } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"

const getInitials = (name?: string) =>
  (name ?? "DR").trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("")

// cache(): generateMetadata and the page share one request instead of fetching the doctor twice.
const loadDoctor = cache(async (id: string) => {
  try {
    const response = await getPublicDoctorById(id)
    return { doctor: response.data as IPublicDoctorProfile, error: null, missing: false }
  } catch (error) {
    const status =
      error && typeof error === "object" && "response" in error
        ? (error as { response?: { status?: number } }).response?.status
        : undefined
    const message =
      error && typeof error === "object" && "response" in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message ?? null)
        : null
    return { doctor: null, error: message ?? null, missing: status === 404 }
  }
})

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const { doctor } = await loadDoctor(id)
  return { title: doctor ? `${doctor.name} — ${doctor.designation}` : (await getT()).consult.profile.metaDoctor }
}

const ConsultationDoctorByIdPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const [{ doctor, error, missing }, currentUser, t, reviewData] = await Promise.all([loadDoctor(id), getCurrentUser(), getT(), getDoctorReviewData(id)])
  const p = t.consult.profile

  if (missing) notFound()
  if (!doctor) {
    return (
      <section className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold">{p.notAvailable}</h1>
        <p className="text-muted-foreground">{error ?? p.loadFailed}</p>
        <Button asChild>
          <Link href="/consultation">{p.browseAll}</Link>
        </Button>
      </section>
    )
  }

  const rating = Number(doctor.averageRating) || 0
  const sessions = doctor.upcomingSessions ?? []
  const weekly = sortSlots(doctor.availabilities ?? [])
  const openSerials = sessions.reduce((sum, session) => sum + session.available, 0)

  // Next few days with sessions, for the booking panel.
  const sessionsByDay = new Map<string, typeof sessions>()
  for (const session of sessions) {
    sessionsByDay.set(session.date, [...(sessionsByDay.get(session.date) ?? []), session])
  }
  const days = [...sessionsByDay.entries()].slice(0, 4)

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground">
        <Link href="/consultation">
          <ArrowLeft className="h-4 w-4" /> {p.allDoctors}
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Profile header */}
          <div className="overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-border">
            <div className="h-28 bg-panel sm:h-32" aria-hidden="true" />
            <div className="px-6 pb-6">
              <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar className="size-28 rounded-3xl border-4 border-card shadow-md">
                  <AvatarImage src={doctor.profilePhoto ?? undefined} alt="" className="object-cover" />
                  <AvatarFallback className="rounded-3xl bg-primary text-3xl font-semibold text-primary-foreground">
                    {getInitials(doctor.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 space-y-1 sm:pt-14">
                  <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    {doctor.name}
                    <BadgeCheck className="h-6 w-6 shrink-0 text-primary" aria-label={p.registered} />
                  </h1>
                  <p className="text-muted-foreground">{doctor.designation}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {doctor.specialties.length > 0 ? (
                  doctor.specialties.map((item) => (
                    <Badge key={item.specialtyId} variant="secondary" className="font-normal">{item.specialty.title}</Badge>
                  ))
                ) : (
                  <Badge variant="outline" className="font-normal">{p.generalPractice}</Badge>
                )}
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Star, label: p.rating, value: rating > 0 ? `${rating.toFixed(1)} / 5` : t.consult.new },
                  { icon: Briefcase, label: p.experience, value: (doctor.experience ?? 0) === 1 ? p.year : fmt(p.years, { n: doctor.experience ?? 0 }) },
                  { icon: ShieldCheck, label: p.reviews, value: String(doctor.reviews.length) },
                  { icon: CalendarClock, label: p.openSerials, value: String(openSerials) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl bg-muted/50 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5" />{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* About */}
          <div className="rounded-[1.75rem] bg-card ring-1 ring-border p-6">
            <h2 className="mb-4 text-lg font-semibold">{p.credentials}</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              <li className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><GraduationCap className="h-4 w-4" /></span>
                <div><p className="text-xs text-muted-foreground">{p.qualification}</p><p className="font-medium">{doctor.qualification || "—"}</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><MapPin className="h-4 w-4" /></span>
                <div><p className="text-xs text-muted-foreground">{p.practicesAt}</p><p className="font-medium">{doctor.currentWorkingPlace || "—"}</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><BadgeCheck className="h-4 w-4" /></span>
                <div><p className="text-xs text-muted-foreground">{p.registration}</p><p className="font-medium">{doctor.registrationNumber || "—"}</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Ticket className="h-4 w-4" /></span>
                <div><p className="text-xs text-muted-foreground">{p.consultation}</p><p className="font-medium">{p.inPerson}</p></div>
              </li>
            </ul>
          </div>

          {/* Reviews */}
          <div className="rounded-[1.75rem] bg-card ring-1 ring-border p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{p.patientReviews}</h2>
              {rating > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <RatingStars value={rating} />
                  <span className="font-medium">{rating.toFixed(1)}</span>
                </div>
              )}
            </div>
            {reviewData.summary && reviewData.summary.count > 0 && (
              <RatingBreakdown summary={reviewData.summary} className="mb-6 border-b pb-6" />
            )}
            {doctor.reviews.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">{p.noReviews}</p>
            ) : (
              <ul className="space-y-3">
                {doctor.reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl bg-muted/40 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <RatingStars value={review.rating} />
                      <span className="text-xs text-muted-foreground">{format(new Date(review.createdAt), "MMM d, yyyy")}</span>
                    </div>
                    {review.comment && <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>}
                    {review.doctorReply && (
                      <div className="mt-3 rounded-xl border-l-2 border-primary bg-card px-3 py-2">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                          <MessageSquareReply className="h-3.5 w-3.5" aria-hidden />
                          {t.reviews.reply.fromDoctor}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{review.doctorReply}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Booking panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.75rem] bg-card ring-1 ring-border p-6 shadow-lg shadow-primary/5">
            <p className="text-sm text-muted-foreground">{p.fee}</p>
            <p className="text-3xl font-bold tracking-tight">{formatCurrency(doctor.appointmentFee)}</p>

            <div className="my-5 h-px bg-border" />

            <p className="mb-2 text-sm font-semibold">{p.weekly}</p>
            {weekly.length === 0 ? (
              <p className="mb-5 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                {p.noWeekly}
              </p>
            ) : (
              <ul className="mb-5 space-y-1 text-sm">
                {weekly.map((slot) => (
                  <li key={`${slot.dayOfWeek}-${slot.startTime}`} className="flex justify-between gap-2">
                    <span className="text-muted-foreground">{weekdayLabel(slot.dayOfWeek)}</span>
                    <span className="font-medium">{formatClockRange(slot.startTime, slot.endTime)}</span>
                  </li>
                ))}
              </ul>
            )}

            <p className="mb-3 text-sm font-semibold">{p.upcoming}</p>
            {days.length === 0 ? (
              <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                {fmt(p.noUpcoming, { n: doctor.settings?.bookingWindowDays ?? 14 })}
              </p>
            ) : (
              <div className="space-y-3">
                {days.map(([day, daySessions]) => (
                  <div key={day}>
                    <p className="mb-1.5 text-xs font-medium text-muted-foreground">{formatDateKey(day)}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {daySessions.map((session) => (
                        <span
                          key={session.startTime}
                          className={
                            session.available > 0
                              ? "rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary"
                              : "rounded-lg border px-2.5 py-1 text-xs font-medium text-muted-foreground line-through"
                          }
                        >
                          {formatClockRange(session.startTime, session.endTime)} · {session.available > 0 ? fmt(p.left, { n: session.available }) : p.full}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6">
              <BookAppointmentModal
                doctorId={String(doctor.id)}
                doctorName={doctor.name}
                isAuthenticated={Boolean(currentUser)}
                viewerRole={currentUser?.role ?? null}
                triggerClassName="w-full"
                fullWidth
              />
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">{p.byEmail}</p>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default ConsultationDoctorByIdPage
