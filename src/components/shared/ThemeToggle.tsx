"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useHydrated } from "@/hooks/useHydrated"
import { useT } from "@/i18n/I18nProvider"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

const OPTIONS = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const

/** Light / dark / system switch, in the public and dashboard navbars. */
const ThemeToggle = () => {
  const t = useT()
  const { theme, setTheme, resolvedTheme } = useTheme()
  // The stored theme is only known in the browser: render a neutral icon until hydrated.
  const hydrated = useHydrated()
  const Icon = !hydrated ? Sun : resolvedTheme === "dark" ? Moon : Sun

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t.shell.theme.change}>
          <Icon className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>{t.shell.theme.title}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={hydrated ? theme : undefined} onValueChange={setTheme}>
          {OPTIONS.map(({ value, icon: OptionIcon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <OptionIcon className="h-4 w-4" aria-hidden="true" />
              {t.shell.theme[value]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ThemeToggle
