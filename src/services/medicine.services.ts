"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import { withSubmissionKey } from "@/lib/http/idempotency"
import {
  type ICreateMedicineOrderPayload,
  type IMedicine,
  type IMedicineOrder,
  type IMedicinePage,
  type IMedicinePayload,
  type MedicineOrderStatus,
} from "@/types/medicine.types"

const id = (value: string) => encodeURIComponent(value)

/** Public, searchable price list (no sign-in). Null if the API can't be reached. */
export const getPublicMedicines = async (query: { search?: string; form?: string; page?: number; limit?: number } = {}): Promise<IMedicinePage | null> => {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.form) params.set("form", query.form)
  if (query.page) params.set("page", String(query.page))
  if (query.limit) params.set("limit", String(query.limit))
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/medicines?${params}`, { next: { revalidate: 60 } })
    if (!res.ok) return null
    const body = (await res.json()) as { data?: IMedicinePage }
    return body.data ?? null
  } catch {
    return null
  }
}

export const getAllMedicines = async (query: { search?: string; page?: number } = {}) =>
  httpClient.get<IMedicinePage>("/medicines/all", { params: { limit: 100, ...query } })

export const createMedicineAction = async (payload: IMedicinePayload) =>
  runAction(() => httpClient.post<IMedicine>("/medicines", payload), "Couldn't add the medicine")

export const updateMedicineAction = async (medicineId: string, payload: Partial<IMedicinePayload>) =>
  runAction(() => httpClient.patch<IMedicine>(`/medicines/${id(medicineId)}`, payload), "Couldn't update the medicine")

export const deleteMedicineAction = async (medicineId: string) =>
  runAction(() => httpClient.delete<null>(`/medicines/${id(medicineId)}`), "Couldn't delete the medicine")

export const placeMedicineOrderAction = async (payload: ICreateMedicineOrderPayload, key?: string) =>
  runAction(() => httpClient.post<IMedicineOrder>("/medicines/orders", payload, withSubmissionKey(key)), "Couldn't place the order")

export const getMyMedicineOrders = async () => httpClient.get<IMedicineOrder[]>("/medicines/my-orders")

export const cancelMyMedicineOrderAction = async (orderId: string, reason?: string) =>
  runAction(() => httpClient.patch<IMedicineOrder>(`/medicines/my-orders/${id(orderId)}/cancel`, { reason }), "Couldn't cancel the order")

export const getMedicineOrders = async (status?: MedicineOrderStatus) =>
  httpClient.get<IMedicineOrder[]>(status ? `/medicines/orders?status=${status}` : "/medicines/orders")

export const updateMedicineOrderAction = async (orderId: string, payload: { status: MedicineOrderStatus; cancelReason?: string | null }) =>
  runAction(() => httpClient.patch<IMedicineOrder>(`/medicines/orders/${id(orderId)}`, payload), "Couldn't update the order")
