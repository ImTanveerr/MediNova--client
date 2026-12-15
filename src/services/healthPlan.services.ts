"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import { withSubmissionKey } from "@/lib/http/idempotency"
import { type IHealthPlan, type IHealthPlanPayload, type IHealthPlanRequest, type PlanRequestStatus } from "@/types/healthPlan.types"

const id = (value: string) => encodeURIComponent(value)

/** Public list (no sign-in). Cached briefly; null if the API can't be reached. */
export const getPublicHealthPlans = async (): Promise<IHealthPlan[] | null> => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/health-plans`, { next: { revalidate: 120 } })
    if (!res.ok) return null
    const body = (await res.json()) as { data?: IHealthPlan[] }
    return body.data ?? null
  } catch {
    return null
  }
}

export const getAllHealthPlans = async () => httpClient.get<IHealthPlan[]>("/health-plans/all")

export const createHealthPlanAction = async (payload: IHealthPlanPayload) =>
  runAction(() => httpClient.post<IHealthPlan>("/health-plans", payload), "Couldn't create the plan")

export const updateHealthPlanAction = async (planId: string, payload: Partial<IHealthPlanPayload>) =>
  runAction(() => httpClient.patch<IHealthPlan>(`/health-plans/${id(planId)}`, payload), "Couldn't update the plan")

export const deleteHealthPlanAction = async (planId: string) =>
  runAction(() => httpClient.delete<null>(`/health-plans/${id(planId)}`), "Couldn't delete the plan")

export const requestHealthPlanAction = async (planId: string, payload: { phone: string; preferredDate?: string | null; note?: string | null }, key?: string) =>
  runAction(() => httpClient.post<IHealthPlanRequest>(`/health-plans/${id(planId)}/request`, payload, withSubmissionKey(key)), "Couldn't send the request")

export const getMyHealthPlanRequests = async () => httpClient.get<IHealthPlanRequest[]>("/health-plans/my-requests")

export const cancelMyHealthPlanRequestAction = async (requestId: string) =>
  runAction(() => httpClient.patch<IHealthPlanRequest>(`/health-plans/my-requests/${id(requestId)}/cancel`, {}), "Couldn't cancel the request")

export const getHealthPlanRequests = async (status?: PlanRequestStatus) =>
  httpClient.get<IHealthPlanRequest[]>(status ? `/health-plans/requests?status=${status}` : "/health-plans/requests")

export const updateHealthPlanRequestAction = async (requestId: string, payload: { status: PlanRequestStatus; adminNote?: string | null }) =>
  runAction(() => httpClient.patch<IHealthPlanRequest>(`/health-plans/requests/${id(requestId)}`, payload), "Couldn't update the request")
