"use client"

import { useT } from "@/i18n/I18nProvider"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { ArrowUpRight, FlaskConical, FolderHeart, HeartPulse, ListOrdered, Pill, Stethoscope } from "lucide-react"
import { LazyMotion, MotionConfig, domAnimation } from "motion/react"
import * as m from "motion/react-m"
import Link from "next/link"

const ease = [0.22, 1, 0.36, 1] as const

/** The six hospital services as cards that overlap the bottom of the photo hero. */
const ServiceShortcuts = () => {
  const b = useT().home.board
  const services = [
    { href: "/consultation", icon: Stethoscope, title: b.consult, sub: b.consultSub },
    { href: "/diagnostics", icon: FlaskConical, title: b.lab, sub: b.labSub },
    { href: "/medicine", icon: Pill, title: b.pharmacy, sub: b.pharmacySub },
    { href: "/health-plans", icon: HeartPulse, title: b.plans, sub: b.plansSub },
    { href: "/dashboard/my-appointments", icon: ListOrdered, title: b.queue, sub: b.queueSub },
    { href: "/dashboard/health-records", icon: FolderHeart, title: b.records, sub: b.recordsSub },
  ]

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <nav aria-label={b.label}>
          <m.ul
            className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { delayChildren: 0.35, staggerChildren: 0.07 } } }}
          >
            {services.map(({ href, icon: Icon, title, sub }) => (
              <m.li
                key={href}
                variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href={href}
                  className={cn(ui.hoverCard, "flex h-full flex-col gap-3 rounded-2xl p-4 shadow-lg shadow-ink/5 hover:translate-y-0 sm:p-5")}
                >
                  <span className={ui.cornerBlob} aria-hidden="true" />
                  <div className="relative flex items-center justify-between">
                    <span className={cn("h-10 w-10 rounded-xl", ui.iconTileGradient)}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                  </div>
                  <span className="relative">
                    <span className="block text-sm font-semibold leading-snug text-ink sm:text-base">{title}</span>
                    <span className="mt-1 hidden text-xs leading-relaxed text-muted-foreground sm:block">{sub}</span>
                  </span>
                </Link>
              </m.li>
            ))}
          </m.ul>
        </nav>
      </MotionConfig>
    </LazyMotion>
  )
}

export default ServiceShortcuts
