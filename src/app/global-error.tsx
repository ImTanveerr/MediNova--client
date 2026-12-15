"use client" // Error boundaries must be client components.

import { useEffect } from "react"
import "./globals.css"

/*
 * Shown only when the root layout itself fails, so nothing from it is available: no translations,
 * no theme provider, no fonts. The text is in both languages, and the saved theme is applied by hand.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`

const GlobalError = ({ error, retry }: { error: unknown; retry: () => void }) => {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Same saved theme as the rest of the site, applied before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <title>Something went wrong · MediNova</title>
        <main role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p lang="bn" className="text-lg">কিছু একটা সমস্যা হয়েছে</p>
          <p className="max-w-md text-muted-foreground">
            Please try again. If it keeps happening, reload the page.
            <br />
            <span lang="bn">আবার চেষ্টা করুন। বারবার হলে পেজটি রিলোড করুন।</span>
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Try again · আবার চেষ্টা করুন
          </button>
          {digest && <p className="text-xs text-muted-foreground">Reference: {digest}</p>}
        </main>
      </body>
    </html>
  )
}

export default GlobalError
