"use server"

import { httpClient } from "@/lib/http/httpClient"
import { cookies } from "next/headers"
import { isLocale, LOCALE_COOKIE } from "./config"

/**
 * Remembers the chosen language for a year. When someone is signed in it is also saved on their
 * account, so their emails, text messages and alerts arrive in the same language.
 */
export const setLocaleAction = async (locale: string) => {
  if (!isLocale(locale)) return
  const store = await cookies()
  store.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" })
  if (!store.get("accessToken")?.value) return
  try {
    await httpClient.patch("/users/me/language", { language: locale })
  } catch {
    // The page language still changes; the account keeps its previous choice until the next switch.
  }
}
