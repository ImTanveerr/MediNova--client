"use client"

import { Button } from "@/components/ui/button"
import { useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { getMyFamily } from "@/services/family.services"
import { useQuery } from "@tanstack/react-query"
import { Check, UserPlus, UserRound } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import FamilyMemberFormDialog from "./FamilyMemberFormDialog"

/** Booking step: the account holder ("me", value null) or one of their family members. */
const WhoIsVisitFor = ({ value, onChange, disabled }: { value: string | null; onChange: (id: string | null) => void; disabled?: boolean }) => {
  const all = useT().family
  const t = all.booking
  const [adding, setAdding] = useState(false)
  const { data } = useQuery({ queryKey: ["family"], queryFn: getMyFamily })
  const members = data?.data ?? []

  const options = [
    { id: null, name: t.me, hint: t.meHint },
    ...members.map((m) => ({ id: m.id as string | null, name: m.name, hint: all.relation[m.relation] })),
  ]

  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="sr-only">{t.whoTitle}</legend>
      <div role="radiogroup" aria-label={t.whoTitle} className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const selected = value === option.id
          return (
            <button
              key={option.id ?? "me"}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40 hover:bg-muted/50",
              )}
            >
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {selected ? <Check className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{option.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{option.hint}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setAdding(true)}>
          <UserPlus className="h-3.5 w-3.5" />
          {t.addMember}
        </Button>
        {members.length > 0 && (
          <Button asChild size="sm" variant="ghost" className="text-muted-foreground">
            <Link href="/dashboard/family">{t.manage}</Link>
          </Button>
        )}
      </div>
      <FamilyMemberFormDialog open={adding} onOpenChange={setAdding} onSaved={(member) => onChange(member.id)} />
    </fieldset>
  )
}

export default WhoIsVisitFor
