/** Same shape as T, but every text may differ (so the Bangla file must have every key). */
export type Messages<T> = { [K in keyof T]: T[K] extends string ? string : Messages<T[K]> }

/** One area's texts in both languages, side by side; TypeScript checks the Bangla has every key. */
export const defineMessages = <T extends object>(en: T, bn: Messages<T>) => ({ en, bn })

/** Fills {placeholders}: fmt("{n} patients ahead", { n: 2 }). */
export const fmt = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
