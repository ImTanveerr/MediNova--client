"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"
import { addBedsAction, createWardAction, getWards, updateWardAction } from "@/services/hospital.services"
import { type IWard } from "@/types/hospital.types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

const AddBeds = ({ ward }: { ward: IWard }) => {
  const s = useT().hospital.beds.setup
  const queryClient = useQueryClient()
  const [labels, setLabels] = useState("")
  const [prefix, setPrefix] = useState("")
  const [count, setCount] = useState("")
  const [saving, setSaving] = useState(false)

  const generate = () => {
    const n = Math.min(100, Math.max(1, Number(count) || 0))
    const start = ward.beds.length + 1
    setLabels(Array.from({ length: n }, (_, i) => `${prefix.trim() || "B"}-${start + i}`).join(", "))
  }

  const submit = async () => {
    const list = labels.split(",").map((l) => l.trim()).filter(Boolean)
    if (!list.length) return
    setSaving(true)
    const result = await addBedsAction(ward.id, list)
    setSaving(false)
    if (!result.success) return void toast.error(result.message)
    const { added, skipped } = result.data
    toast.success([fmt(s.bedsAdded, { added }), skipped ? fmt(s.bedsSkipped, { skipped }) : ""].filter(Boolean).join(" · "))
    setLabels("")
    void queryClient.invalidateQueries({ queryKey: ["wards"] })
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
  }

  return (
    <div className="space-y-2 rounded-xl bg-muted/40 p-3">
      <Label htmlFor={`beds-${ward.id}`}>{s.bedLabels}</Label>
      <Input id={`beds-${ward.id}`} value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="A-1, A-2, A-3" />
      <p className="text-xs text-muted-foreground">{s.bedLabelsHint}</p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-28 space-y-1">
          <Label htmlFor={`prefix-${ward.id}`} className="text-xs">{s.prefix}</Label>
          <Input id={`prefix-${ward.id}`} value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="A" maxLength={10} />
        </div>
        <div className="w-24 space-y-1">
          <Label htmlFor={`count-${ward.id}`} className="text-xs">{s.count}</Label>
          <Input id={`count-${ward.id}`} type="number" min={1} max={100} value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
        <Button type="button" variant="outline" size="sm" onClick={generate} disabled={!count}>{s.generate}</Button>
        <Button type="button" size="sm" onClick={() => void submit()} disabled={saving || !labels.trim()}>
          {saving && <Loader2 className="size-4 animate-spin" />} {s.addBeds}
        </Button>
      </div>
    </div>
  )
}

/** Admins: add wards, add beds to them, close a ward. */
const WardSetup = () => {
  const t = useT().hospital
  const s = t.beds.setup
  const queryClient = useQueryClient()
  const { data } = useQuery({ queryKey: ["wards"], queryFn: getWards })
  const [name, setName] = useState("")
  const [floor, setFloor] = useState("")
  const [rate, setRate] = useState("")
  const [saving, setSaving] = useState(false)

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["wards"] })
    void queryClient.invalidateQueries({ queryKey: ["bed-board"] })
  }

  const create = async () => {
    setSaving(true)
    const result = await createWardAction({ name: name.trim(), floor: floor.trim() || null, dailyRate: Number(rate) || 0 })
    setSaving(false)
    if (!result.success) return void toast.error(result.message)
    toast.success(s.created)
    setName("")
    setFloor("")
    setRate("")
    refresh()
  }

  const toggle = async (ward: IWard) => {
    const result = await updateWardAction(ward.id, { isActive: !ward.isActive })
    if (!result.success) return void toast.error(result.message)
    toast.success(t.common.saved)
    refresh()
  }

  return (
    <section aria-labelledby="ward-setup" className="space-y-4 rounded-3xl border border-dashed p-4 sm:p-5">
      <h2 id="ward-setup" className="text-lg font-semibold">{s.title}</h2>

      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <div className="space-y-1">
          <Label htmlFor="ward-name">{s.wardName}</Label>
          <Input id="ward-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={s.wardNamePlaceholder} maxLength={60} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ward-floor">{s.floor}</Label>
          <Input id="ward-floor" value={floor} onChange={(e) => setFloor(e.target.value)} maxLength={30} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ward-rate">{s.dailyRate}</Label>
          <Input id="ward-rate" type="number" min={0} value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <Button onClick={() => void create()} disabled={saving || name.trim().length < 2}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} {s.addWard}
        </Button>
      </div>

      <ul className="space-y-3">
        {(data?.data ?? []).map((ward) => (
          <li key={ward.id} className="space-y-3 rounded-2xl border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">
                {ward.name} <span className="text-sm text-muted-foreground">· {ward.beds.length}</span>
                {!ward.isActive && <Badge variant="secondary" className="ml-2">{s.closed}</Badge>}
              </p>
              <Button size="sm" variant="outline" onClick={() => void toggle(ward)}>{ward.isActive ? s.close : s.reopen}</Button>
            </div>
            {ward.isActive && <AddBeds ward={ward} />}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default WardSetup
