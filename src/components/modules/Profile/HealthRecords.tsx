"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/format"
import { getMe, updateMyPatientProfileAction } from "@/services/profile.services"
import {
  BLOOD_GROUPS,
  formatBloodGroup,
  type IMedicalReport,
  type IPatientHealthData,
} from "@/types/profile.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { FileText, Loader2, Trash2, Upload } from "lucide-react"
import { useRef, useState } from "react"
import { toast } from "sonner"

type HealthForm = Omit<IPatientHealthData, "id" | "dateOfBirth" | "dietaryPreferences" | "mentalHealthHistory" | "immunizationStatus" | "maritalStatus"> & {
  dateOfBirth: string
  dietaryPreferences: string
  mentalHealthHistory: string
  immunizationStatus: string
  maritalStatus: string
}

const BOOLEAN_FIELDS: { key: keyof HealthForm; label: "allergies" | "diabetes" | "smoker" | "pastSurgeries" | "pregnant" | "anxiety" | "depression" }[] = [
  { key: "hasAllergies", label: "allergies" },
  { key: "hasDiabetes", label: "diabetes" },
  { key: "smokingStatus", label: "smoker" },
  { key: "hasPastSurgeries", label: "pastSurgeries" },
  { key: "pregnancyStatus", label: "pregnant" },
  { key: "recentAnxiety", label: "anxiety" },
  { key: "recentDepression", label: "depression" },
]

const toForm = (data?: IPatientHealthData | null): HealthForm => ({
  gender: data?.gender ?? "MALE",
  dateOfBirth: data?.dateOfBirth ? format(new Date(data.dateOfBirth), "yyyy-MM-dd") : "",
  bloodGroup: data?.bloodGroup ?? "O_POSITIVE",
  height: data?.height ?? "",
  weight: data?.weight ?? "",
  hasAllergies: data?.hasAllergies ?? false,
  hasDiabetes: data?.hasDiabetes ?? false,
  smokingStatus: data?.smokingStatus ?? false,
  pregnancyStatus: data?.pregnancyStatus ?? false,
  hasPastSurgeries: data?.hasPastSurgeries ?? false,
  recentAnxiety: data?.recentAnxiety ?? false,
  recentDepression: data?.recentDepression ?? false,
  dietaryPreferences: data?.dietaryPreferences ?? "",
  mentalHealthHistory: data?.mentalHealthHistory ?? "",
  immunizationStatus: data?.immunizationStatus ?? "",
  maritalStatus: data?.maritalStatus ?? "",
})

const HealthDataForm = ({ initial }: { initial?: IPatientHealthData | null }) => {
  const p = useT().profile
  const r = p.records
  const queryClient = useQueryClient()
  const [values, setValues] = useState<HealthForm>(() => toForm(initial))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { mutateAsync, isPending } = useMutation({ mutationFn: updateMyPatientProfileAction })

  const set = <K extends keyof HealthForm>(key: K, value: HealthForm[K]) => setValues((v) => ({ ...v, [key]: value }))

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!values.dateOfBirth) nextErrors.dateOfBirth = r.dobRequired
    if (!values.height.trim()) nextErrors.height = r.heightRequired
    if (!values.weight.trim()) nextErrors.weight = r.weightRequired
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    // Optional text fields are only sent when filled in.
    const optionalText = ["dietaryPreferences", "mentalHealthHistory", "immunizationStatus", "maritalStatus"] as const
    const patientHealthData: Record<string, unknown> = {
      ...values,
      height: values.height.trim(),
      weight: values.weight.trim(),
      dateOfBirth: new Date(`${values.dateOfBirth}T00:00:00`).toISOString(),
    }
    for (const key of optionalText) {
      if (!values[key].trim()) delete patientHealthData[key]
    }

    const formData = new FormData()
    formData.append("data", JSON.stringify({ patientHealthData }))
    const result = await mutateAsync(formData)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(r.saved)
    void queryClient.invalidateQueries({ queryKey: ["me"] })
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <CardHeader>
          <CardTitle className="text-base">{r.dataTitle}</CardTitle>
          <CardDescription>{r.dataLead}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="hd-gender">{r.gender}</Label>
              <Select value={values.gender} onValueChange={(v) => set("gender", v as HealthForm["gender"])}>
                <SelectTrigger id="hd-gender" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">{p.gender.MALE}</SelectItem>
                  <SelectItem value="FEMALE">{p.gender.FEMALE}</SelectItem>
                  <SelectItem value="OTHER">{p.gender.OTHER}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <FormInput id="hd-dob" label={r.dob} type="date" max={format(new Date(), "yyyy-MM-dd")} value={values.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} error={errors.dateOfBirth} />
            <div className="space-y-1.5">
              <Label htmlFor="hd-blood">{r.bloodGroup}</Label>
              <Select value={values.bloodGroup} onValueChange={(v) => set("bloodGroup", v as HealthForm["bloodGroup"])}>
                <SelectTrigger id="hd-blood" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((group) => (
                    <SelectItem key={group} value={group}>{formatBloodGroup(group)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <FormInput id="hd-height" label={r.height} placeholder={r.heightPlaceholder} value={values.height} onChange={(e) => set("height", e.target.value)} error={errors.height} />
            <FormInput id="hd-weight" label={r.weight} placeholder={r.weightPlaceholder} value={values.weight} onChange={(e) => set("weight", e.target.value)} error={errors.weight} />
            <FormInput id="hd-marital" label={r.marital} placeholder={r.optional} value={values.maritalStatus} onChange={(e) => set("maritalStatus", e.target.value)} />
          </div>

          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">{r.conditions}</legend>
            <div className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border bg-muted/30 p-3 sm:p-4 lg:grid-cols-4">
              {BOOLEAN_FIELDS.map(({ key, label }) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox checked={values[key] as boolean} onCheckedChange={(checked) => set(key, checked === true)} />
                  {r[label]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormTextarea id="hd-diet" label={r.diet} rows={2} placeholder={r.optional} value={values.dietaryPreferences} onChange={(e) => set("dietaryPreferences", e.target.value)} />
            <FormTextarea id="hd-immunization" label={r.immunization} rows={2} placeholder={r.optional} value={values.immunizationStatus} onChange={(e) => set("immunizationStatus", e.target.value)} />
            <FormTextarea id="hd-mental" label={r.mental} rows={2} placeholder={r.optional} className="sm:col-span-2" value={values.mentalHealthHistory} onChange={(e) => set("mentalHealthHistory", e.target.value)} />
          </div>
        </CardContent>
        <CardFooter className="justify-end border-t pt-6">
          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {r.save}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

const MAX_REPORTS_PER_UPLOAD = 5

const MedicalReports = ({ reports }: { reports: IMedicalReport[] }) => {
  const p = useT().profile
  const r = p.records
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [deleting, setDeleting] = useState<IMedicalReport | null>(null)
  const { mutateAsync, isPending } = useMutation({ mutationFn: updateMyPatientProfileAction })

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return
    if (files.length > MAX_REPORTS_PER_UPLOAD) {
      toast.error(fmt(r.tooMany, { n: MAX_REPORTS_PER_UPLOAD }))
      return
    }
    const formData = new FormData()
    formData.append("data", JSON.stringify({}))
    Array.from(files).forEach((file) => formData.append("medicalReports", file))

    const result = await mutateAsync(formData)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(files.length === 1 ? r.uploadedOne : fmt(r.uploadedMany, { n: files.length }))
    void queryClient.invalidateQueries({ queryKey: ["me"] })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="space-y-1.5">
          <CardTitle className="text-base">{r.reportsTitle}</CardTitle>
          <CardDescription>{r.reportsLead}</CardDescription>
        </div>
        <Button size="sm" onClick={() => fileRef.current?.click()} disabled={isPending}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {isPending ? r.uploading : r.upload}
        </Button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label={r.uploadLabel}
          onChange={(event) => {
            void handleUpload(event.target.files)
            event.target.value = ""
          }}
        />
      </CardHeader>
      <CardContent>
        {reports.length === 0 ? (
          <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">{r.none}</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center gap-3 p-3">
                <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <a href={`/api/reports/${report.id}`} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-medium hover:underline">
                    {report.reportName}
                  </a>
                  {report.createdAt && <p className="text-xs text-muted-foreground">{fmt(r.uploadedOn, { date: formatDate(report.createdAt) })}</p>}
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => setDeleting(report)} aria-label={fmt(r.deleteLabel, { name: report.reportName })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <ConfirmActionDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={r.deleteTitle}
        description={fmt(r.deleteBody, { name: deleting?.reportName ?? "" })}
        confirmLabel={r.delete}
        pendingLabel={r.deleting}
        destructive
        action={async () => {
          const formData = new FormData()
          formData.append("data", JSON.stringify({ medicalReports: [{ shouldDelete: true, reportId: deleting!.id }] }))
          const result = await updateMyPatientProfileAction(formData)
          return result.success ? { success: true as const, message: r.deleted } : result
        }}
        invalidateKeys={[["me"]]}
        successMessage={r.deleted}
      />
    </Card>
  )
}

const HealthRecords = () => {
  const p = useT().profile
  const r = p.records
  const { data: response, isLoading, error } = useQuery({ queryKey: ["me"], queryFn: getMe })
  const patient = response?.data?.patient

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={r.title} description={r.lead} />
      {isLoading && <Skeleton className="h-96 rounded-xl" />}
      {(error || (!isLoading && !patient)) && <QueryError />}
      {patient && (
        <>
          <HealthDataForm key={patient.patientHealthData?.id ?? "new"} initial={patient.patientHealthData} />
          <MedicalReports reports={patient.medicalReports ?? []} />
        </>
      )}
    </div>
  )
}

export default HealthRecords
