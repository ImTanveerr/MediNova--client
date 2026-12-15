"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { replaceMyAvailabilityAction } from "@/app/_actions/availability.actions"
import PageHeader from "@/components/shared/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { WEEKDAYS, formatClock, formatClockRange, sortSlots, toMinutes } from "@/lib/clinicTime"
import { getMyAvailability } from "@/services/availability.services"
import { type IAvailabilitySlot, type IClinicSettings, type Weekday } from "@/types/availability.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle, Clock, Plus, Repeat, Save, Trash2, Users } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

interface DraftSlot {
  key: string
  dayOfWeek: Weekday
  startTime: string
  endTime: string
}

let draftCounter = 0
const toDraft = (slot: Pick<IAvailabilitySlot, "dayOfWeek" | "startTime" | "endTime">): DraftSlot => ({
  key: `slot-${++draftCounter}`,
  dayOfWeek: slot.dayOfWeek,
  startTime: slot.startTime,
  endTime: slot.endTime,
})

const fromMinutes = (total: number) =>
  `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`

/** Same rules the backend enforces, so problems show up while editing. */
type SlotTexts = { pickTimes: string; endAfterStart: string; withinOffice: string; atLeast: string; overlaps: string }

const validateSlot = (slot: DraftSlot, sameDay: DraftSlot[], settings: IClinicSettings, t: SlotTexts): string | null => {
  if (!slot.startTime || !slot.endTime) return t.pickTimes
  const start = toMinutes(slot.startTime)
  const end = toMinutes(slot.endTime)
  if (start >= end) return t.endAfterStart
  if (start < toMinutes(settings.officeStartTime) || end > toMinutes(settings.officeEndTime)) {
    return fmt(t.withinOffice, { range: formatClockRange(settings.officeStartTime, settings.officeEndTime) })
  }
  if (end - start < settings.slotDurationMinutes) {
    return fmt(t.atLeast, { n: settings.slotDurationMinutes })
  }
  const overlaps = sameDay.some(
    (other) =>
      other.key !== slot.key &&
      other.startTime &&
      other.endTime &&
      start < toMinutes(other.endTime) &&
      toMinutes(other.startTime) < end,
  )
  return overlaps ? t.overlaps : null
}

const patientsPerSession = (slot: DraftSlot, settings: IClinicSettings) =>
  slot.startTime && slot.endTime
    ? Math.max(0, Math.floor((toMinutes(slot.endTime) - toMinutes(slot.startTime)) / settings.slotDurationMinutes))
    : 0

const serialize = (slots: DraftSlot[]) =>
  JSON.stringify(sortSlots(slots).map(({ dayOfWeek, startTime, endTime }) => [dayOfWeek, startTime, endTime]))

const WeeklyAvailabilityEditor = () => {
  const tx = useT().doc.weekly
  const weekdays = useT().common.weekdays
  const dayName = (day: Weekday) => weekdays[day]
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["my-availability"],
    queryFn: getMyAvailability,
  })

  const settings = data?.data.settings
  const savedSlots = data?.data.slots

  // Local edits; null means "showing what's saved".
  const [draft, setDraft] = useState<DraftSlot[] | null>(null)
  const slots = useMemo(() => draft ?? (savedSlots ?? []).map(toDraft), [draft, savedSlots])
  const isDirty = draft !== null && serialize(draft) !== serialize((savedSlots ?? []).map(toDraft))

  const errors = useMemo(() => {
    const map = new Map<string, string>()
    if (!settings) return map
    for (const slot of slots) {
      const sameDay = slots.filter((other) => other.dayOfWeek === slot.dayOfWeek)
      const error = validateSlot(slot, sameDay, settings, tx)
      if (error) map.set(slot.key, error)
    }
    return map
  }, [slots, settings, tx])

  const saveMutation = useMutation({ mutationFn: replaceMyAvailabilityAction })

  const update = (next: DraftSlot[]) => setDraft(next)

  const addSession = (day: Weekday) => {
    if (!settings) return
    const daySlots = sortSlots(slots.filter((slot) => slot.dayOfWeek === day))
    // Start after the day's last session, or at office opening; default to two hours (clipped).
    const officeEnd = toMinutes(settings.officeEndTime)
    const start = daySlots.length
      ? toMinutes(daySlots[daySlots.length - 1].endTime || settings.officeStartTime)
      : toMinutes(settings.officeStartTime)
    if (start + settings.slotDurationMinutes > officeEnd) {
      toast.error(tx.noRoomLeftOffice)
      return
    }
    const end = Math.min(start + 120, officeEnd)
    update([...slots, toDraft({ dayOfWeek: day, startTime: fromMinutes(start), endTime: fromMinutes(end) })])
  }

  const copyDayToAll = (day: Weekday) => {
    const source = slots.filter((slot) => slot.dayOfWeek === day)
    const targets = WEEKDAYS.map((d) => d.value).filter((d) => d !== day && !slots.some((slot) => slot.dayOfWeek === d))
    if (targets.length === 0) {
      toast.info(tx.everyOtherDayAlready)
      return
    }
    update([...slots, ...targets.flatMap((target) => source.map((slot) => toDraft({ ...slot, dayOfWeek: target })))])
    toast.success(fmt(targets.length === 1 ? tx.copiedOne : tx.copiedMany, { n: targets.length }))
  }

  const handleSave = async () => {
    if (errors.size > 0) {
      toast.error(tx.fixHighlightedSessionsFirst)
      return
    }
    const result = await saveMutation.mutateAsync({
      slots: slots.map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime })),
    })
    if (!result.success) {
      toast.error(result.message)
      return
    }
    queryClient.setQueryData(["my-availability"], result)
    setDraft(null)
    toast.success(tx.scheduleSaved)
  }

  const header = (
    <PageHeader
      eyebrow={tx.availability}
      title={tx.myWeeklySchedule}
      description={tx.pickDaysTimesSee}
      action={
        <Button type="button" onClick={() => void handleSave()} disabled={!isDirty || saveMutation.isPending || errors.size > 0}>
          <Save className="size-4" />
          {saveMutation.isPending ? tx.saving : tx.saveSchedule}
        </Button>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-4">
        {header}
        <Skeleton className="h-20 w-full rounded-2xl" />
        {WEEKDAYS.map((day) => (
          <Skeleton key={day.value} className="h-16 w-full rounded-2xl" />
        ))}
      </div>
    )
  }

  if (isError || !settings) {
    return (
      <div className="space-y-4">
        {header}
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>{tx.loadFailed}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => void refetch()}>{tx.tryAgain}</Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const weeklyPatients = slots.reduce((sum, slot) => sum + (errors.has(slot.key) ? 0 : patientsPerSession(slot, settings)), 0)

  return (
    <div className="space-y-5">
      {header}

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Clock className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">{tx.officeHoursAdmin}</p>
              <p className="font-semibold">{formatClockRange(settings.officeStartTime, settings.officeEndTime)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Users className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">{tx.timePerPatientAdmin}</p>
              <p className="font-semibold">{fmt(tx.minutes, { n: settings.slotDurationMinutes })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Repeat className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">{tx.patientsPerWeek}</p>
              <p className="font-semibold">{weeklyPatients}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {isDirty && (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>{tx.unsavedChanges}</AlertTitle>
          <AlertDescription>
            {tx.patientsWhoAlreadyBooked}
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={() => void handleSave()} disabled={saveMutation.isPending || errors.size > 0}>{tx.save}</Button>
              <Button size="sm" variant="outline" onClick={() => setDraft(null)}>{tx.discard}</Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        {WEEKDAYS.map((day) => {
          const daySlots = slots.filter((slot) => slot.dayOfWeek === day.value)
          return (
            <Card key={day.value} className={daySlots.length ? "" : "bg-muted/30"}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 px-4 sm:px-6">
                <div>
                  <CardTitle className="text-base">{dayName(day.value)}</CardTitle>
                  <CardDescription>
                    {daySlots.length === 0 ? tx.off : fmt(daySlots.length === 1 ? tx.sessionOne : tx.sessionMany, { n: daySlots.length })}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  {daySlots.length > 0 && (
                    <Button type="button" size="sm" variant="ghost" onClick={() => copyDayToAll(day.value)}>
                      {tx.copyEmptyDays}
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="outline" onClick={() => addSession(day.value)}>
                    <Plus className="size-4" /> {tx.addSession}
                  </Button>
                </div>
              </CardHeader>
              {daySlots.length > 0 && (
                <CardContent className="space-y-3 px-4 sm:px-6">
                  {sortSlots(daySlots).map((slot) => {
                    const error = errors.get(slot.key)
                    const patients = patientsPerSession(slot, settings)
                    const setField = (field: "startTime" | "endTime", value: string) =>
                      update(slots.map((item) => (item.key === slot.key ? { ...item, [field]: value } : item)))
                    return (
                      <div key={slot.key} className={`rounded-xl border p-3 ${error ? "border-destructive/60 bg-destructive/5" : ""}`}>
                        <div className="grid grid-cols-2 items-end gap-x-2 gap-y-2 sm:flex sm:flex-wrap sm:gap-3">
                          <label className="grid min-w-0 gap-1 text-xs font-medium text-muted-foreground">
                            {tx.from}
                            <Input
                              type="time"
                              step={300}
                              min={settings.officeStartTime}
                              max={settings.officeEndTime}
                              value={slot.startTime}
                              onChange={(event) => setField("startTime", event.target.value)}
                              className="w-full bg-card sm:w-36"
                              aria-label={fmt(tx.sessionStartOf, { day: dayName(day.value) })}
                            />
                          </label>
                          <label className="grid min-w-0 gap-1 text-xs font-medium text-muted-foreground">
                            {tx.to}
                            <Input
                              type="time"
                              step={300}
                              min={settings.officeStartTime}
                              max={settings.officeEndTime}
                              value={slot.endTime}
                              onChange={(event) => setField("endTime", event.target.value)}
                              className="w-full bg-card sm:w-36"
                              aria-label={fmt(tx.sessionEndOf, { day: dayName(day.value) })}
                            />
                          </label>
                          <div className="order-last min-w-0 text-sm sm:order-none sm:flex-1 sm:pb-2">
                            {!error && (
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
                                <span>{formatClockRange(slot.startTime, slot.endTime)}</span>
                                <Badge variant="secondary">{fmt(patients === 1 ? tx.patientOne : tx.patientMany, { n: patients })}</Badge>
                                <span className="text-xs">serial 1 at {formatClock(slot.startTime)}</span>
                              </span>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="order-last justify-self-end sm:order-none"
                            onClick={() => update(slots.filter((item) => item.key !== slot.key))}
                            aria-label={fmt(tx.removeSessionOf, { day: dayName(day.value) })}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
                      </div>
                    )
                  })}
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default WeeklyAvailabilityEditor
