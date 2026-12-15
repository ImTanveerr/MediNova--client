/*
 * Double-click protection. A form keeps one key per submission (useSubmissionKey) and sends it as
 * `Idempotency-Key`; the API does the work once and answers repeats with the first result.
 */
export const IDEMPOTENCY_HEADER = "Idempotency-Key"

/** Request options carrying the key (nothing when there's no key). */
export const withSubmissionKey = (key?: string) => (key ? { headers: { [IDEMPOTENCY_HEADER]: key } } : undefined)

/** One key per item, when one form submits for several (e.g. "Pay" on each appointment). */
export const keyFor = (key: string | undefined, item: string) => (key ? `${key}_${item}`.slice(0, 100) : undefined)
