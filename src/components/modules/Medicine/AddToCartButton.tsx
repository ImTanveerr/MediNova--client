"use client"

import { Button } from "@/components/ui/button"
import { addToCart, setCartQuantity, useCart } from "@/lib/medicineCart"
import { type IMedicine } from "@/types/medicine.types"
import { Minus, Plus, ShoppingCart } from "lucide-react"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

/** "Add" button that turns into a − qty + stepper once the medicine is in the cart. */
const AddToCartButton = ({ medicine, step = 1 }: { medicine: IMedicine; step?: number }) => {
  const cart = useCart()
  const m = useT().medicine
  const inCart = cart.find((i) => i.id === medicine.id)
  if (!inCart) {
    return (
      <Button size="sm" variant="outline" onClick={() => addToCart(medicine, step)} aria-label={fmt(m.addLabel, { name: medicine.name })}>
        <ShoppingCart className="size-4" aria-hidden="true" /> {m.add}
      </Button>
    )
  }
  return (
    <div className="inline-flex items-center rounded-lg border" role="group" aria-label={fmt(m.quantity, { name: medicine.name })}>
      <Button size="icon" variant="ghost" className="size-8" aria-label={m.less} onClick={() => setCartQuantity(medicine.id, inCart.quantity - step)}><Minus className="size-3.5" /></Button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{inCart.quantity}</span>
      <Button size="icon" variant="ghost" className="size-8" aria-label={m.more} onClick={() => setCartQuantity(medicine.id, inCart.quantity + step)}><Plus className="size-3.5" /></Button>
    </div>
  )
}

export default AddToCartButton
