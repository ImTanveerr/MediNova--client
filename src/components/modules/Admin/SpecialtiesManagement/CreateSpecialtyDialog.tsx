"use client"
import { fmt } from "@/i18n/define"
import { useT } from "@/i18n/I18nProvider"

import { FormInput, FormTextarea } from "@/components/shared/form/FormInput"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { createSpecialtyAction } from "@/services/specialty.services"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ImagePlus, Loader2, Plus, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

const MAX_ICON_BYTES = 2 * 1024 * 1024
/** Same rule as the backend: JPG, PNG or WebP (SVG can carry scripts, so it is not accepted). */
const ICON_TYPES = ["image/jpeg", "image/png", "image/webp"]

const CreateSpecialtyDialog = ({ existingTitles }: { existingTitles: string[] }) => {
  const tx = useT().mgmt.specialtyCreate
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [icon, setIcon] = useState<File | null>(null)
  const [errors, setErrors] = useState<{ title?: string; icon?: string }>({})

  const previewUrl = useMemo(() => (icon ? URL.createObjectURL(icon) : null), [icon])
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const reset = () => {
    setTitle("")
    setDescription("")
    setIcon(null)
    setErrors({})
  }

  const { mutateAsync, isPending } = useMutation({ mutationFn: createSpecialtyAction })

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    event.target.value = ""
    if (!file) return
    if (!ICON_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, icon: tx.pleaseChooseImageFile }))
      return
    }
    if (file.size > MAX_ICON_BYTES) {
      setErrors((prev) => ({ ...prev, icon: tx.iconMust2Mb }))
      return
    }
    setErrors((prev) => ({ ...prev, icon: undefined }))
    setIcon(file)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      setErrors({ title: tx.titleRequired })
      return
    }
    if (trimmedTitle.length > 100) {
      setErrors({ title: tx.titleMustMost100 })
      return
    }
    if (existingTitles.some((existing) => existing.toLowerCase() === trimmedTitle.toLowerCase())) {
      setErrors({ title: tx.specialtyTitleAlreadyExists })
      return
    }

    const formData = new FormData()
    formData.append("title", trimmedTitle)
    if (description.trim()) formData.append("description", description.trim())
    if (icon) formData.append("file", icon)

    const result = await mutateAsync(formData)
    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(fmt(tx.created, { name: trimmedTitle }))
    setOpen(false)
    reset()
    void queryClient.invalidateQueries({ queryKey: ["specialties"] })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          {tx.addSpecialty}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{tx.addSpecialty}</DialogTitle>
            <DialogDescription>
              {tx.specialtiesAssignedDoctorsLet}
            </DialogDescription>
          </DialogHeader>

          <FormInput
            id="specialty-title"
            label={tx.title}
            placeholder={tx.eGCardiology}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={errors.title}
            autoComplete="off"
          />

          <FormTextarea
            id="specialty-description"
            label={tx.descriptionOptional}
            placeholder={tx.whatDoesSpecialtyCover}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <div className="space-y-1.5">
            <Label htmlFor="specialty-icon" className={errors.icon ? "text-destructive" : undefined}>
              Icon (optional)
            </Label>
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14 rounded-lg">
                {previewUrl && <AvatarImage src={previewUrl} alt={tx.iconPreview} className="object-cover" />}
                <AvatarFallback className="rounded-lg">
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  {icon ? tx.changeImage : tx.uploadImage}
                </Button>
                {icon && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIcon(null)}>
                    <X className="h-4 w-4" />
                    {tx.remove}
                  </Button>
                )}
              </div>
              <input
                ref={fileInputRef}
                id="specialty-icon"
                type="file"
                accept={ICON_TYPES.join(",")}
                className="sr-only"
                onChange={handleFileChange}
              />
            </div>
            {errors.icon ? (
              <p role="alert" className="text-sm text-destructive">{errors.icon}</p>
            ) : (
              <p className="text-xs text-muted-foreground">{icon ? icon.name : tx.pngJpgSvgUp}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              {tx.cancel}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? tx.creating : tx.createSpecialty}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateSpecialtyDialog
