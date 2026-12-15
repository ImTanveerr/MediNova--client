"use client" // Error boundaries must be client components.

import ErrorPanel from "@/components/shared/ErrorPanel"

// A crash here stays inside this page: the sidebar and navbar keep working.
const DashboardError = ({ error, retry }: { error: unknown; retry: () => void }) => (
  <ErrorPanel error={error} retry={retry} homeHref="/doctor/dashboard" />
)

export default DashboardError
