"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChamberHours } from "@/components/shared/ChamberHours"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { type IDoctor } from "@/types/doctor.types"
import { type ISpecialty } from "@/types/specialty.types"
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, MapPin, Search, Star } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { ui } from "@/lib/theme"

const initials = (name: string) =>
  name.split(" ").map((part) => part.charAt(0).toUpperCase()).join("").slice(0, 2)

const specialtyUrl = (title: string) =>
  `/consultation?${new URLSearchParams({ "specialties.specialty.title": title }).toString()}`

const DoctorCard = ({ doctor }: { doctor: IDoctor }) => {
  const rating = Number(doctor.averageRating) || 0
  const specialties = doctor.specialties?.map((link) => link.specialty.title) ?? []
  const slots = doctor.availabilities ?? []
  const experience = doctor.experience ?? 0
  const d = useT().home.doctors

  return (
    <Link
      href={`/consultation/doctor/${doctor.id}`}
      className="group flex h-full flex-col rounded-[1.75rem] bg-card p-6 ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-900/10 hover:ring-primary"
    >
      {/* identity */}
      <div className="flex items-start gap-4">
        <Avatar className="h-16 w-16 shrink-0 rounded-2xl">
          <AvatarImage src={doctor.profilePhoto || undefined} alt="" loading="lazy" decoding="async" className="object-cover" />
          <AvatarFallback className="rounded-2xl bg-accent text-lg font-semibold text-primary">
            {initials(doctor.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-snug text-ink line-clamp-2 group-hover:text-primary">
            {doctor.name}
            <BadgeCheck className="ml-1.5 inline h-4 w-4 -translate-y-0.5 text-primary" aria-label={d.registered} />
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning">
              <Star className="h-3 w-3 fill-rating text-rating" />
              {rating > 0 ? rating.toFixed(1) : d.newDoctor}
            </span>
            <p className="truncate text-sm text-muted-foreground">{doctor.designation}</p>
          </div>
          {specialties.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {specialties.slice(0, 2).map((title) => (
                <span key={title} className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-primary">{title}</span>
              ))}
              {specialties.length > 2 && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">+{specialties.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {doctor.currentWorkingPlace && (
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{doctor.currentWorkingPlace}</span>
        </p>
      )}

      {/* chamber schedule */}
      <div className="mt-5 rounded-2xl bg-muted p-4">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{d.chamberHours}</p>
        {slots.length > 0 ? (
          <ChamberHours slots={slots} maxRows={2} />
        ) : (
          <p className="text-sm text-muted-foreground">{d.noHours}</p>
        )}
      </div>

      {/* footer */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
        <div>
          <p className="text-xl font-bold text-ink">{formatCurrency(doctor.appointmentFee)}</p>
          <p className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground">
            <Briefcase className="h-3 w-3" />
            {experience === 1 ? d.yearExperience : fmt(d.yearsExperience, { n: experience })}
          </p>
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            slots.length > 0
              ? "bg-primary text-primary-foreground group-hover:bg-panel"
              : "bg-muted text-ink group-hover:bg-accent",
          )}
        >
          {slots.length > 0 ? d.bookSerial : d.viewProfile}
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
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

  // Chips only for specialties the shown doctors actually have, so a chip never leads nowhere.
  const chips = useMemo(() => {
    const present = new Set(doctors.flatMap((d) => d.specialties?.map((link) => link.specialty.title) ?? []))
    return specialties.filter((s) => present.has(s.title))
  }, [doctors, specialties])

  const shown = useMemo(
    () => (filter ? doctors.filter((d) => d.specialties?.some((link) => link.specialty.title === filter)) : doctors),
    [doctors, filter],
  )

  if (doctors.length === 0) return null

  const browseAllHref = filter ? specialtyUrl(filter) : "/consultation"

  return (
    <section className={ui.section.surface} aria-labelledby="doctors-heading">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className={ui.eyebrow}>{d.eyebrow}</p>
            <h2 id="doctors-heading" className={cn("mt-3", ui.heading)}>
              {d.titleTop}
              <br />
              <span className="text-muted-foreground">{d.titleBottom}</span>
            </h2>
          </div>
          <Link
            href="/consultation"
            className="group flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-sm font-semibold text-ink ring-1 ring-border transition-colors hover:bg-primary hover:text-primary-foreground hover:ring-primary"
          >
            {doctorCount > doctors.length ? fmt(d.allN, { n: doctorCount }) : d.all}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {chips.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label={d.filter}>
            {[{ id: "all", title: null as string | null, icon: null as string | null | undefined }, ...chips.map((c) => ({ id: c.id, title: c.title, icon: c.icon }))].map((chip) => {
              const active = filter === chip.title
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.title)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-2 rounded-full py-1.5 text-sm font-medium ring-1 transition-colors",
                    chip.icon ? "pl-1.5 pr-4" : "px-4",
                    active ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-ink ring-border hover:ring-primary",
                  )}
                >
                  {chip.icon && (
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={chip.icon} alt="" loading="lazy" decoding="async" className="object-cover" />
                      <AvatarFallback className="bg-accent text-[10px] text-primary">{chip.title?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                  {chip.title ?? d.allSpecialties}
                </button>
              )
            })}
          </div>
        )}

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map((doctor) => (
            <li key={doctor.id}>
              <DoctorCard doctor={doctor} />
            </li>
          ))}

          {/* Fills the rest of the last row (on every screen size) and always offers a way to the full directory. */}
          <li
            className={cn(
              shown.length % 2 === 0 && "sm:col-span-2",
              shown.length % 3 === 0 ? "lg:col-span-3" : shown.length % 3 === 1 ? "lg:col-span-2" : "lg:col-span-1",
            )}
          >
            <Link
              href={browseAllHref}
              className="group flex h-full min-h-56 flex-col justify-between rounded-[1.75rem] border-2 border-dashed border-primary/20 bg-card/60 p-6 transition-colors hover:border-primary hover:bg-card"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Search className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xl font-semibold text-ink">
                  {filter ? fmt(d.moreIn, { specialty: filter }) : d.someoneElse}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{d.searchHint}</p>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                  {d.browse} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default DoctorsShowcase
