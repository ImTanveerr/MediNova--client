"use client"

import { Button } from "@/components/ui/button"
import { useT } from "@/i18n/I18nProvider"
import { fmt } from "@/i18n/define"
import { AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

interface ErrorPanelProps {
  error: unknown
  retry: () => void
  /** Inside a dashboard: link back to that dashboard's home and say the rest still works. */
  homeHref?: string
}

/**
 * What a crashed page shows instead of a blank screen: a short message, "Try again" (fetches the
 * page again), and a reference code that matches the server log. Error details are never shown.
 */
const ErrorPanel = ({ error, retry, homeHref }: ErrorPanelProps) => {
  const t = useT().site.error
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <p className="max-w-md text-muted-foreground">{homeHref ? t.sectionText : t.text}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => retry()}>{t.retry}</Button>
        {homeHref && (
          <Button variant="outline" asChild>
            <Link href={homeHref}>{t.backHome}</Link>
          </Button>
        )}
      </div>
      {digest && <p className="text-xs text-muted-foreground">{fmt(t.reference, { code: digest })}</p>}
    </div>
  )
}

export default ErrorPanel
