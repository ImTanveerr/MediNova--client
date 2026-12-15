"use server";

import { runAction } from "@/lib/http/actionUtils";
import { httpClient } from "@/lib/http/httpClient";
import {
  type ICreatePrescriptionPayload,
  type ICreateReviewPayload,
  type IPrescription,
  type IRatingSummary,
  type IReview,
  type IUpdatePrescriptionPayload,
  type IUpdateReviewPayload,
} from "@/types/medical.types";

// ---------- Prescriptions ----------

/** Admin: all prescriptions */
export const getAllPrescriptions = async () => httpClient.get<IPrescription[]>("/prescriptions");

/** Doctor or patient: own prescriptions */
export const getMyPrescriptions = async () =>
  httpClient.get<IPrescription[]>("/prescriptions/my-prescriptions");

export const createPrescriptionAction = async (payload: ICreatePrescriptionPayload) =>
  runAction(
    () => httpClient.post<IPrescription>("/prescriptions", payload),
    "Failed to create prescription",
  );

export const updatePrescriptionAction = async (id: string, payload: IUpdatePrescriptionPayload) =>
  runAction(
    () => httpClient.patch<IPrescription>(`/prescriptions/${id}`, payload),
    "Failed to update prescription",
  );

export const deletePrescriptionAction = async (id: string) =>
  runAction(() => httpClient.delete<null>(`/prescriptions/${id}`), "Failed to delete prescription");

// ---------- Reviews ----------

/** Public: all reviews */
export const getAllReviews = async () => httpClient.get<IReview[]>("/reviews");

/** Doctor or patient: own reviews */
export const getMyReviews = async () => httpClient.get<IReview[]>("/reviews/my-reviews");

/** Doctor: their own rating breakdown. */
export const getMyRatingSummary = async () => httpClient.get<IRatingSummary>("/reviews/my-summary");

/** Doctor: answer a review (sending again edits the reply). */
export const replyToReviewAction = async (id: string, reply: string) =>
  runAction(() => httpClient.put<IReview>(`/reviews/${encodeURIComponent(id)}/reply`, { reply }), "Couldn't save the reply");

export const deleteReviewReplyAction = async (id: string) =>
  runAction(() => httpClient.delete<IReview>(`/reviews/${encodeURIComponent(id)}/reply`), "Couldn't remove the reply");

export const createReviewAction = async (payload: ICreateReviewPayload) =>
  runAction(() => httpClient.post<IReview>("/reviews", payload), "Failed to submit review");

export const updateReviewAction = async (id: string, payload: IUpdateReviewPayload) =>
  runAction(() => httpClient.patch<IReview>(`/reviews/${id}`, payload), "Failed to update review");

export const deleteReviewAction = async (id: string) =>
  runAction(() => httpClient.delete<IReview>(`/reviews/${id}`), "Failed to delete review");
