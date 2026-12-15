"use client"
import { useT } from "@/i18n/I18nProvider"

import { FormInput, zodFieldErrors } from "@/components/shared/form/FormInput"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createAdminAction, updateAdminAction } from "@/services/admin.services"
import { type IAdmin } from "@/types/admin.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { z } from "zod"

// Mirrors the backend's createAdminZodSchema / updateAdminZodSchema.
const contactSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || (value.length >= 11 && value.length <= 14), "Contact number must be 11-14 characters")

const createSchema = z.object({
  name: z.string().trim().min(5, "Name must be at least 5 characters").max(30, "Name must be at most 30 characters"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(20, "Password must be at most 20 characters"),
  contactNumber: contactSchema,
  role: z.enum(["ADMIN", "SUPER_ADMIN"]),
})

const editSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(30, "Name must be at most 30 characters"),
  contactNumber: contactSchema,
})

interface AdminFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When set, the dialog edits this admin; otherwise it creates a new one. */
  admin?: IAdmin | null
  /** Show the "Super admin" role option (signed-in super admins only). */
  canCreateSuperAdmin?: boolean
}

const emptyValues = { name: "", email: "", password: "", contactNumber: "", role: "ADMIN" as "ADMIN" | "SUPER_ADMIN" }

const AdminFormDialog = ({ open, onOpenChange, admin, canCreateSuperAdmin = false }: AdminFormDialogProps) => {
  const tx = useT().mgmt.adminForm
  const isEdit = !!admin
  const queryClient = useQueryClient()
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)

  // Reset the form whenever the dialog opens for a different target.
  const key = open ? (admin?.id ?? "new") : null
  if (key !== prevKey) {
    setPrevKey(key)
    setErrors({})
    setValues(
      admin
        ? { ...emptyValues, name: admin.name, email: admin.email, contactNumber: admin.contactNumber ?? "" }
        : emptyValues,
    )
  }

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      if (isEdit && admin) {
        const parsed = editSchema.safeParse(values)
        if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) }
        return updateAdminAction(admin.id, {
          admin: {
            name: parsed.data.name,
            ...(parsed.data.contactNumber ? { contactNumber: parsed.data.contactNumber } : {}),
          },
        })
      }

      const parsed = createSchema.safeParse(values)
      if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error.issues) }
      return createAdminAction({
        password: parsed.data.password,
        role: parsed.data.role,
        admin: {
          name: parsed.data.name,
          email: parsed.data.email,
          ...(parsed.data.contactNumber ? { contactNumber: parsed.data.contactNumber } : {}),
        },
      })
    },
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const result = await mutateAsync()

    if ("fieldErrors" in result) {
      setErrors(result.fieldErrors)
      return
    }
    if (!result.success) {
      toast.error(result.message)
      return
    }

    if (isEdit) {
      toast.success(tx.adminUpdated)
    } else if ((result.data as { welcomeEmailSent?: boolean } | undefined)?.welcomeEmailSent === false) {
      toast.warning(tx.adminCreatedButWelcome)
    } else {
      toast.success(tx.adminCreatedTheirSign)
    }
    onOpenChange(false)
    void queryClient.invalidateQueries({ queryKey: ["admins"] })
  }

  const set = (field: keyof typeof emptyValues) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? tx.editAdmin : tx.createAdmin}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? tx.updateAdminSName
                : tx.newAdminSignsEmail}
            </DialogDescription>
          </DialogHeader>

          <FormInput id="admin-name" label={tx.fullName} value={values.name} onChange={set("name")} error={errors.name} autoComplete="off" />

          {!isEdit && (
            <>
              <FormInput id="admin-email" label={tx.email} type="email" value={values.email} onChange={set("email")} error={errors.email} autoComplete="off" />
              <FormInput
                id="admin-password"
                label={tx.temporaryPassword}
                type="password"
                value={values.password}
                onChange={set("password")}
                error={errors.password}
                hint={tx.t620Characters}
                autoComplete="new-password"
              />
            </>
          )}

          <FormInput
            id="admin-contact"
            label={tx.contactNumberOptional}
            value={values.contactNumber}
            onChange={set("contactNumber")}
            error={errors.contactNumber}
            placeholder={tx.t01xxxxxxxxx}
          />

          {/* Only a super admin may create another super admin (the API enforces this too). */}
          {!isEdit && canCreateSuperAdmin && (
            <div className="space-y-1.5">
              <Label htmlFor="admin-role">{tx.role}</Label>
              <Select
                value={values.role}
                onValueChange={(role) => setValues((prev) => ({ ...prev, role: role as "ADMIN" | "SUPER_ADMIN" }))}
              >
                <SelectTrigger id="admin-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">{tx.admin}</SelectItem>
                  <SelectItem value="SUPER_ADMIN">{tx.superAdmin}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {tx.cancel}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? tx.saveChanges : tx.createAdmin}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AdminFormDialog
