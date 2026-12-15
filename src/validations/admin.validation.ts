import { z } from "zod"
import { strongPasswordSchema } from "./auth.validation"

/*
 * The admin/staff account form. Mirrors the backend's createAdminZodSchema and
 * updateAdminZodSchema; contracts/validation-rules.json keeps both sides in step.
 */

/** Optional: empty, or 11-14 characters. */
const contactSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || (value.length >= 11 && value.length <= 14), "Contact number must be 11-14 characters")

export const createAdminFormSchema = z.object({
  name: z.string().trim().min(5, "Name must be at least 5 characters").max(30, "Name must be at most 30 characters"),
  email: z.email("Enter a valid email address"),
  password: strongPasswordSchema,
  contactNumber: contactSchema,
  role: z.enum(["ADMIN", "SUPER_ADMIN", "RECEPTIONIST", "NURSE", "LAB_TECHNICIAN", "PHARMACIST"]),
})

export const editAdminFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(30, "Name must be at most 30 characters"),
  contactNumber: contactSchema,
})
