import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { ArrowDown, CalendarDays, FileHeart, FlaskConical, Stethoscope, type LucideIcon } from "lucide-react"

/** The patient journey: four equal cards on a zigzag arrow path. */
const StepsSection = async () => {
  const j = (await getT()).home.journey
  const steps: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: CalendarDays, title: j.s1Title, text: j.s1 },
    { icon: Stethoscope, title: j.s2Title, text: j.s2 },
    { icon: FlaskConical, title: j.s3Title, text: j.s3 },
    { icon: FileHeart, title: j.s4Title, text: j.s4 },
  ]

  return (
    <section className={cn(ui.section.page, "relative isolate overflow-hidden")} aria-labelledby="steps-heading">
      {/* soft backdrop: a teal glow and a faint dot grid */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[28rem] w-[60rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/10 blur-[110px]" />
        <svg className="absolute inset-0 h-full w-full text-ink/[0.06] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]">
          <defs>
            <pattern id="journey-dots" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#journey-dots)" />
        </svg>
      </div>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className={ui.eyebrow}>{j.eyebrow}</p>
          <h2 id="steps-heading" className={cn("mt-3", ui.heading)}>{j.title}</h2>
          <p className={cn("mt-4", ui.lead)}>{j.lead}</p>
        </div>

        <ol className="mt-16 grid gap-y-4 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-12 lg:pb-20">
          {steps.map(({ icon: Icon, title, text }, index) => {
            const last = index === steps.length - 1
            const low = index % 2 === 0 // zigzag on desktop: 1 low, 2 high, 3 low, 4 high
            return (
              <li key={title} className={cn("group relative flex flex-col", low && "lg:translate-y-20")}>
                {/* desktop arrow to the next step: up from a low card, down from a high one */}
                {!last && (
                  <svg
                    className={cn("absolute left-full z-10 hidden h-24 w-12 text-primary lg:block", low ? "top-[calc(50%-5.5rem)]" : "top-[calc(50%-0.5rem)]")}
                    viewBox="0 0 48 96"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d={low ? "M2 88 C 24 88, 22 8, 40 8" : "M2 8 C 24 8, 22 88, 40 88"}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="4 5"
                      strokeLinecap="round"
                      className="journey-flow"
                    />
                    <circle cx="2" cy={low ? 88 : 8} r="3" fill="currentColor" />
                    <path d={low ? "M34 2 L44 8 L35 14" : "M34 82 L44 88 L35 94"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}

                <div className="relative flex flex-1 flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-card to-card/80 p-6 shadow-sm ring-1 ring-border backdrop-blur transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl group-hover:shadow-primary/15 group-hover:ring-primary/40">
                  {/* accent bar that fills on hover */}
                  <span className="absolute inset-x-8 top-0 h-1 origin-left scale-x-[0.3] rounded-b-full bg-gradient-to-r from-brand-400 to-primary transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
                  <span
                    className="pointer-events-none absolute -right-2 -top-5 bg-gradient-to-b from-primary/15 to-transparent bg-clip-text text-[6.5rem] font-black leading-none tabular-nums text-transparent"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-foreground">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold leading-snug text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>

                {/* phone arrow down to the next step */}
                {!last && (
                  <span className="flex justify-center pt-4 text-primary sm:hidden" aria-hidden="true">
                    <ArrowDown className="h-5 w-5" />
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export default StepsSection
