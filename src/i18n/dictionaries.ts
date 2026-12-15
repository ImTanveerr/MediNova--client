import { type Locale } from "./config"
import { admin } from "./messages/admin"
import { audit } from "./messages/audit"
import { auth } from "./messages/auth"
import { common } from "./messages/common"
import { consult } from "./messages/consult"
import { dash } from "./messages/dash"
import { doc } from "./messages/doc"
import { mgmt } from "./messages/mgmt"
import { site } from "./messages/site"
import { diagnostics } from "./messages/diagnostics"
import { family } from "./messages/family"
import { home } from "./messages/home"
import { hospital } from "./messages/hospital"
import { lab } from "./messages/lab"
import { ngo } from "./messages/ngo"
import { medicine } from "./messages/medicine"
import { profile } from "./messages/profile"
import { svc } from "./messages/svc"
import { patient } from "./messages/patient"
import { plans } from "./messages/plans"
import { reviews } from "./messages/reviews"
import { shell } from "./messages/shell"

// Add each area's messages here. `bn` is type-checked against `en`.
const all = { common, shell, audit, hospital, home, auth, consult, diagnostics, plans, medicine, patient, reviews, family, lab, admin, ngo, dash, profile, svc, doc, mgmt, site }

type Area = keyof typeof all
type Pick<L extends "en" | "bn"> = { [A in Area]: (typeof all)[A][L] }

const build = <L extends "en" | "bn">(locale: L) =>
  Object.fromEntries(Object.entries(all).map(([area, m]) => [area, m[locale]])) as Pick<L>

const DICTIONARIES = { en: build("en"), bn: build("bn") }

/** The texts for a language. English and Bangla have the same keys. */
export type Dictionary = Pick<"en">
export const getDictionaryFor = (locale: Locale): Dictionary => DICTIONARIES[locale] as Dictionary
