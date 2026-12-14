import { type Locale } from "./config"
import { auth } from "./messages/auth"
import { common } from "./messages/common"
import { consult } from "./messages/consult"
import { diagnostics } from "./messages/diagnostics"
import { home } from "./messages/home"
import { medicine } from "./messages/medicine"
import { patient } from "./messages/patient"
import { plans } from "./messages/plans"
import { shell } from "./messages/shell"

// Add each area's messages here. `bn` is type-checked against `en`.
const all = { common, shell, home, auth, consult, diagnostics, plans, medicine, patient }

type Area = keyof typeof all
type Pick<L extends "en" | "bn"> = { [A in Area]: (typeof all)[A][L] }

const build = <L extends "en" | "bn">(locale: L) =>
  Object.fromEntries(Object.entries(all).map(([area, m]) => [area, m[locale]])) as Pick<L>

const DICTIONARIES = { en: build("en"), bn: build("bn") }

/** The texts for a language. English and Bangla have the same keys. */
export type Dictionary = Pick<"en">
export const getDictionaryFor = (locale: Locale): Dictionary => DICTIONARIES[locale] as Dictionary
