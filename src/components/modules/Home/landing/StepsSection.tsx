import { getT } from "@/i18n/server"
import { CalendarDays, FileHeart, FlaskConical, Stethoscope } from "lucide-react"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"

/** The patient journey as a numbered timeline. */
const StepsSection = async () => {
  const j = (await getT()).home.journey
  const steps = [
    { icon: CalendarDays, title: j.s1Title, text: j.s1 },
    { icon: Stethoscope, title: j.s2Title, text: j.s2 },
    { icon: FlaskConical, title: j.s3Title, text: j.s3 },
    { icon: FileHeart, title: j.s4Title, text: j.s4 },
  ]
  return (
    <section className={ui.section.page} aria-labelledby="steps-heading">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className={ui.eyebrow}>{j.eyebrow}</p>
          <h2 id="steps-heading" className={cn("mt-3", ui.heading)}>{j.title}</h2>
          <p className="mt-4 text-muted-foreground">{j.lead}</p>
        </div>

        <ol className="relative mt-12 grid gap-10 lg:grid-cols-4 lg:gap-6">
          {/* connecting line */}
          <span className="absolute left-6 top-6 hidden h-0.5 w-[calc(100%-3rem)] bg-gradient-to-r from-primary via-primary/40 to-border lg:block" aria-hidden="true" />
          <span className="absolute bottom-6 left-6 top-6 w-0.5 bg-gradient-to-b from-primary via-primary/40 to-border lg:hidden" aria-hidden="true" />
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative flex gap-5 lg:block">
              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-page bg-panel text-panel-foreground shadow-md">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="lg:mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">0{index + 1}</p>
                <h3 className="mt-1 text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default StepsSection
