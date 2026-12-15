"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { ArrowRight, FlaskConical, HandHeart, HeartPulse, LayoutDashboard, Menu, Pill, Stethoscope } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import BrandLogo from "../BrandLogo"
import NotificationBell from "@/components/shared/NotificationBell"
import LanguageSwitcher from "@/components/shared/LanguageSwitcher"
import ThemeToggle from "@/components/shared/ThemeToggle"
import { useT } from "@/i18n/I18nProvider"

const NAV_LINKS = [
  { href: "/consultation", key: "findDoctor", icon: Stethoscope },
  { href: "/diagnostics", key: "diagnostics", icon: FlaskConical },
  { href: "/medicine", key: "medicine", icon: Pill },
  { href: "/health-plans", key: "healthPlans", icon: HeartPulse },
  { href: "/ngos", key: "ngos", icon: HandHeart },
] as const

interface PublicNavbarContentProps {
  dashboardHref: string | null
}

const PublicNavbarContent = ({ dashboardHref }: PublicNavbarContentProps) => {
  const pathname = usePathname()
  const t = useT()
  const nav = t.common.nav
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled ? "px-2 pt-2 sm:px-4" : "px-0 pt-0",
      )}
    >
      <nav
        className={cn(
          "mx-auto flex items-center justify-between gap-2 transition-all duration-300 sm:gap-4",
          scrolled
            ? "h-14 max-w-6xl rounded-full bg-background/95 px-3 shadow-lg shadow-ink/5 ring-1 ring-border backdrop-blur-xl sm:px-4"
            : "h-16 max-w-7xl px-4 sm:px-6 lg:px-8",
        )}
        aria-label={nav.main}
      >
        <BrandLogo />

        <ul className="hidden items-center gap-0.5 rounded-full bg-muted/60 p-1 ring-1 ring-border/60 xl:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative block whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200",
                    active
                      ? "bg-card text-primary shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
                  )}
                >
                  {nav[link.key]}
                  {active && <span className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-brand-400 to-primary" aria-hidden="true" />}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 xl:ml-0">
          <LanguageSwitcher />
          <ThemeToggle />
          {/* Signed-in visitors see their notifications on the public site too (all screen sizes). */}
          {dashboardHref && <NotificationBell />}
          <div className="hidden items-center gap-2 lg:flex">
          {dashboardHref ? (
            <Button asChild className="rounded-full">
              <Link href={dashboardHref}>
                <LayoutDashboard className="h-4 w-4" />
                {nav.dashboard}
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="rounded-full">
                <Link href="/login">{nav.logIn}</Link>
              </Button>
              <Button asChild className="group rounded-full shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30">
                <Link href="/register">
                  {nav.getStarted}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </>
          )}
          </div>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full xl:hidden" aria-label={nav.openMenu}>
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle asChild>
                <div><BrandLogo /></div>
              </SheetTitle>
            </SheetHeader>
            <ul className="flex flex-col gap-1.5 px-4">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href)
                const Icon = link.icon
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium ring-1 transition-all",
                        active ? "bg-accent text-accent-foreground ring-primary/30" : "ring-transparent hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:-rotate-6",
                          active ? "bg-gradient-to-br from-brand-400 to-primary text-primary-foreground shadow-md shadow-primary/30" : "bg-accent text-accent-foreground",
                        )}
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {nav[link.key]}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <div className="mt-4 flex flex-col gap-2 px-4">
              {dashboardHref ? (
                <Button asChild>
                  <Link href={dashboardHref} onClick={() => setOpen(false)}>{nav.goToDashboard}</Link>
                </Button>
              ) : (
                <>
                  <Button asChild>
                    <Link href="/register" onClick={() => setOpen(false)}>{nav.getStarted}</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/login" onClick={() => setOpen(false)}>{nav.logIn}</Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  )
}

export default PublicNavbarContent
