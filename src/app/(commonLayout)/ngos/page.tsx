import NgoInquiryForm from "@/components/modules/Ngo/NgoInquiryForm"
import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { ArrowDown, FlaskConical, HandHeart, Route, ShieldCheck, Stethoscope, Tent } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

export async function generateMetadata(): Promise<Metadata> {
  return (await getT()).ngo.meta
}

const OFFER_ICONS = [Stethoscope, Tent, FlaskConical, Route]

const NgosPage = async () => {
  const n = (await getT()).ngo

  return (
    <div className="bg-page">
      {/* Intro */}
      <section className="relative isolate overflow-hidden px-4 pb-14 pt-14 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" aria-hidden />
        <div className={cn(ui.container, "max-w-3xl space-y-5 text-center")}>
          <span className={cn("mx-auto h-14 w-14", ui.iconTileGradient)}>
            <HandHeart className="h-7 w-7" aria-hidden />
          </span>
          <p className={ui.eyebrow}>{n.eyebrow}</p>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-ink sm:text-5xl">{n.title}</h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{n.lead}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild size="lg"><a href="#partner-form">{n.ctaForm}</a></Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#how-it-works">{n.ctaHow} <ArrowDown className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* What we offer */}
      <section aria-labelledby="ngo-offers" className="bg-card px-4 py-16 sm:px-6 lg:px-8">
        <div className={cn(ui.container, "space-y-8")}>
          <h2 id="ngo-offers" className="text-center text-2xl font-bold sm:text-3xl">{n.offerTitle}</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {n.offers.map((offer, i) => {
              const Icon = OFFER_ICONS[i] ?? HandHeart
              return (
                <li key={offer.title} className={cn(ui.hoverCard, "p-6")}>
                  <span className={ui.cornerBlob} aria-hidden />
                  <span className={cn("h-12 w-12", ui.iconTileGradient)}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="relative mt-5 font-semibold">{offer.title}</h3>
                  <p className="relative mt-1.5 text-sm text-muted-foreground">{offer.text}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Steps + form */}
      <section id="how-it-works" aria-labelledby="ngo-steps" className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <div className={cn(ui.container, "grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start")}>
          <div className="space-y-8">
            <div className="space-y-5">
              <h2 id="ngo-steps" className="text-2xl font-bold sm:text-3xl">{n.stepsTitle}</h2>
              <ol className="relative space-y-6 border-l-2 border-dashed border-primary/30 pl-8">
                {n.steps.map((step, i) => (
                  <li key={step.title} className="relative">
                    <span className="absolute -left-[2.85rem] flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-4 ring-page">
                      {i + 1}
                    </span>
                    <p className="font-semibold">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className={cn(ui.card, "space-y-3 p-6")}>
              <p className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden /> {n.noteTitle}
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {n.notes.map((note) => (
                  <li key={note} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="partner-form" className={cn(ui.card, "scroll-mt-24 p-6 shadow-xl shadow-primary/5 sm:p-8")}>
            <h2 className="text-xl font-bold">{n.form.title}</h2>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">{n.form.lead}</p>
            <NgoInquiryForm />
          </div>
        </div>
      </section>
    </div>
  )
}

export default NgosPage
