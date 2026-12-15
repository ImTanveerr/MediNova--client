"use client" // Error boundaries must be client components.

import ErrorPanel from "@/components/shared/ErrorPanel"

const ErrorPage = ({ error, retry }: { error: unknown; retry: () => void }) => (
  <main id="main-content" tabIndex={-1} className="outline-none">
    <ErrorPanel error={error} retry={retry} />
  </main>
)

export default ErrorPage
