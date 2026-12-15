import PatientsTable from "@/components/modules/Admin/PatientsManagement/PatientsTable"
import { PageSearchParams, toQueryString } from "@/lib/http/queryString"
import { getPatients } from "@/services/patient.services"
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query"

const PatientsManagementPage = async ({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>
}) => {
  const queryString = toQueryString(await searchParams)
  const queryClient = new QueryClient()

  await queryClient.prefetchQuery({
    queryKey: ["patients", queryString],
    queryFn: () => getPatients(queryString),
    staleTime: 1000 * 60,
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PatientsTable initialQueryString={queryString} />
    </HydrationBoundary>
  )
}

export default PatientsManagementPage
