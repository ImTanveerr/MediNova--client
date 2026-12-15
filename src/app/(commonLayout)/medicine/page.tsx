import { ui } from "@/lib/theme"
import AddToCartButton from "@/components/modules/Medicine/AddToCartButton"
import CartBar from "@/components/modules/Medicine/CartBar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getPublicMedicines } from "@/services/medicine.services"
import { MEDICINE_FORMS, type MedicineForm } from "@/types/medicine.types"
import { FileText, Search, Truck, Wallet } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return (await getT()).medicine.meta
}

type Params = { search?: string; form?: string; page?: string }

const href = (params: Params) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][])
  return `/medicine${q.size ? `?${q}` : ""}`
}

const MedicinePage = async ({ searchParams }: { searchParams: Promise<Params> }) => {
  const params = await searchParams
  const form = MEDICINE_FORMS.includes(params.form as MedicineForm) ? (params.form as MedicineForm) : undefined
  const page = Math.max(1, Number(params.page) || 1)
  const [result, t] = await Promise.all([getPublicMedicines({ search: params.search?.trim(), form, page, limit: 24 }), getT()])
  const m = t.medicine

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <header className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">{m.eyebrow}</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{m.title}</h1>
          <p className="text-lg text-muted-foreground">{m.lead}</p>
        </div>
        <ul className="grid gap-2 text-sm text-ink">
          <li className="flex gap-2"><FileText className="size-4 shrink-0 text-primary" aria-hidden="true" /> {m.point1}</li>
          <li className="flex gap-2"><Truck className="size-4 shrink-0 text-primary" aria-hidden="true" /> {m.point2}</li>
          <li className="flex gap-2"><Wallet className="size-4 shrink-0 text-primary" aria-hidden="true" /> {m.point3}</li>
        </ul>
      </header>

      <form action="/medicine" className="flex flex-wrap gap-2" role="search">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input name="search" defaultValue={params.search ?? ""} placeholder={m.search} aria-label={m.searchLabel} className="h-11 pl-9" />
        </div>
        {form && <input type="hidden" name="form" value={form} />}
        <Button type="submit" className="h-11">{m.searchButton}</Button>
      </form>

      <nav aria-label={m.filter} className="flex flex-wrap gap-1.5">
        {[undefined, ...MEDICINE_FORMS].map((f) => (
          <Link
            key={f ?? "all"}
            href={href({ search: params.search, form: f })}
            aria-current={form === f ? "page" : undefined}
            className={cn("rounded-full border px-3 py-1 text-sm transition-colors", form === f ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}
          >
            {f ? m.forms[f] : m.all}
          </Link>
        ))}
      </nav>

      {result === null ? (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">{m.loadFailed}</p>
      ) : result.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">{params.search || form ? m.noMatch : m.settingUp}</p>
          {(params.search || form) && <Link href="/medicine" className="mt-2 inline-block text-sm text-primary underline">{m.clearSearch}</Link>}
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">{result.meta.total === 1 ? m.countOne : fmt(m.count, { n: result.meta.total })}</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((med) => (
              <li key={med.id} className={cn(ui.hoverCard, "flex flex-col rounded-2xl p-5")}>
                <span className={ui.cornerBlob} aria-hidden="true" />
                <div className="relative flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-semibold">{med.name} {med.strength && <span className="font-normal text-muted-foreground">{med.strength}</span>}</h2>
                    <p className="text-sm text-muted-foreground">{med.genericName} · {m.forms[med.form]}</p>
                    {med.manufacturer && <p className="text-xs text-muted-foreground">{med.manufacturer}</p>}
                  </div>
                  {med.requiresPrescription && <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">Rx</span>}
                </div>
                <div className="relative mt-auto flex items-end justify-between gap-2 pt-4">
                  <p><span className="text-lg font-bold tabular-nums">{formatCurrency(med.unitPrice)}</span> <span className="text-xs text-muted-foreground">{m.units[med.form]}</span></p>
                  <AddToCartButton medicine={med} />
                </div>
              </li>
            ))}
          </ul>
          {result.meta.totalPages > 1 && (
            <nav aria-label={m.pages} className="flex items-center justify-center gap-2">
              {page > 1 && <Button asChild variant="outline" size="sm"><Link href={href({ ...params, form, page: String(page - 1) })}>{m.previous}</Link></Button>}
              <span className="text-sm text-muted-foreground">{fmt(m.pageOf, { page, total: result.meta.totalPages })}</span>
              {page < result.meta.totalPages && <Button asChild variant="outline" size="sm"><Link href={href({ ...params, form, page: String(page + 1) })}>{m.next}</Link></Button>}
            </nav>
          )}
          <p className="text-xs text-muted-foreground"><strong>Rx</strong> {m.rxNote}</p>
        </>
      )}
      <CartBar />
    </div>
  )
}

export default MedicinePage
