import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { BRAND } from "@/lib/brand"
import { ArrowRight, Phone, Siren } from "lucide-react"
import Link from "next/link"

const HOTLINE = BRAND.phone

const FinalCta = async ({ isLoggedIn }: { isLoggedIn: boolean }) => {
  const t = await getT()
  const c = t.home.cta
  const u = t.home.utility
  return (
    <section className="bg-page px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="relative isolate mx-auto grid max-w-6xl gap-10 overflow-hidden rounded-[2rem] bg-panel px-6 py-12 text-panel-foreground sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:px-14 lg:py-16">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute -right-10 -top-10 -z-10 h-72 w-72 text-white/[0.04]" fill="currentColor" aria-hidden="true">
          <path d="M9.5 3.5h4v6h6v4h-6v6h-4v-6h-6v-4h6z" />
        </svg>
        <div className="space-y-5">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {c.titleTop}
            <br />
            <span className="text-panel-accent">{c.titleAccent}</span>
          </h2>
          <p className="max-w-lg text-lg text-panel-muted">{c.lead}</p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full bg-panel-accent px-7 text-panel hover:bg-panel-accent">
              <Link href="/consultation">
                {c.findDoctor} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            {!isLoggedIn && (
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/30 bg-transparent px-7 text-panel-foreground hover:bg-white/10 hover:text-panel-foreground">
                <Link href="/register">{c.createAccount}</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <a href="tel:999" className="flex items-center gap-4 rounded-2xl bg-panel-danger/15 p-5 ring-1 ring-panel-danger/30 transition-colors hover:bg-panel-danger/25">
            <Siren className="h-6 w-6 shrink-0 text-panel-danger" aria-hidden="true" />
            <span className="text-lg font-semibold">{u.emergency}</span>
          </a>
          <a href={`tel:${HOTLINE.replace(/[^+\d]/g, "")}`} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 transition-colors hover:bg-white/[0.12]">
            <Phone className="h-6 w-6 shrink-0 text-panel-accent" aria-hidden="true" />
            <span>
              <span className="block text-xs uppercase tracking-wider text-panel-muted">{u.hotline}</span>
              <span className="text-lg font-semibold tabular-nums">{HOTLINE}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default FinalCta
