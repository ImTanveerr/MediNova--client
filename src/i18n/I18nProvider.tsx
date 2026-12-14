"use client"

import { createContext, useContext } from "react"
import { DEFAULT_LOCALE, type Locale } from "./config"
import { getDictionaryFor, type Dictionary } from "./dictionaries"

const I18nContext = createContext<{ locale: Locale; t: Dictionary }>({ locale: DEFAULT_LOCALE, t: getDictionaryFor(DEFAULT_LOCALE) })

/** The root layout passes the locale read on the server, so the first render matches. */
export const I18nProvider = ({ locale, children }: { locale: Locale; children: React.ReactNode }) => (
  <I18nContext.Provider value={{ locale, t: getDictionaryFor(locale) }}>{children}</I18nContext.Provider>
)

/** Texts for client components: `const t = useT(); t.common.nav.findDoctor` */
export const useT = () => useContext(I18nContext).t
export const useLocale = () => useContext(I18nContext).locale
