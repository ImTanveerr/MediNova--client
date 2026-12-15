import DoctorsTable from "@/components/modules/Admin/DoctorsManagement/DoctorsTable";
import { PageSearchParams, toQueryString } from "@/lib/http/queryString";
import { getAllSpecialties, getDoctors } from "@/services/doctor.services";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

const DoctorsManagementPage = async ({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) => {
  const queryString = toQueryString(await searchParams);

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["doctors", queryString],
    queryFn: () => getDoctors(queryString),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 6, // 6 hours
  });

  await queryClient.prefetchQuery({
    queryKey: ["specialties"],
    queryFn: () => getAllSpecialties(),
    staleTime: 1000 * 60 * 60 * 6, // 6 hours
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DoctorsTable initialQueryString={queryString} />
    </HydrationBoundary>
  );
};

export default DoctorsManagementPage