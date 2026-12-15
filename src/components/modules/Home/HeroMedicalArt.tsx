"use client"

import { useT } from "@/i18n/I18nProvider"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { Activity, Dna, Droplet, FlaskConical, HeartPulse, Microscope, Pill, Stethoscope, Syringe, type LucideIcon } from "lucide-react"
import { LazyMotion, MotionConfig, domAnimation } from "motion/react"
import * as m from "motion/react-m"
import type { CSSProperties } from "react"

const ease = [0.22, 1, 0.36, 1] as const

/** Medical icons placed around the orbit, every 60°. */
const ORBIT: LucideIcon[] = [Stethoscope, FlaskConical, Pill, Syringe, Microscope, Dna]

/**
 * Decorative medical illustration for the hero: a beating heart, medical icons orbiting it and two
 * small vital-sign monitors. Not real data, so it's hidden from screen readers. The continuous
 * movement (orbit, heartbeat, ECG trace) is CSS transform/stroke animation; Motion only does the
 * entrance, using the lightweight LazyMotion bundle.
 */
const HeroMedicalArt = () => {
  const h = useT().home.hero

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative mx-auto aspect-square w-full max-w-[26rem]" aria-hidden="true">
          {/* rings */}
          <m.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
          >
            <div className="absolute inset-[6%] rounded-full border border-panel-line" />
            <div className="absolute inset-[22%] rounded-full border border-dashed border-panel-line" />
            <div className="absolute inset-[34%] rounded-full bg-primary/25 blur-2xl" />

            {/* orbiting medical icons: the ring turns, each icon turns back so it stays upright */}
            <div className="med-orbit absolute inset-[6%]">
              {ORBIT.map((Icon, i) => (
                <div key={i} className="absolute inset-0" style={{ rotate: `${i * 60}deg` } as CSSProperties}>
                  <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" style={{ rotate: `${-i * 60}deg` } as CSSProperties}>
                    <span className="med-orbit-item flex h-12 w-12 items-center justify-center rounded-2xl border border-panel-line bg-panel shadow-lg shadow-black/30">
                      <Icon className="h-5 w-5 text-panel-accent" />
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </m.div>

          {/* beating heart */}
          <m.div
            className="absolute inset-[30%] flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
          >
            <span className="absolute inset-0 rounded-full bg-primary/20 motion-safe:animate-ping [animation-duration:2.4s]" />
            <span className="med-heartbeat relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-primary shadow-2xl shadow-primary/40">
              <HeartPulse className="h-1/2 w-1/2 text-primary-foreground" strokeWidth={1.6} />
            </span>
          </m.div>

          {/* vital-sign monitors */}
          <m.div
            className="absolute -left-6 bottom-4 xl:-left-14"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.8, ease }}
          >
            <div className="hero-float w-48 rounded-2xl bg-card p-3.5 text-ink shadow-xl">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span className={cn("h-7 w-7", ui.iconTile)}>
                    <Activity className="h-3.5 w-3.5" />
                  </span>
                  {h.vitalsHeart}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-success motion-safe:animate-pulse" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                72 <span className="text-xs font-medium text-muted-foreground">bpm</span>
              </p>
              <svg viewBox="0 0 160 36" className="mt-1 h-8 w-full text-primary">
                <path
                  className="heartbeat-line"
                  pathLength={1}
                  d="M0 20 H40 L48 20 L54 6 L62 32 L70 12 L76 20 H110 L116 20 L120 14 L125 24 L129 20 H160"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </m.div>

          <m.div
            className="absolute -right-4 top-6 xl:-right-12"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.95, ease }}
          >
            <div className="hero-float rounded-2xl bg-card p-3.5 pr-5 text-ink shadow-xl" style={{ animationDelay: "1.5s" }}>
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className={cn("h-7 w-7", ui.iconTile)}>
                  <Droplet className="h-3.5 w-3.5" />
                </span>
                {h.vitalsOxygen}
              </span>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                98<span className="text-base">%</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {h.vitalsPressure} <span className="font-semibold text-ink">120/80</span> · <span className="text-success">{h.vitalsNormal}</span>
              </p>
            </div>
          </m.div>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}

export default HeroMedicalArt
