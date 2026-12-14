"use client"

import { Button } from "@/components/ui/button"
import { setLocaleAction } from "@/i18n/actions"
import { useLocale, useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { Languages, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTransition } from "react"

/** EN ⇄ বাংলা. Saves the choice in a cookie and re-renders the page in that language. */
const LanguageSwitcher = ({ className }: { className?: string }) => {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const next = locale === "en" ? "bn" : "en"

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn("gap-1.5 rounded-full px-2.5", className)}
      title={t.common.switchToLabel}
      lang={next === "bn" ? "bn" : "en"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setLocaleAction(next)
          router.refresh()
        })
      }
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Languages className="size-4" aria-hidden="true" />}
      <span className="text-sm font-medium">{t.common.switchTo}</span>
    </Button>
  )
}

export default LanguageSwitcher
