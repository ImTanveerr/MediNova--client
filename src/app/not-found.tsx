import { Button } from "@/components/ui/button"
import { getT } from "@/i18n/server"
import { SearchX } from "lucide-react"
import Link from "next/link"

const NotFound = async () => {
  const t = (await getT()).site.notFound
  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center outline-none">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <SearchX className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <p className="max-w-md text-muted-foreground">{t.text}</p>
      <Button asChild>
        <Link href="/">{t.home}</Link>
      </Button>
    </main>
  )
}

export default NotFound
