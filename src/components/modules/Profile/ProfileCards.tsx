"use client"

import { type StaffRole } from "@/lib/auth/authUtils"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { ChamberHours } from "@/components/shared/ChamberHours"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatClinicDateTime } from "@/lib/clinicTime"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { formatBloodGroup, type IMe, type IProfileAppointment } from "@/types/profile.types"
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  Ticket,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"

// ---------------------------------------------------------------- shared bits


const Field = ({ label, value, className }: { label: string; value?: React.ReactNode; className?: string }) => {
  const p = useT().profile
  return (
  <div className={cn("min-w-0 rounded-xl bg-muted/40 px-4 py-3", className)}>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-0.5 text-sm font-medium [overflow-wrap:anywhere]">{value || <span className="text-muted-foreground">{p.notSet}</span>}</dd>
  </div>
  )
}

export const ProfileFields = ({ fields }: { fields: { label: string; value?: React.ReactNode; wide?: boolean }[] }) => (
  <dl className="grid gap-3 sm:grid-cols-2">
    {fields.map((f) => (
      <Field key={f.label} label={f.label} value={f.value} className={f.wide ? "sm:col-span-2" : undefined} />
    ))}
  </dl>
)

export const StatTile = ({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: React.ReactNode; hint?: string }) => (
  <div className="min-w-0 rounded-2xl border border-border/70 bg-card p-3 sm:p-4 shadow-[0_1px_2px_0_rgb(15_23_42/0.04)]">
    <div className="flex items-center gap-2 text-xs font-medium leading-tight text-muted-foreground">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-3.5 w-3.5" /></span>
      {label}
    </div>
    <p className="mt-2 truncate text-xl font-bold tracking-tight tabular-nums sm:text-2xl">{value}</p>
    {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
  </div>
)

const isUpcoming = (a: IProfileAppointment, now: number) =>
  (a.status === "SCHEDULED" || a.status === "INPROGRESS") && new Date(a.expectedTime).getTime() >= now - 60 * 60 * 1000

export const upcomingAppointments = (appointments: IProfileAppointment[] | undefined, now: number) =>
  (appointments ?? []).filter((a) => now > 0 && isUpcoming(a, now)).sort(
    (a, b) => new Date(a.expectedTime).getTime() - new Date(b.expectedTime).getTime(),
  )

// ---------------------------------------------------------------- account & security (all roles)

export const AccountCard = ({ me, className }: { me: IMe; className?: string }) => {
  const p = useT().profile
  return (
  <Card className={cn("gap-4", className)}>
    <CardHeader>
      <CardTitle className="text-base">{p.account.title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 text-sm">
      <div className="flex items-start gap-3">
        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="font-medium [overflow-wrap:anywhere]">{me.email}</p>
          <p className={cn("flex items-center gap-1 text-xs", me.emailVerified ? "text-emerald-600" : "text-amber-600")}>
            {me.emailVerified ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            {me.emailVerified ? p.account.verified : p.account.notVerified}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
        <p>
          <span className="font-medium">{(p.role as Record<string, string>)[me.role] ?? me.role}</span>
          <span className="text-muted-foreground"> · </span>
          <span className={cn(me.status === "ACTIVE" ? "text-emerald-600" : "text-destructive")}>{(p.accountStatus as Record<string, string>)[me.status] ?? me.status.toLowerCase()}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
        <p>{fmt(p.account.memberSince, { date: formatDate(me.createdAt, "MMMM yyyy") })}</p>
      </div>
    </CardContent>
  </Card>
  )
}

// ---------------------------------------------------------------- patient

export const NextVisitCard = ({ appointment }: { appointment?: IProfileAppointment }) => {
  const p = useT().profile
  return (
  <Card className="gap-4 overflow-hidden">
    <CardHeader>
      <CardTitle className="text-base">{p.nextVisit.title}</CardTitle>
    </CardHeader>
    <CardContent>
      {appointment ? (
        <div className="space-y-3">
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-50 p-4 ring-1 ring-teal-100">
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-teal-600 text-white">
              <span className="text-[9px] font-semibold uppercase tracking-wide opacity-80">{p.nextVisit.serial}</span>
              <span className="text-xl font-bold leading-none">#{appointment.tokenNumber ?? "—"}</span>
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{appointment.doctor?.name ?? p.nextVisit.yourDoctor}</p>
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> {formatClinicDateTime(appointment.expectedTime)}
              </p>
            </div>
          </div>
          {appointment.paymentStatus === "UNPAID" && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">{p.nextVisit.paymentDue}</p>
          )}
          <Button asChild variant="ghost" size="sm" className="w-full justify-between">
            <Link href="/dashboard/my-appointments">{p.nextVisit.all} <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">{p.nextVisit.none}</p>
          <Button asChild size="sm" className="w-full">
            <Link href="/consultation">{p.nextVisit.book}</Link>
          </Button>
        </div>
      )}
    </CardContent>
  </Card>
  )
}

const ageFrom = (dob?: string | Date) => {
  if (!dob) return null
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--
  return age
}

export const HealthSummaryCard = ({ me }: { me: IMe }) => {
  const p = useT().profile
  const health = me.patient?.patientHealthData
  const conditions = health
    ? ([
        health.hasAllergies && p.health.allergies,
        health.hasDiabetes && p.health.diabetes,
        health.smokingStatus && p.health.smoker,
        health.hasPastSurgeries && p.health.pastSurgeries,
        health.pregnancyStatus && p.health.pregnant,
      ].filter(Boolean) as string[])
    : []
  const age = ageFrom(health?.dateOfBirth)

  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="space-y-1.5">
          <CardTitle className="text-base">{p.health.title}</CardTitle>
          <CardDescription>{p.health.lead}</CardDescription>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/health-records">{health ? p.update : p.add}</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {health ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: p.health.bloodGroup, value: formatBloodGroup(health.bloodGroup) },
                { label: p.health.age, value: age !== null ? fmt(p.health.years, { n: age }) : "—" },
                { label: p.health.height, value: health.height || "—" },
                { label: p.health.weight, value: health.weight || "—" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-muted/40 px-3 py-2.5 text-center">
                  <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
                  <dd className="mt-0.5 text-base font-semibold">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-muted-foreground">{p.health.conditions}</span>
              {conditions.length ? (
                conditions.map((c) => <span key={c} className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-950 dark:text-rose-300">{c}</span>)
              ) : (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{p.health.noneReported}</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{me.patient?.medicalReports?.length ?? 0} medical report(s) on file</p>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed p-4">
            <Activity className="h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm text-muted-foreground">{p.health.empty}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------- doctor

export const ProfessionalCard = ({ me }: { me: IMe }) => {
  const p = useT().profile
  const d = me.doctor!
  const specialties = d.specialties?.map((s) => s.specialty?.title).filter(Boolean) as string[] | undefined
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">{p.professional.title}</CardTitle>
        <CardDescription>{p.professional.lead}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {specialties && specialties.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {specialties.map((title) => (
              <span key={title} className="flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                <Stethoscope className="h-3 w-3" /> {title}
              </span>
            ))}
          </div>
        )}
        <ProfileFields
          fields={[
            { label: p.professional.designation, value: d.designation },
            { label: p.professional.qualification, value: d.qualification },
            { label: p.professional.workplace, value: d.currentWorkingPlace, wide: true },
            { label: p.professional.registration, value: d.registrationNumber },
            { label: p.professional.fee, value: formatCurrency(d.appointmentFee) },
          ]}
        />
      </CardContent>
    </Card>
  )
}

export const ChamberCard = ({ me }: { me: IMe }) => {
  const p = useT().profile
  const slots = me.doctor?.availabilities ?? []
  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="space-y-1.5">
          <CardTitle className="text-base">{p.chamber.title}</CardTitle>
          <CardDescription>{p.chamber.lead}</CardDescription>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/doctor/dashboard/my-schedules">{p.edit}</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {slots.length > 0 ? (
          <ChamberHours slots={slots} maxRows={4} />
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed p-4">
            <CalendarClock className="h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm text-muted-foreground">{p.chamber.none}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export const NextPatientCard = ({ appointment }: { appointment?: IProfileAppointment }) => {
  const p = useT().profile
  return (
  <Card className="gap-4">
    <CardHeader>
      <CardTitle className="text-base">{p.nextPatient.title}</CardTitle>
    </CardHeader>
    <CardContent>
      {appointment ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 font-bold text-white">#{appointment.tokenNumber ?? "—"}</span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{appointment.patient?.name ?? p.nextPatient.patient}</p>
              <p className="text-sm text-muted-foreground">{formatClinicDateTime(appointment.expectedTime)}</p>
            </div>
          </div>
          <Button asChild variant="ghost" size="sm" className="w-full justify-between">
            <Link href="/doctor/dashboard/patient-queue">{p.nextPatient.openQueue} <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{p.nextPatient.none}</p>
      )}
    </CardContent>
  </Card>
  )
}

// ---------------------------------------------------------------- admin


/** What each role with an admin profile (admins and hospital staff) can and can't do. */
export const AdminAccessCard = ({ role }: { role: "SUPER_ADMIN" | "ADMIN" | StaffRole }) => {
  const p = useT().profile
  const a = p.access
  const access = {
    SUPER_ADMIN: { can: a.superCan, cannot: a.superCannot },
    ADMIN: { can: a.adminCan, cannot: a.adminCannot },
    RECEPTIONIST: { can: a.receptionistCan, cannot: a.staffCannot },
    NURSE: { can: a.nurseCan, cannot: a.staffCannot },
    LAB_TECHNICIAN: { can: a.labCan, cannot: a.staffCannot },
    PHARMACIST: { can: a.pharmacistCan, cannot: a.staffCannot },
  }[role]
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lock className="h-4 w-4 text-primary" /> {fmt(p.access.title, { role: p.role[role] })}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <ul className="space-y-2">
          {access.can.map((item) => (
            <li key={item} className="flex gap-2 text-sm"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{item}</li>
          ))}
        </ul>
        <ul className="space-y-2">
          {access.cannot.map((item) => (
            <li key={item} className="flex gap-2 text-sm text-muted-foreground"><XCircle className="mt-0.5 h-4 w-4 shrink-0" />{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export const AdminShortcutsCard = () => {
  const p = useT().profile
  return (
  <Card className="gap-4">
    <CardHeader>
      <CardTitle className="text-base">{p.shortcuts.title}</CardTitle>
    </CardHeader>
    <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
      {[
        { href: "/admin/dashboard/appointments-management", label: p.shortcuts.appointments, icon: Ticket },
        { href: "/admin/dashboard/doctors-management", label: p.shortcuts.doctors, icon: Stethoscope },
        { href: "/admin/dashboard/schedules-management", label: p.shortcuts.officeHours, icon: Clock },
        { href: "/admin/dashboard/admins-management", label: p.shortcuts.admins, icon: ShieldCheck },
      ].map(({ href, label, icon: Icon }) => (
        <Button key={href} asChild variant="outline" className="justify-between">
          <Link href={href}>
            <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary" /> {label}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      ))}
    </CardContent>
  </Card>
  )
}
