"use client"

import { cn } from "@/lib/utils"
import { CalendarClock, CreditCard, FileText, Plus, Truck, UserRound, type LucideIcon } from "lucide-react"
import { useId, useState } from "react"

const ICONS: Record<string, LucideIcon> = { account: UserRound, pay: CreditCard, reports: FileText, delivery: Truck, booking: CalendarClock }

export interface FaqItem {
  q: string
  a: string
  icon: keyof typeof ICONS
}

/** Accordion with a smooth open/close (grid-rows transition); one item open at a time. */
const FaqAccordion = ({ items }: { items: FaqItem[] }) => {
  const [open, setOpen] = useState<number | null>(0)
  const baseId = useId()

  return (
    <ul className="space-y-3">
      {items.map((item, index) => {
        const isOpen = open === index
        const Icon = ICONS[item.icon] ?? UserRound
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`
        return (
          <li
            key={item.q}
            className={cn(
              "group relative isolate overflow-hidden rounded-2xl bg-card ring-1 transition-all duration-300",
              isOpen ? "shadow-xl shadow-primary/10 ring-primary/40" : "ring-border hover:shadow-lg hover:shadow-primary/5 hover:ring-primary/30",
            )}
          >
            {/* accent bar on the open item */}
            <span
              className={cn(
                "absolute inset-y-4 left-0 w-1 rounded-r-full bg-gradient-to-b from-brand-400 to-primary transition-opacity duration-300",
                isOpen ? "opacity-100" : "opacity-0",
              )}
              aria-hidden="true"
            />
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300",
                    isOpen
                      ? "bg-gradient-to-br from-brand-400 to-primary text-primary-foreground shadow-lg shadow-primary/30"
                      : "bg-accent text-accent-foreground group-hover:-rotate-6",
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="flex-1 font-semibold text-ink">{item.q}</span>
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                    isOpen ? "rotate-45 bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:bg-accent group-hover:text-accent-foreground",
                  )}
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 pl-[4.75rem] text-sm leading-relaxed text-muted-foreground sm:px-6 sm:pl-[5.25rem] sm:text-base">{item.a}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default FaqAccordion
