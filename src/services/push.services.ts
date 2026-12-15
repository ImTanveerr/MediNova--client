"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"

/** The server's VAPID public key, or null when browser push isn't set up on the server. */
export const getPushPublicKey = async (): Promise<string | null> => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/push/public-key`, { cache: "no-store" })
    if (!res.ok) return null
    const body = (await res.json()) as { data?: { publicKey?: string | null } }
    return body.data?.publicKey ?? null
  } catch {
    return null
  }
}

export interface IPushSubscriptionPayload {
  endpoint: string
  keys: { p256dh: string; auth: string }
}

export const subscribePushAction = async (subscription: IPushSubscriptionPayload) =>
  runAction(() => httpClient.post<{ subscribed: boolean }>("/push/subscribe", subscription), "Couldn't turn on browser alerts")

export const unsubscribePushAction = async (endpoint: string) =>
  runAction(() => httpClient.post<{ subscribed: boolean }>("/push/unsubscribe", { endpoint }), "Couldn't turn off browser alerts")
