
import { cookies } from "next/headers"
import { cache } from "react"
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, type Locale } from "./config"
import { getDictionaryFor } from "./dictionaries"

/** The visitor's language (from the cookie the language switch sets). */
export const getLocale = cache(async (): Promise<Locale> => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value
  return isLocale(value) ? value : DEFAULT_LOCALE
})

/** Texts for server components: `const t = await getT(); t.common.nav.findDoctor` */
export const getT = async () => getDictionaryFor(await getLocale())
