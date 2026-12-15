"use client" // Error boundaries must be client components.

import { Button } from "@/components/ui/button"
import { useT } from "@/i18n/I18nProvider"
import { AlertTriangle } from "lucide-react"
import { useEffect } from "react"

const ErrorPage = ({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) => {
  const t = useT().site.error

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center outline-none">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <p className="max-w-md text-muted-foreground">{t.text}</p>
      <Button onClick={() => reset()}>{t.retry}</Button>
    </main>
  )
}

export default ErrorPage
