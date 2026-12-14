"use client"

import { Button } from "@/components/ui/button"
import { cartTotal, useCart } from "@/lib/medicineCart"
import { formatCurrency } from "@/lib/format"
import { ShoppingCart } from "lucide-react"
import Link from "next/link"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

/** Sticky summary at the bottom of the price list once something is in the cart. */
const CartBar = () => {
  const cart = useCart()
  const m = useT().medicine
  if (!cart.length) return null
  const count = cart.reduce((s, i) => s + i.quantity, 0)
  return (
    <div className="sticky bottom-4 z-20 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border bg-background/95 px-4 py-3 shadow-lg backdrop-blur">
      <p className="flex items-center gap-2 text-sm">
        <ShoppingCart className="size-4 text-primary" aria-hidden="true" />
        <span>{count === 1 ? m.itemsOne : fmt(m.items, { n: count })} · <strong className="tabular-nums">{formatCurrency(cartTotal(cart))}</strong></span>
      </p>
      <Button asChild><Link href="/dashboard/order-medicine">{m.checkout}</Link></Button>
    </div>
  )
}

export default CartBar
