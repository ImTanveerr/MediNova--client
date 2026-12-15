import PaymentsTable from "@/components/modules/Admin/PaymentsManagement/PaymentsTable"
import { PageSearchParams, toQueryString } from "@/lib/http/queryString"
import { getPayments, getPaymentSummary } from "@/services/payment.services"
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query"

const PaymentsManagementPage = async ({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>
}) => {
  const queryString = toQueryString(await searchParams)
  const queryClient = new QueryClient()

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["payments", queryString],
      queryFn: () => getPayments(queryString),
      staleTime: 1000 * 60,
    }),
    queryClient.prefetchQuery({ queryKey: ["payment-summary"], queryFn: getPaymentSummary, staleTime: 1000 * 60 }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PaymentsTable initialQueryString={queryString} />
    </HydrationBoundary>
  )
}

export default PaymentsManagementPage
