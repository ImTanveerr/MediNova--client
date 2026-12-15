"use client"

import { FormInput } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { addFamilyMemberAction, updateFamilyMemberAction } from "@/services/family.services"
import { type FamilyRelation, type Gender, type IFamilyMember } from "@/types/appointment.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export const RELATIONS: FamilyRelation[] = ["CHILD", "PARENT", "SPOUSE", "SIBLING", "OTHER"]
const GENDERS: Gender[] = ["MALE", "FEMALE", "OTHER"]
const NO_GENDER = "none"

/** Today in the clinic's calendar, for the date-of-birth limit. */
const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date())

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit this member; add a new one when null. */
  member?: IFamilyMember | null
  /** Called with the saved member (e.g. to select them right away while booking). */
  onSaved?: (member: IFamilyMember) => void
}

const FamilyMemberFormDialog = ({ open, onOpenChange, member, onSaved }: Props) => {
  const all = useT().family
  const t = all.form
  const queryClient = useQueryClient()
  const [name, setName] = useState("")
  const [relation, setRelation] = useState<FamilyRelation | "">("")
  const [dob, setDob] = useState("")
  const [gender, setGender] = useState<Gender | typeof NO_GENDER>(NO_GENDER)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)

  const key = open ? (member?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setName(member?.name ?? "")
    setRelation(member?.relation ?? "")
    setDob(member?.dateOfBirth ? member.dateOfBirth.slice(0, 10) : "")
    setGender(member?.gender ?? NO_GENDER)
    setErrors({})
  }

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        relation: relation as FamilyRelation,
        dateOfBirth: dob || null,
        gender: gender === NO_GENDER ? null : gender,
      }
      return member ? updateFamilyMemberAction(member.id, payload) : addFamilyMemberAction(payload)
    },
  })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = t.nameRequired
    if (!relation) next.relation = t.relationRequired
    if (dob && dob > todayKey()) next.dob = t.dobFuture
    setErrors(next)
    if (Object.keys(next).length) return

    const result = await mutateAsync()
    if (!result.success) return void toast.error(result.message)
    toast.success(member ? t.updated : t.added)
    void queryClient.invalidateQueries({ queryKey: ["family"] })
    onSaved?.(result.data)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{member ? fmt(t.editTitle, { name: member.name }) : t.addTitle}</DialogTitle>
            <DialogDescription>{t.lead}</DialogDescription>
          </DialogHeader>

          <FormInput id="family-name" label={t.name} placeholder={t.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" maxLength={80} />

          <div className="space-y-1.5">
            <Label htmlFor="family-relation" className={errors.relation ? "text-destructive" : undefined}>{t.relation}</Label>
            <Select value={relation} onValueChange={(v) => setRelation(v as FamilyRelation)}>
              <SelectTrigger id="family-relation" className="w-full" aria-invalid={!!errors.relation}>
                <SelectValue placeholder={t.chooseRelation} />
              </SelectTrigger>
              <SelectContent>
                {RELATIONS.map((r) => (
                  <SelectItem key={r} value={r}>{all.relation[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.relation && <p role="alert" className="text-sm text-destructive">{errors.relation}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput id="family-dob" type="date" label={t.dob} value={dob} max={todayKey()} onChange={(e) => setDob(e.target.value)} error={errors.dob} />
            <div className="space-y-1.5">
              <Label htmlFor="family-gender">{t.gender}</Label>
              <Select value={gender} onValueChange={(v) => setGender(v as Gender | typeof NO_GENDER)}>
                <SelectTrigger id="family-gender" className="w-full">
                  <SelectValue placeholder={t.chooseGender} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_GENDER}>{t.notSet}</SelectItem>
                  {GENDERS.map((g) => (
                    <SelectItem key={g} value={g}>{all.gender[g]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>{t.cancel}</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? t.saving : t.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default FamilyMemberFormDialog
