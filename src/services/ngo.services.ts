"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import { type INgoInquiry, type INgoInquiryPayload, type NgoInquiryStatus } from "@/types/ngo.types"

/** Public: an NGO asks to partner (no sign-in). */
export const sendNgoInquiryAction = async (payload: INgoInquiryPayload) =>
  runAction(() => httpClient.post<{ id: string }>("/ngos/inquiries", payload), "Couldn't send your request")

/** Admin. */
export const getNgoInquiries = async (status?: NgoInquiryStatus) =>
  httpClient.get<INgoInquiry[]>(`/ngos/inquiries${status ? `?status=${status}` : ""}`)

export const updateNgoInquiryAction = async (id: string, payload: { status?: NgoInquiryStatus; adminNote?: string | null }) =>
  runAction(() => httpClient.patch<INgoInquiry>(`/ngos/inquiries/${encodeURIComponent(id)}`, payload), "Couldn't update the request")
