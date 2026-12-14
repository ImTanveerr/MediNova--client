import { Mail, MapPin, Phone } from "lucide-react"
import { BRAND } from "@/lib/brand"
import Link from "next/link"
import BrandLogo from "./BrandLogo"
import { getT } from "@/i18n/server"

const PublicFooter = async () => {
  const f = (await getT()).shell.footer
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
  return (
  <footer className="border-t bg-panel text-panel-muted">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
      <div className="space-y-4 lg:col-span-2">
        <BrandLogo inverted />
        <p className="max-w-sm text-sm leading-relaxed text-panel-muted">
          {f.blurb}
        </p>
        <ul className="space-y-2 text-sm text-panel-muted">
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-panel-accent" /> {f.city}</li>
          <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-panel-accent" /> {BRAND.phone}</li>
          <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-panel-accent" /> {BRAND.supportEmail}</li>
        </ul>
      </div>

      {columns.map((column) => (
        <div key={column.title}>
          <h2 className="mb-4 text-sm font-semibold text-panel-foreground">{column.title}</h2>
          <ul className="space-y-2.5">
            {column.links.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="text-sm text-panel-muted transition-colors hover:text-panel-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-panel-muted sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} {BRAND.name}. {f.rights}</p>
        <p>{f.emergency}</p>
      </div>
    </div>
  </footer>
  )
}

export default PublicFooter
