"use client"

import { WeekStrip } from "@/components/shared/ChamberHours"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useHydrated } from "@/hooks/useHydrated"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { CLINIC_TIME_ZONE } from "@/lib/clinicTime"
import { formatCurrency } from "@/lib/format"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { type IDoctor } from "@/types/doctor.types"
import { type ISpecialty } from "@/types/specialty.types"
import { ArrowRight, ArrowUpRight, BadgeCheck, Star } from "lucide-react"
import { AnimatePresence, LazyMotion, MotionConfig, domMax } from "motion/react"
import * as m from "motion/react-m"
import Link from "next/link"
import { useMemo, useState } from "react"

const ease = [0.22, 1, 0.36, 1] as const

const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")

/** Today's weekday in the clinic's time zone, e.g. "SATURDAY". */
const clinicToday = () =>
  new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: CLINIC_TIME_ZONE }).format(new Date()).toUpperCase()

const DoctorCard = ({ doctor, today }: { doctor: IDoctor; today: string | null }) => {
  const d = useT().home.doctors
  const rating = Number(doctor.averageRating) || 0
  const specialties = doctor.specialties?.map((link) => link.specialty.title) ?? []
  const slots = doctor.availabilities ?? []
  const experience = doctor.experience ?? 0
  const inToday = today !== null && slots.some((slot) => slot.dayOfWeek === today)
  const profile = `/consultation/doctor/${doctor.id}`

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 hover:ring-primary/60">
      {/* portrait header */}
      <div className="relative h-28 bg-accent">
        <svg className="absolute inset-0 h-full w-full text-primary/[0.12]" aria-hidden="true">
          <defs>
            <pattern id={`dots-${doctor.id}`} width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dots-${doctor.id})`} />
        </svg>
        <div className="absolute right-4 top-4 flex flex-col items-end gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
            <Star className="h-3.5 w-3.5 fill-rating text-rating" aria-hidden="true" />
            <span className="sr-only">{d.ratingLabel}: </span>
            {rating > 0 ? rating.toFixed(1) : d.newDoctor}
          </span>
          {inToday && (
            <span className="flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success motion-safe:animate-pulse" aria-hidden="true" />
              {d.availableToday}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-6 pb-6">
        <Avatar className="-mt-12 h-24 w-24 rounded-3xl ring-4 ring-card shadow-lg transition-transform duration-300 group-hover:scale-[1.03]">
          <AvatarImage src={doctor.profilePhoto || undefined} alt="" loading="lazy" decoding="async" className="object-cover" />
          <AvatarFallback className="rounded-3xl bg-primary text-2xl font-semibold text-primary-foreground">{initials(doctor.name)}</AvatarFallback>
        </Avatar>

        <h3 className="mt-4 text-lg font-semibold leading-snug text-ink">
          <Link href={profile} className="after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:outline-none">
            {doctor.name}
          </Link>
          <BadgeCheck className="ml-1.5 inline h-4 w-4 -translate-y-0.5 text-primary" aria-label={d.registered} />
        </h3>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {[doctor.designation, doctor.qualification].filter(Boolean).join(" · ")}
        </p>

        {specialties.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {specialties.slice(0, 2).map((title) => (
              <span key={title} className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">{title}</span>
            ))}
            {specialties.length > 2 && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">+{specialties.length - 2}</span>
            )}
          </div>
        )}

        {/* key facts */}
        <dl className="mt-5 grid grid-cols-2 divide-x divide-border rounded-2xl bg-muted py-3 text-center">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{d.fee}</dt>
            <dd className="mt-0.5 font-bold text-ink">{formatCurrency(doctor.appointmentFee)}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{d.experienceLabel}</dt>
            <dd className="mt-0.5 font-bold text-ink">{fmt(d.experienceShort, { n: experience })}</dd>
          </div>
        </dl>

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{d.chamberDays}</p>
          {slots.length > 0 ? <WeekStrip slots={slots} /> : <p className="text-sm text-muted-foreground">{d.noHours}</p>}
        </div>

        <div className="mt-auto pt-5" aria-hidden="true">
          <span
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
              slots.length > 0 ? "bg-primary text-primary-foreground" : "bg-muted text-ink group-hover:bg-accent",
            )}
          >
            {slots.length > 0 ? d.bookSerial : d.viewProfile}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}

interface DoctorsShowcaseProps {
  specialties: ISpecialty[]
  doctors: IDoctor[]
  doctorCount: number
}

const DoctorsShowcase = ({ specialties, doctors, doctorCount }: DoctorsShowcaseProps) => {
  const [filter, setFilter] = useState<string | null>(null)
  const d = useT().home.doctors
  const hydrated = useHydrated()
  // "In chamber today" depends on the clock, so it's only shown after hydration (no mismatch).
  const today = hydrated ? clinicToday() : null

  // Tabs only for specialties the shown doctors actually have, so a tab never leads nowhere.
  const tabs = useMemo(() => {
    const counts = new Map<string, number>()
    for (const doctor of doctors) for (const link of doctor.specialties ?? []) counts.set(link.specialty.title, (counts.get(link.specialty.title) ?? 0) + 1)
    return specialties.filter((s) => counts.has(s.title)).map((s) => ({ title: s.title, count: counts.get(s.title) ?? 0 }))
  }, [doctors, specialties])

  const shown = useMemo(
    () => (filter ? doctors.filter((doc) => doc.specialties?.some((link) => link.specialty.title === filter)) : doctors),
    [doctors, filter],
  )

  if (doctors.length === 0) return null

  const tabItems = [{ title: null as string | null, count: doctors.length }, ...tabs]

  return (
    <section className={ui.section.surface} aria-labelledby="doctors-heading">
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-2xl">
                <p className={ui.eyebrow}>{d.eyebrow}</p>
                <h2 id="doctors-heading" className={cn("mt-3", ui.heading)}>{d.titleTop}</h2>
                <p className={cn("mt-4", ui.lead)}>{d.lead}</p>
              </div>
              <Link
                href="/consultation"
                className="group flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {doctorCount > doctors.length ? fmt(d.allN, { n: doctorCount }) : d.all}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {tabs.length > 0 && (
              <div
                className="mt-10 flex w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:w-fit"
                role="group"
                aria-label={d.filter}
              >
                {tabItems.map((tab) => {
                  const active = filter === tab.title
                  return (
                    <button
                      key={tab.title ?? "all"}
                      type="button"
                      onClick={() => setFilter(tab.title)}
                      aria-pressed={active}
                      className={cn(
                        "relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                        active ? "text-primary-foreground" : "text-muted-foreground hover:text-ink",
                      )}
                    >
                      {active && (
                        <m.span layoutId="doctor-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.35, ease }} />
                      )}
                      <span className="relative">{tab.title ?? d.allSpecialties}</span>
                      <span className={cn("relative rounded-full px-1.5 text-xs tabular-nums", active ? "bg-primary-foreground/15" : "bg-card")}>
                        {tab.count}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            <m.ul layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map((doctor, i) => (
                  <m.li
                    key={doctor.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.5, delay: i * 0.08, ease }}
                  >
                    <DoctorCard doctor={doctor} today={today} />
                  </m.li>
                ))}

              </AnimatePresence>
            </m.ul>
          </div>
        </MotionConfig>
      </LazyMotion>
    </section>
  )
}

export default DoctorsShowcase
