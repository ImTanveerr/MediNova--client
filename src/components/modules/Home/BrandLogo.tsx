"use client"

import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

/** Rounded medical cross with a small spark: MediNova, a new kind of hospital. */
export const BrandMark = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25",
      className,
    )}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 3.5h4v6h6v4h-6v6h-4v-6h-6v-4h6z" />
      <path d="M20 2v3.5M18.25 3.75h3.5" strokeWidth="1.8" />
    </svg>
  </span>
)

interface BrandLogoProps {
  className?: string
  /** For dark backgrounds (footer, dashboard sidebar). */
  inverted?: boolean
  href?: string
}

const BrandLogo = ({ className, inverted = false, href = "/" }: BrandLogoProps) => {
  const label = fmt(useT().common.brandHome, { brand: BRAND.name })
  return (
  <Link href={href} className={cn("group flex items-center gap-2.5", className)} aria-label={label}>
    <BrandMark className="transition-transform group-hover:scale-105" />
    <span className={cn("text-lg font-bold tracking-tight", inverted ? "text-panel-foreground" : "text-foreground")}>
      {BRAND.name}
    </span>
  </Link>
  )
}

export default BrandLogo
