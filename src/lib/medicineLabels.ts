import { type MedicineForm } from "@/types/medicine.types"

export const FORM_LABEL: Record<MedicineForm, string> = {
  TABLET: "Tablet",
  CAPSULE: "Capsule",
  SYRUP: "Syrup",
  SUSPENSION: "Suspension",
  INJECTION: "Injection",
  CREAM: "Cream",
  OINTMENT: "Ointment",
  DROPS: "Drops",
  INHALER: "Inhaler",
  OTHER: "Other",
}

/** "per tablet", "per bottle"… for the unit price. */
export const UNIT_LABEL: Record<MedicineForm, string> = {
  TABLET: "per tablet",
  CAPSULE: "per capsule",
  SYRUP: "per bottle",
  SUSPENSION: "per bottle",
  INJECTION: "per vial",
  CREAM: "per tube",
  OINTMENT: "per tube",
  DROPS: "per bottle",
  INHALER: "per inhaler",
  OTHER: "each",
}
