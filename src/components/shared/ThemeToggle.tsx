"use client"

import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/useHydrated"
import { useT } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

/**
 * One-tap light/dark switch (public and dashboard navbars). Shows a sun in light mode and a moon
 * in dark mode; tapping flips to the other. Until the first tap the site follows the device.
 */
const ThemeToggle = () => {
  const t = useT().shell.theme
  const { resolvedTheme, setTheme } = useTheme()
  // The theme is only known in the browser: render the light state until hydrated.
  const hydrated = useHydrated()
  const isDark = hydrated && resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t.toLight : t.toDark}
      title={isDark ? t.toLight : t.toDark}
      className="relative overflow-hidden"
    >
      <Sun
        className={cn(
          "absolute h-5 w-5 transition-all duration-500 motion-reduce:transition-none",
          isDark ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
        )}
        aria-hidden="true"
      />
      <Moon
        className={cn(
          "absolute h-5 w-5 transition-all duration-500 motion-reduce:transition-none",
          isDark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0",
        )}
        aria-hidden="true"
      />
    </Button>
  )
}

export default ThemeToggle
