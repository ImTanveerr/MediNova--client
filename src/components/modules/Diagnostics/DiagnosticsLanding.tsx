import { cn } from "@/lib/utils"
import { type IPublicDiagnosticTest } from "@/types/diagnostic.types"
import { ClipboardList, CreditCard, Droplets, FileHeart, FlaskConical, Info, Moon, ScanLine, Stethoscope, Ticket } from "lucide-react"
import TestCatalog from "./TestCatalog"
import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"

/** `tests` is the live price list; null when it couldn't be loaded. */
const DiagnosticsLanding = async ({ tests }: { tests: IPublicDiagnosticTest[] | null }) => {
  const d = (await getT()).diagnostics
  const steps = [
    { icon: Stethoscope, title: d.s1Title, text: d.s1 },
    { icon: CreditCard, title: d.s2Title, text: d.s2 },
    { icon: Ticket, title: d.s3Title, text: d.s3 },
    { icon: FileHeart, title: d.s4Title, text: d.s4 },
  ]
  const tips = [
    { icon: Moon, title: d.t1Title, text: d.t1 },
    { icon: Droplets, title: d.t2Title, text: d.t2 },
    { icon: ScanLine, title: d.t3Title, text: d.t3 },
    { icon: ClipboardList, title: d.t4Title, text: d.t4 },
  ]
  const faq = [
    { q: d.q1, a: d.a1 },
    { q: d.q2, a: d.a2 },
    { q: d.q3, a: d.a3 },
    { q: d.q4, a: d.a4 },
    { q: d.q5, a: d.a5 },
  ]
  return (
  <>
    {/* How it works */}
    <section className={ui.section.surface} aria-labelledby="dx-steps">
      <div className="mx-auto max-w-6xl">
        <p className={ui.eyebrow}>{d.eyebrow}</p>
        <h1 id="dx-steps" className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {d.title}
        </h1>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className={cn(ui.hoverCard, "bg-page p-6")}>
              <span className={ui.cornerBlob} aria-hidden="true" />
              <span className="pointer-events-none absolute -right-1 -top-5 bg-gradient-to-b from-primary/15 to-transparent bg-clip-text font-mono text-[6rem] font-bold leading-none text-transparent" aria-hidden="true">
                {i + 1}
              </span>
              <span className={cn("h-11 w-11", ui.iconTileGradient)}>
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="relative mt-5 font-semibold text-ink">{title}</h2>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Catalog */}
    <section id="tests" className="scroll-mt-20 bg-accent/60 px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24" aria-labelledby="dx-catalog">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className={ui.eyebrow}>{d.catalogEyebrow}</p>
            <h2 id="dx-catalog" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{d.catalogTitle}</h2>
          </div>
          <p className="inline-flex max-w-sm items-start gap-2 rounded-2xl bg-card px-4 py-3 text-sm text-muted-foreground ring-1 ring-border">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {d.priceNote}
          </p>
        </div>
        {tests && tests.length > 0 ? (
          <TestCatalog tests={tests} />
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <FlaskConical className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-3 font-medium text-ink">
              {tests ? d.preparing : d.loadFailed}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {tests ? d.preparingHint : d.loadFailedHint}
            </p>
          </div>
        )}
      </div>
    </section>

    {/* Preparation + FAQ */}
    <section className={ui.section.surface} aria-labelledby="dx-prep">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
        <div>
          <p className={ui.eyebrow}>{d.prepEyebrow}</p>
          <h2 id="dx-prep" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{d.prepTitle}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {tips.map(({ icon: Icon, title, text }) => (
              <li key={title} className={cn(ui.hoverCard, "bg-page p-5")}>
                <span className={ui.cornerBlob} aria-hidden="true" />
                <span className={cn("h-10 w-10 rounded-xl", ui.iconTileGradient)}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="relative mt-4 font-semibold text-ink">{title}</h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={ui.eyebrow}>{d.faqEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{d.faqTitle}</h2>
          <div className="mt-8 space-y-3">
            {faq.map(({ q, a }) => (
              <details key={q} className="group rounded-2xl bg-card px-5 py-4 ring-1 ring-border transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:ring-primary/40 open:ring-primary/40 sm:px-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
                  {q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-all group-open:rotate-45 group-open:bg-primary group-open:text-primary-foreground">+</span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>

  </>
  )
}

export default DiagnosticsLanding
