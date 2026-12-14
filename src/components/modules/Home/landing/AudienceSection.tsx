import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { cn } from "@/lib/utils"
import { ui } from "@/lib/theme"
import {
  ArrowRight, BarChart3, Bell, Building2, ClipboardList, FileText, FolderHeart, LayoutGrid, ListOrdered, Wallet, type LucideIcon,
} from "lucide-react"
import Link from "next/link"

type Column = { eyebrow: string; title: string; points: { icon: LucideIcon; text: string }[]; dark?: boolean }

/** What the platform does for each group that uses it. */
const AudienceSection = async () => {
  const a = (await getT()).home.audience
  const columns: Column[] = [
    {
      eyebrow: a.patientsEyebrow, title: a.patientsTitle, dark: true,
      points: [{ icon: LayoutGrid, text: a.p1 }, { icon: FileText, text: a.p2 }, { icon: Bell, text: a.p3 }],
    },
    {
      eyebrow: a.doctorsEyebrow, title: a.doctorsTitle,
      points: [{ icon: ListOrdered, text: a.d1 }, { icon: ClipboardList, text: a.d2 }, { icon: FolderHeart, text: a.d3 }],
    },
    {
      eyebrow: a.adminEyebrow, title: a.adminTitle,
      points: [{ icon: Building2, text: a.a1 }, { icon: Wallet, text: a.a2 }, { icon: BarChart3, text: a.a3 }],
    },
  ]

  return (
    <section className={ui.section.surface} aria-label={a.label}>
      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
        {columns.map((column) => (
          <div
            key={column.eyebrow}
            className={cn(
              "flex flex-col rounded-[2rem] p-6 sm:p-8",
              column.dark ? "bg-panel text-panel-foreground" : "border border-border bg-page text-ink",
            )}
          >
            <p className={cn("text-sm font-semibold uppercase tracking-[0.2em]", column.dark ? "text-panel-muted" : "text-primary")}>{column.eyebrow}</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{column.title}</h2>
            <ul className="mt-6 flex-1 space-y-4">
              {column.points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", column.dark ? "bg-white/15" : "bg-card text-primary shadow-sm")}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className={cn("pt-1.5", column.dark ? "text-panel-muted" : "text-muted-foreground")}>{text}</span>
                </li>
              ))}
            </ul>
            {column.dark && (
              <div className="mt-8">
                <Button asChild size="lg" className="rounded-full bg-card text-primary hover:bg-accent">
                  <Link href="/consultation">
                    {a.patientsCta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mx-auto mt-5 max-w-6xl text-sm text-muted-foreground">{a.staffNote}</p>
    </section>
  )
}

export default AudienceSection
