export const LOCALES = ["en", "bn"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"
export const LOCALE_COOKIE = "NEXT_LOCALE"

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale)

/** BCP 47 tags for <html lang> and Intl formatting. */
export const LOCALE_TAG: Record<Locale, string> = { en: "en", bn: "bn-BD" }
