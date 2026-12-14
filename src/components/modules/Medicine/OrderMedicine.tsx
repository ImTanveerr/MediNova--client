"use client"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import PageHeader from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatCurrency, formatDate } from "@/lib/format"
import { cartTotal, clearCart, setCartQuantity, useCart } from "@/lib/medicineCart"
import { FORM_LABEL, UNIT_LABEL } from "@/lib/medicineLabels"
import { getMyPrescriptions } from "@/services/medical.services"
import { getPublicMedicines, placeMedicineOrderAction } from "@/services/medicine.services"
import { getMe } from "@/services/profile.services"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Loader2, Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDeferredValue, useState } from "react"
import { toast } from "sonner"
import AddToCartButton from "./AddToCartButton"

const NO_PRESCRIPTION = "none"
const dr = (name?: string) => (!name ? "" : /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`)

const OrderMedicine = () => {
  const router = useRouter()
  const cart = useCart()
  const [search, setSearch] = useState("")
  const deferredSearch = useDeferredValue(search.trim())
  const [prescriptionId, setPrescriptionId] = useState(NO_PRESCRIPTION)
  const [address, setAddress] = useState<string | null>(null)
  const [phone, setPhone] = useState<string | null>(null)
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState<{ address?: string; phone?: string; prescription?: string }>({})

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: getMe })
  const { data: prescriptionsResponse } = useQuery({ queryKey: ["prescriptions", "mine"], queryFn: getMyPrescriptions })
  const { data: results, isFetching } = useQuery({
    queryKey: ["medicine-search", deferredSearch],
    queryFn: () => getPublicMedicines({ search: deferredSearch, limit: 8 }),
    enabled: deferredSearch.length >= 2,
  })

  const prescriptions = prescriptionsResponse?.data ?? []
  const selectedPrescription = prescriptions.find((p) => p.id === prescriptionId)
  // Prefill from the profile until the patient types their own.
  const profile = me?.data?.patient
  const addressValue = address ?? profile?.address ?? ""
  const phoneValue = phone ?? profile?.contactNumber ?? ""
  const needsPrescription = cart.filter((i) => i.requiresPrescription)
  const total = cartTotal(cart)

  const order = useMutation({
    mutationFn: () =>
      placeMedicineOrderAction({
        items: cart.map((i) => ({ medicineId: i.id, quantity: i.quantity })),
        prescriptionId: prescriptionId === NO_PRESCRIPTION ? null : prescriptionId,
        deliveryAddress: addressValue.trim(),
        phone: phoneValue.trim(),
        note: note.trim() || null,
      }),
    onSuccess: (result) => {
      if (!result.success) return void toast.error(result.message)
      clearCart()
      toast.success("Order placed. The pharmacy will confirm it shortly.")
      router.push("/dashboard/medicine-orders")
    },
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (addressValue.trim().length < 8) next.address = "Enter the full delivery address"
    if (phoneValue.trim().length < 6) next.phone = "Enter a phone number for the delivery"
    if (needsPrescription.length && prescriptionId === NO_PRESCRIPTION) next.prescription = "Attach a prescription for the Rx medicines"
    setErrors(next)
    if (!Object.keys(next).length) order.mutate()
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Order Medicine" description="Pick medicines from the clinic pharmacy and get them delivered. Pay cash on delivery." />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Find medicines</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Brand or generic name, e.g. Napa or paracetamol" aria-label="Search medicines" className="pl-9" />
                {isFetching && <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden="true" />}
              </div>
              {deferredSearch.length >= 2 && results && (
                results.data.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No medicines match “{deferredSearch}”.</p>
                ) : (
                  <ul className="divide-y rounded-lg border">
                    {results.data.map((m) => (
                      <li key={m.id} className="flex items-center gap-3 px-3 py-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{m.name} {m.strength}{m.requiresPrescription && <span className="ml-1.5 text-xs text-amber-700 dark:text-amber-400">Rx</span>}</p>
                          <p className="truncate text-xs text-muted-foreground">{m.genericName} · {FORM_LABEL[m.form]} · {formatCurrency(m.unitPrice)} {UNIT_LABEL[m.form]}</p>
                        </div>
                        <AddToCartButton medicine={m} />
                      </li>
                    ))}
                  </ul>
                )
              )}
              <p className="text-xs text-muted-foreground">Or browse the full <Link href="/medicine" className="underline">price list</Link>.</p>
            </CardContent>
          </Card>

          {selectedPrescription && (selectedPrescription.medicines?.length ?? 0) > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">On this prescription</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-sm">
                  {selectedPrescription.medicines!.map((m, i) => (
                    <li key={m.id ?? i} className="flex items-center justify-between gap-2">
                      <span>{m.name}{m.duration && <span className="text-muted-foreground"> · {m.duration}</span>}</span>
                      <Button size="sm" variant="ghost" onClick={() => setSearch(m.name.replace(/^(tab|cap|syp|inj)\.?\s+/i, "").split(/\s+/)[0])}>Find</Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <form onSubmit={submit} noValidate>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShoppingCart className="size-4" aria-hidden="true" /> Your order</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              {cart.length === 0 ? (
                <p className="text-sm text-muted-foreground">Your cart is empty. Search for a medicine to add it.</p>
              ) : (
                <ul className="divide-y">
                  {cart.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.name} {item.strength}{item.requiresPrescription && <span className="ml-1.5 text-xs text-amber-700 dark:text-amber-400">Rx</span>}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">{formatCurrency(item.unitPrice)} × {item.quantity} = {formatCurrency(item.unitPrice * item.quantity)}</p>
                      </div>
                      <div className="flex items-center" role="group" aria-label={`${item.name} quantity`}>
                        <Button type="button" size="icon" variant="ghost" className="size-8" aria-label="One less" onClick={() => setCartQuantity(item.id, item.quantity - 1)}><Minus className="size-3.5" /></Button>
                        <Input type="number" min={1} max={500} value={item.quantity} onChange={(e) => setCartQuantity(item.id, Number(e.target.value) || 1)} className="h-8 w-14 text-center" aria-label={`${item.name} quantity`} />
                        <Button type="button" size="icon" variant="ghost" className="size-8" aria-label="One more" onClick={() => setCartQuantity(item.id, item.quantity + 1)}><Plus className="size-3.5" /></Button>
                        <Button type="button" size="icon" variant="ghost" className="size-8 text-destructive" aria-label={`Remove ${item.name}`} onClick={() => setCartQuantity(item.id, 0)}><Trash2 className="size-3.5" /></Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-baseline justify-between border-t pt-3">
                <span className="text-sm text-muted-foreground">Total (cash on delivery)</span>
                <span className="text-xl font-bold tabular-nums">{formatCurrency(total)}</span>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="mo-prescription">Prescription {needsPrescription.length ? "(needed for Rx medicines)" : "(optional)"}</Label>
                <Select value={prescriptionId} onValueChange={setPrescriptionId}>
                  <SelectTrigger id="mo-prescription" className="w-full" aria-invalid={!!errors.prescription}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_PRESCRIPTION}>No prescription</SelectItem>
                    {prescriptions.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{formatDate(p.createdAt)} · {dr(p.doctor?.name)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.prescription && <p role="alert" className="text-sm text-destructive">{errors.prescription}</p>}
              </div>
              <FormTextarea id="mo-address" label="Delivery address" rows={2} maxLength={300} value={addressValue} onChange={(e) => setAddress(e.target.value)} error={errors.address} />
              <FormInput id="mo-phone" label="Phone number" type="tel" autoComplete="tel" value={phoneValue} onChange={(e) => setPhone(e.target.value)} error={errors.phone} />
              <FormInput id="mo-note" label="Note for the pharmacy (optional)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
              <Button type="submit" className="w-full" disabled={!cart.length || order.isPending}>
                {order.isPending && <Loader2 className="size-4 animate-spin" />} Place order · {formatCurrency(total)}
              </Button>
              <p className="text-xs text-muted-foreground">The pharmacy confirms by phone before sending it. You can cancel until it&apos;s on its way.</p>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  )
}

export default OrderMedicine
