"use client"

import { type IMedicine } from "@/types/medicine.types"
import { useSyncExternalStore } from "react"

/** The medicine cart lives in this browser only (localStorage), until the order is placed. */
export type CartItem = Pick<IMedicine, "id" | "name" | "strength" | "form" | "unitPrice" | "requiresPrescription"> & { quantity: number }

const KEY = "medinova-medicine-cart"
const EMPTY: CartItem[] = []
let cache: CartItem[] | null = null
const listeners = new Set<() => void>()

const read = (): CartItem[] => {
  if (cache) return cache
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    cache = Array.isArray(parsed) ? parsed : []
  } catch {
    cache = []
  }
  return cache
}

const write = (items: CartItem[]) => {
  cache = items
  localStorage.setItem(KEY, JSON.stringify(items))
  listeners.forEach((l) => l())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  // Keep tabs in sync.
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; listener() } }
  window.addEventListener("storage", onStorage)
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage) }
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY)

export const cartTotal = (items: CartItem[]) => Math.round(items.reduce((s, i) => s + i.unitPrice * i.quantity, 0) * 100) / 100

export const addToCart = (medicine: IMedicine, quantity = 1) => {
  const items = read()
  const existing = items.find((i) => i.id === medicine.id)
  write(existing
    ? items.map((i) => (i.id === medicine.id ? { ...i, quantity: Math.min(500, i.quantity + quantity) } : i))
    : [...items, { id: medicine.id, name: medicine.name, strength: medicine.strength, form: medicine.form, unitPrice: medicine.unitPrice, requiresPrescription: medicine.requiresPrescription, quantity }])
}

export const setCartQuantity = (id: string, quantity: number) =>
  write(quantity <= 0 ? read().filter((i) => i.id !== id) : read().map((i) => (i.id === id ? { ...i, quantity: Math.min(500, quantity) } : i)))

export const clearCart = () => write([])
