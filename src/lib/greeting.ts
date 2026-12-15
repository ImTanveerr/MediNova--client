import { CLINIC_TIME_ZONE } from "@/lib/clinicTime"

/**
 * Greeting and date label in clinic time, in the visitor's language. Computed on the server so it
 * never mismatches on hydration.
 */
export const clinicGreeting = (
  words: { morning: string; afternoon: string; evening: string },
  localeTag: string,
  now = new Date(),
) => {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: CLINIC_TIME_ZONE, hour: "numeric", hourCycle: "h23" }).format(now))
  const greeting = hour < 5 ? words.evening : hour < 12 ? words.morning : hour < 17 ? words.afternoon : words.evening
  const dateLabel = new Intl.DateTimeFormat(localeTag === "en" ? "en-GB" : localeTag, {
    timeZone: CLINIC_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now)
  return { greeting, dateLabel }
}
