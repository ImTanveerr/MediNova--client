"use server"

import {
  bookAppointment,
  bookAppointmentWithPayLater,
  initiateAppointmentPayment,
} from "@/services/appointment.services"
import { errorMessageFor, localizeMessage } from "@/lib/http/actionUtils"
import { type ApiErrorResponse, type ApiResponse } from "@/types/api.types"
import {
  type IBookAppointmentPayload,
  type IBookAppointmentResult,
  type IInitiatePaymentResult,
} from "@/types/appointment.types"
import { bookAppointmentServerZodSchema } from "@/validations/appointment.validation"

export const bookAppointmentAction = async (
  payload: IBookAppointmentPayload,
  key?: string,
): Promise<ApiResponse<IBookAppointmentResult> | ApiErrorResponse> => {
  const parsedPayload = bookAppointmentServerZodSchema.safeParse(payload)

  if (!parsedPayload.success) {
    return {
      success: false,
      message: await localizeMessage(parsedPayload.error.issues[0]?.message || "Invalid appointment selection"),
    }
  }

  try {
    return await bookAppointment(parsedPayload.data, key)
  } catch (error: unknown) {
    return {
      success: false,
      message: await errorMessageFor(error, "Failed to book appointment"),
    }
  }
}

export const bookAppointmentWithPayLaterAction = async (
  payload: IBookAppointmentPayload,
  key?: string,
): Promise<ApiResponse<IBookAppointmentResult> | ApiErrorResponse> => {
  const parsedPayload = bookAppointmentServerZodSchema.safeParse(payload)

  if (!parsedPayload.success) {
    return {
      success: false,
      message: await localizeMessage(parsedPayload.error.issues[0]?.message || "Invalid appointment selection"),
    }
  }

  try {
    return await bookAppointmentWithPayLater(parsedPayload.data, key)
  } catch (error: unknown) {
    return {
      success: false,
      message: await errorMessageFor(error, "Failed to book appointment with pay later"),
    }
  }
}

export const initiateAppointmentPaymentAction = async (
  appointmentId: string,
  key?: string,
): Promise<ApiResponse<IInitiatePaymentResult> | ApiErrorResponse> => {
  if (!appointmentId) {
    return {
      success: false,
      message: "Invalid appointment id",
    }
  }

  try {
    return await initiateAppointmentPayment(appointmentId, key)
  } catch (error: unknown) {
    return {
      success: false,
      message: await errorMessageFor(error, "Failed to initiate payment"),
    }
  }
}