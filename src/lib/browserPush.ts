"use client"

import { getPushPublicKey, subscribePushAction, unsubscribePushAction } from "@/services/push.services"

/** Browser push needs a service worker, the Push API and notifications (iOS: only once installed). */
export const isPushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window

const toUint8Array = (base64Url: string) => {
  const base64 = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")
  const raw = atob(base64)
  return Uint8Array.from(raw, (char) => char.charCodeAt(0))
}

const currentSubscription = async () => {
  const registration = await navigator.serviceWorker.getRegistration("/")
  return registration ? registration.pushManager.getSubscription() : null
}

export type PushState = "unsupported" | "unavailable" | "denied" | "on" | "off"

export const getPushState = async (): Promise<PushState> => {
  if (!isPushSupported()) return "unsupported"
  if (!(await getPushPublicKey())) return "unavailable"
  if (Notification.permission === "denied") return "denied"
  return (await currentSubscription()) ? "on" : "off"
}

/** Asks permission, subscribes this browser and saves it for the logged-in user. Throws with a readable message. */
export const turnOnPush = async () => {
  const publicKey = await getPushPublicKey()
  if (!publicKey) throw new Error("Browser alerts aren't set up on the server yet.")

  const permission = await Notification.requestPermission()
  if (permission !== "granted") throw new Error("Notifications are blocked for this site. Allow them in your browser's site settings.")

  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" })
  await navigator.serviceWorker.ready
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toUint8Array(publicKey) }))

  const json = subscription.toJSON()
  const result = await subscribePushAction({
    endpoint: subscription.endpoint,
    keys: { p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" },
  })
  if (!result.success) {
    await subscription.unsubscribe()
    throw new Error(result.message)
  }
}

/** Stops alerts in this browser. Also called on logout so the next person on this device gets none. */
export const turnOffPush = async () => {
  if (!isPushSupported()) return
  const subscription = await currentSubscription()
  if (!subscription) return
  await unsubscribePushAction(subscription.endpoint).catch(() => undefined)
  await subscription.unsubscribe()
}
