"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import { withSubmissionKey } from "@/lib/http/idempotency"
import {
  type IAppointment,
  type IBookAppointmentPayload,
  type IBookAppointmentResult,
  type IInitiatePaymentResult,
} from "@/types/appointment.types"

export const bookAppointment = async (payload: IBookAppointmentPayload, key?: string) => {
  try {
    return await httpClient.post<IBookAppointmentResult>("/appointments/book-appointment", payload, withSubmissionKey(key))
  } catch (error) {
    throw error
  }
}

export const bookAppointmentWithPayLater = async (payload: IBookAppointmentPayload, key?: string) => {
  try {
    return await httpClient.post<IBookAppointmentResult>(
      "/appointments/book-appointment-with-pay-later",
      payload,
      withSubmissionKey(key),
    )
  } catch (error) {
    throw error
  }
}

export const initiateAppointmentPayment = async (appointmentId: string, key?: string) => {
  try {
    return await httpClient.post<IInitiatePaymentResult>(
      `/appointments/initiate-payment/${appointmentId}`,
      {},
      withSubmissionKey(key),
    )
  } catch (error) {
    throw error
  }
}

export const getMyAppointments = async () => {
  try {
    return await httpClient.get<IAppointment[]>("/appointments/my-appointments")
  } catch (error) {
    throw error
  }
}

/** Admin: every appointment in the system (includes doctor, patient, payment) */
export const getAllAppointments = async () => {
  return await httpClient.get<IAppointment[]>("/appointments/all-appointments")
}

/** Patient: cancel. Doctor: SCHEDULED → INPROGRESS → COMPLETED / CANCELED. Admin: any. */
export const changeAppointmentStatusAction = async (id: string, status: string) =>
  runAction(
    () => httpClient.patch<IAppointment>(`/appointments/change-appointment-status/${id}`, { status }),
    "Failed to update appointment status",
  )

/** Patient: move an upcoming visit to another session of the same doctor (new serial there). */
export const rescheduleAppointmentAction = async (id: string, payload: { date: string; startTime: string }) =>
  runAction(
    () => httpClient.patch<IAppointment>(`/appointments/${encodeURIComponent(id)}/reschedule`, payload),
    "Couldn't move the visit",
  )

/** Doctor/admin: the called patient isn't here (noShow true), or they turned up after all (false). */
export const setNoShowAction = async (id: string, noShow: boolean) =>
  runAction(
    () => httpClient.patch<IAppointment>(`/appointments/${id}/no-show`, { noShow }),
    "Failed to update the visit",
  )

export interface IVerifiedPayment {
  id: string
  paymentStatus: "PAID" | "UNPAID"
  tokenNumber: number | null
  tokenCode: string | null
  checkoutStatus: "paid" | "unpaid" | "no_payment_required"
  payment: { amount: number; invoiceUrl: string | null; transactionId: string } | null
  doctor: { name: string }
  sessionStart: string
  sessionEnd: string
  expectedTime: string
}

/** Asks the backend to confirm a Stripe Checkout session (fallback for a delayed/missing webhook). */
export const verifyCheckoutSessionAction = async (sessionId: string) =>
  runAction(
    () => httpClient.get<IVerifiedPayment>(`/payments/verify-session/${encodeURIComponent(sessionId)}`),
    "Couldn't confirm the payment",
  )
