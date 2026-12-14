export const MEDICINE_FORMS = ["TABLET", "CAPSULE", "SYRUP", "SUSPENSION", "INJECTION", "CREAM", "OINTMENT", "DROPS", "INHALER", "OTHER"] as const
export type MedicineForm = (typeof MEDICINE_FORMS)[number]

export interface IMedicine {
  id: string
  name: string
  genericName: string
  strength: string | null
  form: MedicineForm
  manufacturer: string | null
  unitPrice: number
  requiresPrescription: boolean
  isActive: boolean
}

export type IMedicinePayload = Omit<IMedicine, "id" | "isActive" | "requiresPrescription"> & { requiresPrescription?: boolean; isActive?: boolean }

export interface IMedicinePage {
  meta: { page: number; limit: number; total: number; totalPages: number }
  data: IMedicine[]
}

export type MedicineOrderStatus = "PENDING" | "CONFIRMED" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED"

export interface IMedicineOrder {
  id: string
  status: MedicineOrderStatus
  total: number
  deliveryAddress: string
  phone: string
  note: string | null
  cancelReason: string | null
  deliveredAt: string | null
  createdAt: string
  items: { id: string; name: string; unitPrice: number; quantity: number; medicine: { strength: string | null; form: MedicineForm; requiresPrescription: boolean } }[]
  patient: { id: string; name: string; email: string; contactNumber: string | null }
  prescription: { id: string; createdAt: string; pdfUrl: string | null; doctor: { name: string } } | null
}

export interface ICreateMedicineOrderPayload {
  items: { medicineId: string; quantity: number }[]
  prescriptionId?: string | null
  deliveryAddress: string
  phone: string
  note?: string | null
}
