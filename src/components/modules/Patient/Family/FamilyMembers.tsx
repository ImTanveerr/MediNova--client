"use client"

import ConfirmActionDialog from "@/components/shared/ConfirmActionDialog"
import PageHeader from "@/components/shared/PageHeader"
import { QueryError } from "@/components/shared/QueryStatus"
import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { getMyFamily, removeFamilyMemberAction } from "@/services/family.services"
import { type IFamilyMember } from "@/types/appointment.types"
import { useQuery } from "@tanstack/react-query"
import { Baby, HeartHandshake, Loader2, Pencil, Trash2, UserPlus, UserRound, Users } from "lucide-react"
import { useState } from "react"
import FamilyMemberFormDialog from "./FamilyMemberFormDialog"

/** Same limit as the API. */
const MAX_MEMBERS = 10

const RELATION_ICON = { CHILD: Baby, PARENT: UserRound, SPOUSE: HeartHandshake, SIBLING: Users, OTHER: UserRound } as const

/** Whole years between a date of birth and today. */
const ageOf = (dob: string) => {
  const birth = new Date(dob)
  const now = new Date()
  let years = now.getUTCFullYear() - birth.getUTCFullYear()
  if (now.getUTCMonth() < birth.getUTCMonth() || (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate())) years--
  return Math.max(0, years)
}

const FamilyMembers = () => {
  const all = useT().family
  const t = all.page
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<IFamilyMember | null>(null)
  const [removing, setRemoving] = useState<IFamilyMember | null>(null)
  const { data, isLoading, error } = useQuery({ queryKey: ["family"], queryFn: getMyFamily })
  const members = data?.data ?? []
  const atLimit = members.length >= MAX_MEMBERS

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.title}
        description={t.lead}
        action={
          <Button onClick={openAdd} disabled={atLimit}>
            <UserPlus className="h-4 w-4" />
            {t.add}
          </Button>
        }
      />
      {atLimit && <p className="-mt-3 text-sm text-muted-foreground">{fmt(t.max, { n: MAX_MEMBERS })}</p>}

      {error ? (
        <QueryError />
      ) : isLoading ? (
        <div className="flex items-center gap-2 rounded-2xl border p-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Users className="h-6 w-6" />
          </span>
          <p className="mt-4 font-semibold">{t.emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.emptyHint}</p>
          <Button className="mt-5" onClick={openAdd}>
            <UserPlus className="h-4 w-4" />
            {t.add}
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => {
            const Icon = RELATION_ICON[member.relation]
            const age = member.dateOfBirth ? ageOf(member.dateOfBirth) : null
            const visits = member.visitCount ?? 0
            return (
              <li key={member.id} className={cn(ui.hoverCard, "p-5")}>
                <span className={ui.cornerBlob} aria-hidden />
                <div className="flex items-start gap-4">
                  <span className={cn(ui.iconTileGradient, "h-12 w-12")}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{member.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {all.relation[member.relation]}
                      {age !== null && ` · ${age < 1 ? t.ageUnderOne : fmt(t.age, { n: age })}`}
                      {member.gender && ` · ${all.gender[member.gender]}`}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {visits === 0 ? t.noVisits : visits === 1 ? t.visitsOne : fmt(t.visits, { n: visits })}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => { setEditing(member); setFormOpen(true) }}>
                    <Pencil className="h-3.5 w-3.5" />
                    {t.edit}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setRemoving(member)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.remove}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <FamilyMemberFormDialog open={formOpen} onOpenChange={setFormOpen} member={editing} />
      <ConfirmActionDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={fmt(t.removeTitle, { name: removing?.name ?? "" })}
        description={t.removeBody}
        confirmLabel={t.remove}
        pendingLabel={t.removing}
        destructive
        action={() => removeFamilyMemberAction(removing!.id)}
        invalidateKeys={[["family"]]}
        successMessage={t.removed}
      />
    </div>
  )
}

export default FamilyMembers
