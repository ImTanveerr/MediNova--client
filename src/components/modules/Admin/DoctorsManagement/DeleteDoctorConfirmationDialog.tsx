"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { deleteDoctorAction } from "@/app/(dashboardLayout)/admin/dashboard/doctors-management/_action"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { type IDoctor } from "@/types/doctor.types"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface DeleteDoctorConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctor: IDoctor | null
}

const DeleteDoctorConfirmationDialog = ({
  open,
  onOpenChange,
  doctor,
}: DeleteDoctorConfirmationDialogProps) => {
  const tx = useT().mgmt.doctorDelete
  const queryClient = useQueryClient()
  const router = useRouter()

  const { mutateAsync, isPending } = useMutation({
    mutationFn: deleteDoctorAction,
  })

  const handleConfirmDelete = async () => {
    if (!doctor) {
      toast.error(tx.doctorNotFound)
      return
    }

    const result = await mutateAsync(String(doctor.id))

    if (!result.success) {
      toast.error(result.message || tx.deleteFailed)
      return
    }

    toast.success(tx.deleted)
    onOpenChange(false)

    void queryClient.invalidateQueries({ queryKey: ["doctors"] })
    void queryClient.refetchQueries({ queryKey: ["doctors"], type: "active" })
    router.refresh()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{tx.deleteDoctor}</AlertDialogTitle>
          <AlertDialogDescription>
            {fmt(tx.confirmText, { name: doctor?.name ?? tx.thisDoctor })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{tx.cancel}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={(event) => {
              event.preventDefault()
              void handleConfirmDelete()
            }}
            disabled={isPending}
          >
            {isPending ? tx.deleting : tx.delete}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeleteDoctorConfirmationDialog