"use server"

import { runAction } from "@/lib/http/actionUtils"
import { httpClient } from "@/lib/http/httpClient"
import {
  type BedStatus,
  type IAdmission,
  type IAdmitPayload,
  type IBoardWard,
  type IDischargePayload,
  type IDoctorLeave,
  type IFollowUp,
  type IJoinWaitlistPayload,
  type ILeaveConflict,
  type ILeavePayload,
  type IWaitlistEntry,
  type IWaitlistStaffEntry,
  type IWard,
} from "@/types/hospital.types"

const id = (value: string) => encodeURIComponent(value)

// ---- doctor leave
export const getMyLeave = async () => httpClient.get<IDoctorLeave[]>("/leaves/my")
export const addMyLeaveAction = async (payload: ILeavePayload) =>
  runAction(() => httpClient.post<{ leave: IDoctorLeave; affectedAppointments: number }>("/leaves/my", payload), "Couldn't add the leave")
export const removeMyLeaveAction = async (leaveId: string) => runAction(() => httpClient.delete(`/leaves/my/${id(leaveId)}`), "Couldn't remove the leave")

export const getAllLeave = async () => httpClient.get<IDoctorLeave[]>("/leaves")
export const getLeaveConflicts = async () => httpClient.get<ILeaveConflict[]>("/leaves/conflicts")
export const addLeaveAction = async (payload: ILeavePayload & { doctorId: string }) =>
  runAction(() => httpClient.post<{ leave: IDoctorLeave; affectedAppointments: number }>("/leaves", payload), "Couldn't add the leave")
export const removeLeaveAction = async (leaveId: string) => runAction(() => httpClient.delete(`/leaves/${id(leaveId)}`), "Couldn't remove the leave")

// ---- waitlist
export const joinWaitlistAction = async (payload: IJoinWaitlistPayload) =>
  runAction(() => httpClient.post<IWaitlistEntry>("/waitlist", payload), "Couldn't join the waitlist")
export const getMyWaitlist = async () => httpClient.get<IWaitlistEntry[]>("/waitlist/my")
export const leaveWaitlistAction = async (entryId: string) => runAction(() => httpClient.delete(`/waitlist/my/${id(entryId)}`), "Couldn't leave the waitlist")
export const getWaitlist = async () => httpClient.get<IWaitlistStaffEntry[]>("/waitlist")

// ---- follow-ups
export const getMyFollowUps = async () => httpClient.get<IFollowUp[]>("/prescriptions/my-follow-ups")

// ---- wards and beds
export const getBedBoard = async () => httpClient.get<IBoardWard[]>("/wards/board")
export const getWards = async () => httpClient.get<IWard[]>("/wards")
export const createWardAction = async (payload: { name: string; floor?: string | null; dailyRate?: number }) =>
  runAction(() => httpClient.post<IWard>("/wards", payload), "Couldn't create the ward")
export const updateWardAction = async (wardId: string, payload: { name?: string; floor?: string | null; dailyRate?: number; isActive?: boolean }) =>
  runAction(() => httpClient.patch<IWard>(`/wards/${id(wardId)}`, payload), "Couldn't update the ward")
export const addBedsAction = async (wardId: string, labels: string[]) =>
  runAction(() => httpClient.post<{ added: number; skipped: number }>(`/wards/${id(wardId)}/beds`, { labels }), "Couldn't add the beds")
export const setBedStatusAction = async (bedId: string, status: Exclude<BedStatus, "OCCUPIED">) =>
  runAction(() => httpClient.patch(`/wards/beds/${id(bedId)}/status`, { status }), "Couldn't update the bed")

// ---- admissions
export const getAdmissions = async (status: "ADMITTED" | "DISCHARGED", page = 1) =>
  httpClient.get<IAdmission[]>(`/admissions?status=${status}&page=${page}&limit=20`)
export const getMyInpatients = async (status: "ADMITTED" | "DISCHARGED", page = 1) =>
  httpClient.get<IAdmission[]>(`/admissions/my-inpatients?status=${status}&page=${page}&limit=20`)
export const getMyAdmissions = async () => httpClient.get<IAdmission[]>("/admissions/my")
export const admitPatientAction = async (payload: IAdmitPayload) =>
  runAction(() => httpClient.post<IAdmission>("/admissions", payload), "Couldn't admit the patient")
export const transferPatientAction = async (admissionId: string, bedId: string) =>
  runAction(() => httpClient.patch<IAdmission>(`/admissions/${id(admissionId)}/transfer`, { bedId }), "Couldn't move the patient")
export const dischargePatientAction = async (admissionId: string, payload: IDischargePayload) =>
  runAction(() => httpClient.post<IAdmission>(`/admissions/${id(admissionId)}/discharge`, payload), "Couldn't discharge the patient")
export const getDischargeSummaryAction = async (admissionId: string) =>
  runAction(() => httpClient.get<{ url: string }>(`/admissions/${id(admissionId)}/summary`), "Couldn't open the discharge summary")
