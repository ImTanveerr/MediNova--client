import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"
import { BRAND } from "@/lib/brand"
import Link from "next/link"
import BrandLogo from "../BrandLogo"
import { getT } from "@/i18n/server"

const PublicFooter = async () => {
  const t = await getT()
  const f = t.shell.footer
  const columns = [
    { title: f.services, links: [
      { href: "/consultation", label: f.bookDoctor },
      { href: "/diagnostics", label: f.diagnostics },
      { href: "/medicine", label: f.medicine },
      { href: "/health-plans", label: f.healthPlans },
    ] },
    { title: f.forPatients, links: [
      { href: "/register", label: f.createAccount },
      { href: "/login", label: f.logIn },
      { href: "/dashboard/my-appointments", label: f.myAppointments },
      { href: "/dashboard/my-prescriptions", label: f.myPrescriptions },
    ] },
    { title: f.community, links: [
      { href: "/ngos", label: f.partnerNgos },
      { href: "/consultation", label: f.ourDoctors },
    ] },
  ]
  const contacts = [
    { icon: MapPin, label: f.city, href: null },
    { icon: Phone, label: BRAND.phone, href: `tel:${BRAND.phone.replace(/[^+\d]/g, "")}` },
    { icon: Mail, label: BRAND.supportEmail, href: `mailto:${BRAND.supportEmail}` },
  ]
  return (
  <footer className="panel-stay-dark relative isolate overflow-hidden bg-panel text-panel-muted dark:border-t dark:border-border">
    {/* heartbeat accent along the top edge */}
    <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full text-panel-accent/40" fill="none" aria-hidden="true">
      <path d="M0 20 H520 L540 20 L555 6 L572 34 L588 12 L600 20 H1200" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
    <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" aria-hidden="true" />

    <div className="mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_2fr]">
        <div className="space-y-3">
          <BrandLogo inverted />
          <p className="text-sm font-semibold text-panel-accent">{f.tagline}</p>
          <p className="max-w-sm text-sm leading-relaxed">{f.blurb}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
            {contacts.map(({ icon: Icon, label, href }) => {
              const body = (
                <>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-panel-tint text-panel-accent ring-1 ring-panel-line">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="tabular-nums">{label}</span>
                </>
              )
              return (
                <li key={label}>
                  {href ? (
                    <a href={href} className="inline-flex items-center gap-2 transition-colors hover:text-panel-foreground">{body}</a>
                  ) : (
                    <span className="inline-flex items-center gap-2">{body}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-3 text-sm font-semibold text-panel-foreground">{column.title}</h2>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="group inline-flex items-center gap-1 text-sm transition-colors hover:text-panel-foreground">
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-panel-line pt-5 text-xs sm:flex-row">
        <p>© {new Date().getFullYear()} {BRAND.name}. {f.rights}</p>
        <a href="#main-content" className="group inline-flex items-center gap-2 rounded-full bg-panel-tint px-3 py-1.5 font-medium text-panel-foreground ring-1 ring-panel-line transition-colors hover:bg-panel-tint-strong">
          {f.backToTop}
          <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
  )
}

export default PublicFooter
