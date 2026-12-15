import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getT } from "@/i18n/server"
import { type ISpecialty } from "@/types/specialty.types"
import { ArrowRight, ArrowUpRight, Search } from "lucide-react"
import Link from "next/link"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"

const departmentUrl = (title: string) =>
  `/consultation?${new URLSearchParams({ "specialties.specialty.title": title }).toString()}`

/** The hospital's real departments (specialties), each opening its doctors. */
const DepartmentsSection = async ({ specialties }: { specialties: ISpecialty[] }) => {
  const d = (await getT()).home.departments
  const shown = specialties.slice(0, 11)

  return (
    <section className={ui.section.surface} aria-labelledby="departments-heading">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className={ui.eyebrow}>{d.eyebrow}</p>
            <h2 id="departments-heading" className={cn("mt-3", ui.heading)}>{d.title}</h2>
          </div>
          <p className="max-w-md text-muted-foreground lg:justify-self-end">{d.lead}</p>
        </div>

        {shown.length === 0 && <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">{d.empty}</p>}

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((specialty) => (
            <li key={specialty.id}>
              <Link
                href={departmentUrl(specialty.title)}
                className={cn(ui.hoverCard, "flex h-full items-center gap-4 bg-page p-4")}
              >
                <span className={ui.cornerBlob} aria-hidden="true" />
                <Avatar className="relative h-12 w-12 rounded-xl">
                  {specialty.icon && <AvatarImage src={specialty.icon} alt="" loading="lazy" decoding="async" className="object-cover" />}
                  <AvatarFallback className="rounded-xl bg-accent font-semibold text-primary">{specialty.title.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{specialty.title}</span>
                  <span className="flex items-center gap-1 text-xs font-medium text-primary">
                    {d.doctors} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
          <li className={shown.length ? "" : "sm:col-span-2 lg:col-span-4"}>
            <Link
              href="/consultation"
              className="group flex h-full items-center gap-4 rounded-[1.75rem] bg-panel p-4 text-panel-foreground transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20"
            >
              <span className={cn("h-12 w-12", ui.iconTileGradient)}>
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{d.all}</span>
                <span className="block text-xs text-panel-muted">{d.allSub}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-panel-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default DepartmentsSection
