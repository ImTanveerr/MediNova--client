"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/** Light / dark / system theme for the whole site, stored in localStorage by next-themes. */
const ThemeProvider = ({ children }: { children: React.ReactNode }) => (
  <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    {children}
  </NextThemesProvider>
)

export default ThemeProvider
