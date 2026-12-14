import { getT } from "@/i18n/server"
import { Loader2 } from "lucide-react"

export default async function Loading() {
  const t = await getT()
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      {t.common.loading}
    </div>
  )
}
