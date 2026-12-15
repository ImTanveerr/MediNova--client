import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import {
  ArrowRight, BarChart3, Bell, Building2, ClipboardList, FileText, FolderHeart, HeartPulse, LayoutGrid, ListOrdered, ShieldCheck, Stethoscope, Wallet,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"

type Column = { icon: LucideIcon; eyebrow: string; title: string; points: { icon: LucideIcon; text: string }[]; cta?: boolean }

/** What the platform does for each group that uses it — same card style and hover as "Why MediNova". */
const AudienceSection = async () => {
  const a = (await getT()).home.audience
  const columns: Column[] = [
    {
      icon: HeartPulse, eyebrow: a.patientsEyebrow, title: a.patientsTitle, cta: true,
      points: [{ icon: LayoutGrid, text: a.p1 }, { icon: FileText, text: a.p2 }, { icon: Bell, text: a.p3 }],
    },
    {
      icon: Stethoscope, eyebrow: a.doctorsEyebrow, title: a.doctorsTitle,
      points: [{ icon: ListOrdered, text: a.d1 }, { icon: ClipboardList, text: a.d2 }, { icon: FolderHeart, text: a.d3 }],
    },
    {
      icon: ShieldCheck, eyebrow: a.adminEyebrow, title: a.adminTitle,
      points: [{ icon: Building2, text: a.a1 }, { icon: Wallet, text: a.a2 }, { icon: BarChart3, text: a.a3 }],
    },
  ]

  return (
    <section className={cn(ui.section.surface, "relative isolate overflow-hidden")} aria-label={a.label}>
      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[26rem] w-[26rem] rounded-full bg-primary/10 blur-[110px]" aria-hidden="true" />

      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
        {columns.map(({ icon: Icon, eyebrow, title, points, cta }) => (
          <div
            key={eyebrow}
            className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-page p-7 ring-1 ring-border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/10 hover:ring-primary/40 sm:p-8"
          >
            <span
              className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/10 transition-transform duration-500 group-hover:scale-150"
              aria-hidden="true"
            />

            <span className={cn("h-12 w-12", ui.iconTileGradient)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
            <h2 className="relative mt-2 text-2xl font-bold tracking-tight text-ink">{title}</h2>

            <ul className="relative mt-6 flex-1 space-y-3">
              {points.map(({ icon: PointIcon, text }) => (
                <li key={text} className="flex items-start gap-3 rounded-2xl p-2 transition-colors hover:bg-card">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <PointIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</span>
                </li>
              ))}
            </ul>

            {cta && (
              <div className="relative mt-7">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="/consultation">
                    {a.patientsCta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-6xl text-sm text-muted-foreground">{a.staffNote}</p>
    </section>
  )
}

export default AudienceSection
