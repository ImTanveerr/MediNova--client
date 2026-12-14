import { Button } from "@/components/ui/button"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import { BRAND } from "@/lib/brand"
import { ArrowRight, BadgeCheck, Languages, Phone, Search, ShieldCheck, Siren } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { existsSync } from "node:fs"
import path from "node:path"
import type { CSSProperties } from "react"
import ServiceShortcuts from "./ServiceShortcuts"

interface LandingHeroProps {
  doctorCount: number
  departmentCount: number
  isLoggedIn: boolean
}

/**
 * Hero photo. Drop a landscape photo (about 2400×1400, under ~400 KB) at public/images/hero.jpg and it
 * appears automatically; until then the hero shows a navy backdrop drawn in CSS.
 */
const HERO_PHOTO = "/images/hero.jpg"

/** Staggered CSS entrance (.hero-rise in globals.css): runs on first paint, before any JavaScript. */
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

const LandingHero = async ({ doctorCount, departmentCount, isLoggedIn }: LandingHeroProps) => {
  const t = await getT()
  const h = t.home.hero
  const u = t.home.utility
  const trust = t.home.trust
  const hasHeroPhoto = existsSync(path.join(process.cwd(), "public", HERO_PHOTO))

  const pill =
    doctorCount > 1 && departmentCount > 1
      ? fmt(h.liveDoctors, { n: doctorCount, m: departmentCount })
      : doctorCount > 1
        ? fmt(h.liveDoctorsOneDept, { n: doctorCount })
        : doctorCount === 1
          ? h.liveDoctorsOne
          : h.open
  const telHotline = `tel:${BRAND.phone.replace(/[^+\d]/g, "")}`

  return (
    <section className="bg-page">
      {/* info strip — one line on phones */}
      <div className="border-b border-panel-line bg-panel text-panel-muted">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <p className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            {u.open}
          </p>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end sm:gap-5">
            <a href="tel:999" className="flex items-center gap-1.5 font-semibold text-panel-danger hover:underline">
              <Siren className="h-3.5 w-3.5" aria-hidden="true" />
              {u.emergency}
            </a>
            <a href={telHotline} className="flex items-center gap-1.5 hover:text-panel-foreground">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {u.hotline}
              <span className="hidden sm:inline">{BRAND.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* photo band */}
      <div className="relative isolate overflow-hidden bg-panel text-panel-foreground">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {hasHeroPhoto ? (
            <Image src={HERO_PHOTO} alt="" fill priority sizes="100vw" className="hero-zoom object-cover object-center" />
          ) : (
            /* drawn backdrop used until a photo is added */
            <>
              <div className="absolute -right-32 -top-40 h-[36rem] w-[36rem] rounded-full bg-primary/35 blur-[120px]" />
              <div className="absolute -bottom-56 left-1/4 h-[30rem] w-[30rem] rounded-full bg-brand-300/15 blur-[120px]" />
              <svg className="absolute inset-0 h-full w-full text-white/[0.05]">
                <defs>
                  <pattern id="hero-cross" width="56" height="56" patternUnits="userSpaceOnUse">
                    <path d="M24 18h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="currentColor" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hero-cross)" />
              </svg>
            </>
          )}
          {/* keeps text readable over any photo: solid on the left, clearer on the right */}
          <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/85 to-panel/30" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-panel to-transparent" />
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-24 hidden h-28 w-full text-panel-accent/30 sm:block">
            <path
              className="heartbeat-line"
              pathLength={1}
              d="M0 120 H380 L410 120 L430 60 L455 170 L480 30 L505 140 L525 120 H760 L785 120 L800 90 L815 140 L830 120 H1200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-32 pt-14 sm:px-6 sm:pb-40 sm:pt-20 lg:px-8 lg:pb-44 lg:pt-24">
          <div className="max-w-2xl space-y-7 sm:space-y-8">
            <p
              className="hero-rise inline-flex items-center gap-2 rounded-full border border-panel-line bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur"
              style={delay(0)}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-panel-accent opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-panel-accent" />
              </span>
              {pill}
            </p>

            {/* The headline only slides (no fade), so it counts as painted immediately (good LCP). */}
            <h1 className="hero-slide text-[2.6rem] font-bold leading-[1.04] tracking-tight min-[400px]:text-5xl sm:text-6xl xl:text-7xl">
              {h.titleTop}{" "}
              <span className="block text-panel-accent">{h.titleAccent}</span>
            </h1>

            <p className="hero-rise max-w-xl text-base leading-relaxed text-panel-muted sm:text-lg" style={delay(120)}>
              {h.lead}
            </p>

            <form
              action="/consultation"
              method="get"
              role="search"
              className="hero-rise flex max-w-xl flex-col gap-2 rounded-2xl bg-card p-2 shadow-2xl shadow-black/30 sm:flex-row"
              style={delay(220)}
            >
              <label htmlFor="landing-search" className="sr-only">{h.searchLabel}</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="landing-search"
                  name="searchTerm"
                  type="search"
                  placeholder={h.searchPlaceholder}
                  className="h-12 w-full rounded-xl bg-transparent pl-11 pr-3 text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                {h.findDoctor}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="hero-rise space-y-3" style={delay(320)}>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-panel-muted">
                <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-panel-accent" aria-hidden="true" />{trust.doctors}</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-panel-accent" aria-hidden="true" />{trust.secure}</li>
                <li className="flex items-center gap-2"><Languages className="h-4 w-4 text-panel-accent" aria-hidden="true" />{trust.language}</li>
              </ul>
              {!isLoggedIn && (
                <p className="text-sm text-panel-muted">
                  {fmt(h.newTo, { brand: BRAND.name })}{" "}
                  <Link href="/register" className="font-semibold text-panel-accent underline underline-offset-4 hover:text-panel-foreground">
                    {h.createAccount}
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* service cards overlap the bottom of the photo */}
      <div className="relative mx-auto -mt-20 max-w-6xl px-4 pb-14 sm:-mt-24 sm:px-6 lg:-mt-28 lg:px-8 lg:pb-20">
        <ServiceShortcuts />
      </div>
    </section>
  )
}

export default LandingHero
