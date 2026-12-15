import AudienceSection from "@/components/modules/Home/AudienceSection";
import DoctorsShowcase from "@/components/modules/Home/DoctorsShowcase";
import FinalCta from "@/components/modules/Home/FinalCta";
import LandingHero from "@/components/modules/Home/LandingHero";
import BentoSection from "@/components/modules/Home/BentoSection";
import DepartmentsSection from "@/components/modules/Home/DepartmentsSection";
import ReviewsAndFaq from "@/components/modules/Home/ReviewsAndFaq";
import StepsSection from "@/components/modules/Home/StepsSection";
import { BRAND } from "@/lib/brand";
import { getHomepageData } from "@/services/public.services";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getT()).home;
  return { title: { absolute: `${BRAND.name} — ${meta.title}` }, description: meta.description };
}

export default async function Home() {
  const [data, cookieStore] = await Promise.all([getHomepageData(), cookies()]);
  const isLoggedIn = Boolean(cookieStore.get("accessToken")?.value);

  return (
    <>
      <LandingHero
        doctorCount={data.doctorCount}
        departmentCount={data.specialties.length}
        isLoggedIn={isLoggedIn}
      />
      <DepartmentsSection specialties={data.specialties} />
      <BentoSection
        doctorCount={data.doctorCount}
        departmentCount={data.specialties.length}
        averageRating={data.averageRating}
        reviewCount={data.reviewCount}
      />
      <DoctorsShowcase specialties={data.specialties} doctors={data.doctors} doctorCount={data.doctorCount} />
      <StepsSection />
      <AudienceSection />
      <ReviewsAndFaq
        reviews={data.featuredReviews}
        reviewCount={data.reviewCount}
        averageRating={data.averageRating}
        bookingWindowDays={data.bookingWindowDays}
      />
      <FinalCta isLoggedIn={isLoggedIn} />
    </>
  );
}
