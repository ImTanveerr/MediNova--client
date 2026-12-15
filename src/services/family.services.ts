"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import { type IFamilyMember, type IFamilyMemberPayload } from "@/types/appointment.types"

const path = (id: string) => `/family/${encodeURIComponent(id)}`

/** Patient: people they book visits for. */
export const getMyFamily = async () => httpClient.get<IFamilyMember[]>("/family")

export const addFamilyMemberAction = async (payload: IFamilyMemberPayload) =>
  runAction(() => httpClient.post<IFamilyMember>("/family", payload), "Couldn't add the family member")

export const updateFamilyMemberAction = async (id: string, payload: Partial<IFamilyMemberPayload>) =>
  runAction(() => httpClient.patch<IFamilyMember>(path(id), payload), "Couldn't update the family member")

export const removeFamilyMemberAction = async (id: string) =>
  runAction(() => httpClient.delete<{ id: string }>(path(id)), "Couldn't remove the family member")
