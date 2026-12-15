"use client"

import { useCallback, useState } from "react"

const newKey = () => crypto.randomUUID()

/**
 * A one-time key for a form submission: the same for double clicks and retries, so the API only
 * acts once. Call renew() after a success, so the next submission is new.
 */
export const useSubmissionKey = () => {
  const [key, setKey] = useState(newKey)
  const renew = useCallback(() => setKey(newKey()), [])
  return { key, renew }
}
