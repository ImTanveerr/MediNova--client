import LoginForm from "@/components/modules/Auth/LoginForm";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).auth.metaLogin };
}

interface LoginParams {
  searchParams: Promise<{ redirect?: string; email?: string }>;
}

const LoginPage = async ({ searchParams }: LoginParams) => {
  const params = await searchParams;
  const redirectPath = params.redirect;
  return (
    <LoginForm redirectPath={redirectPath} defaultEmail={params.email ?? ""}/>
  )
}

export default LoginPage
