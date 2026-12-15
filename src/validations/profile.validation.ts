/*
 * "Edit my profile" limits, for every role. Mirrors the backend's updateMyProfileZodSchema;
 * contracts/validation-rules.json keeps both sides in step.
 */
export const PROFILE_LIMITS = { nameMin: 2, nameMax: 100, addressMax: 200 } as const

/** A phone number: optional +, then 10-17 digits, spaces or dashes (e.g. 01712345678). */
export const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{9,16}$/
