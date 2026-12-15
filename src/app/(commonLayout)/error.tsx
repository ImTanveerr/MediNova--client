"use client" // Error boundaries must be client components.

import ErrorPanel from "@/components/shared/ErrorPanel"

// A crashed public page keeps the navbar and footer around the message.
const PublicPageError = ({ error, retry }: { error: unknown; retry: () => void }) => <ErrorPanel error={error} retry={retry} />

export default PublicPageError
