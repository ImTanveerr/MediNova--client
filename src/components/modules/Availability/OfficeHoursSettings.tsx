"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { updateClinicSettingsAction } from "@/app/_actions/availability.actions"
import PageHeader from "@/components/shared/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { formatClock, formatClockRange, toMinutes } from "@/lib/clinicTime"
import { getClinicSettings } from "@/services/availability.services"
import { type IClinicSettings } from "@/types/availability.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle, Save } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

type FormValues = Pick<IClinicSettings, "officeStartTime" | "officeEndTime" | "slotDurationMinutes" | "bookingWindowDays">

type RuleTexts = { bothTimes: string; closeAfterOpen: string; perPatientRange: string; perPatientTooLong: string; windowRange: string }

const validate = (values: FormValues, t: RuleTexts): string | null => {
  if (!values.officeStartTime || !values.officeEndTime) return t.bothTimes
  if (toMinutes(values.officeStartTime) >= toMinutes(values.officeEndTime)) return t.closeAfterOpen
  if (!Number.isInteger(values.slotDurationMinutes) || values.slotDurationMinutes < 5 || values.slotDurationMinutes > 240) {
    return t.perPatientRange
  }
  if (values.slotDurationMinutes > toMinutes(values.officeEndTime) - toMinutes(values.officeStartTime)) {
    return t.perPatientTooLong
  }
  if (!Number.isInteger(values.bookingWindowDays) || values.bookingWindowDays < 1 || values.bookingWindowDays > 60) {
    return t.windowRange
  }
  return null
}

const OfficeHoursSettings = () => {
  const tx = useT().doc.officeHours
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["clinic-settings"],
    queryFn: getClinicSettings,
  })
  const saved = data?.data

  const [draft, setDraft] = useState<FormValues | null>(null)
  const values: FormValues | null = draft ?? (saved ? {
    officeStartTime: saved.officeStartTime,
    officeEndTime: saved.officeEndTime,
    slotDurationMinutes: saved.slotDurationMinutes,
    bookingWindowDays: saved.bookingWindowDays,
  } : null)

  const mutation = useMutation({ mutationFn: updateClinicSettingsAction })
  const error = values ? validate(values, tx) : null

  const setField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    if (values) setDraft({ ...values, [field]: value })
  }

  const handleSave = async () => {
    if (!values || error) return
    const result = await mutation.mutateAsync(values)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    queryClient.setQueryData(["clinic-settings"], { ...result, data: result.data.settings })
    await queryClient.invalidateQueries({ queryKey: ["all-doctors-availability"] })
    setDraft(null)
    if (result.data.doctorsOutsideOfficeHours > 0) {
      toast.warning(result.message, { duration: 8000 })
    } else {
      toast.success(tx.updated)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={tx.scheduling}
        title={tx.officeHours}
        description={tx.setWhenClinicOpen}
      />

      {isLoading && <Skeleton className="h-72 w-full max-w-2xl rounded-2xl" />}

      {isError && (
        <Alert variant="destructive" className="max-w-2xl">
          <AlertCircle className="size-4" />
          <AlertTitle>{tx.loadFailed}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => void refetch()}>{tx.tryAgain}</Button>
          </AlertDescription>
        </Alert>
      )}

      {values && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-base">{tx.clinicSchedule}</CardTitle>
            <CardDescription>
              {fmt(tx.currentlyOpen, { range: formatClockRange(saved?.officeStartTime, saved?.officeEndTime), n: saved?.slotDurationMinutes ?? "" })}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="officeStartTime">{tx.opens}</Label>
              <Input
                id="officeStartTime"
                type="time"
                step={300}
                value={values.officeStartTime}
                onChange={(event) => setField("officeStartTime", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="officeEndTime">{tx.closes}</Label>
              <Input
                id="officeEndTime"
                type="time"
                step={300}
                value={values.officeEndTime}
                onChange={(event) => setField("officeEndTime", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slotDurationMinutes">{tx.minutesPerPatient}</Label>
              <Input
                id="slotDurationMinutes"
                type="number"
                min={5}
                max={240}
                step={5}
                value={Number.isNaN(values.slotDurationMinutes) ? "" : values.slotDurationMinutes}
                onChange={(event) => setField("slotDurationMinutes", event.target.valueAsNumber)}
              />
              <p className="text-xs text-muted-foreground">
                {fmt(tx.serialHint, { n: values.slotDurationMinutes || "…" })}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bookingWindowDays">{tx.bookingWindow}</Label>
              <Input
                id="bookingWindowDays"
                type="number"
                min={1}
                max={60}
                value={Number.isNaN(values.bookingWindowDays) ? "" : values.bookingWindowDays}
                onChange={(event) => setField("bookingWindowDays", event.target.valueAsNumber)}
              />
            </div>
            {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}
            {!error && draft && (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                {fmt(tx.newHours, { range: `${formatClock(values.officeStartTime)} – ${formatClock(values.officeEndTime)}` })}
              </p>
            )}
          </CardContent>
          <CardFooter className="gap-2">
            <Button type="button" onClick={() => void handleSave()} disabled={!draft || Boolean(error) || mutation.isPending}>
              <Save className="size-4" />
              {mutation.isPending ? tx.saving : tx.saveOfficeHours}
            </Button>
            {draft && (
              <Button type="button" variant="outline" onClick={() => setDraft(null)} disabled={mutation.isPending}>
                {tx.discard}
              </Button>
            )}
          </CardFooter>
        </Card>
      )}
    </div>
  )
}

export default OfficeHoursSettings
