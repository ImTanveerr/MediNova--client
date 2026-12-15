import { getCurrentUser } from "@/lib/auth/currentUser"
import { LOCALE_TAG } from "@/i18n/config"
import { getLocale, getT } from "@/i18n/server"
import { clinicGreeting } from "@/lib/greeting"
import { getMyStats } from "@/services/dashboard.services"
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query"

interface DashboardProps {
  greeting: string
  dateLabel: string
  name?: string
}

/**
 * Server wrapper shared by the three dashboards: prefetches GET /stats (in parallel with the
 * cached current user) so the page arrives with data instead of a loading skeleton.
 */
const DashboardPage = async ({
  role,
  Content,
}: {
  role: "admin" | "doctor" | "patient" | "staff"
  Content: React.ComponentType<DashboardProps>
}) => {
  const queryClient = new QueryClient()
  const [user] = await Promise.all([
    getCurrentUser(),
    // errors are swallowed here; the client query retries and shows an error state
    queryClient.prefetchQuery({ queryKey: ["dashboard-stats", role], queryFn: () => getMyStats() }),
  ])
  const [t, locale] = await Promise.all([getT(), getLocale()])
  const { greeting, dateLabel } = clinicGreeting(t.dash.greeting, LOCALE_TAG[locale])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content greeting={greeting} dateLabel={dateLabel} name={user?.name} />
    </HydrationBoundary>
  )
}

export default DashboardPage
