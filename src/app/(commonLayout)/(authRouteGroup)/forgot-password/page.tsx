import ForgotPasswordForm from "@/components/modules/Auth/ForgotPasswordForm";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).auth.metaForgot };
}

const ForgotPasswordPage = async ({ searchParams }: { searchParams: Promise<{ email?: string }> }) => {
  const { email } = await searchParams;
  return <ForgotPasswordForm defaultEmail={email ?? ""} />;
};

export default ForgotPasswordPage;
