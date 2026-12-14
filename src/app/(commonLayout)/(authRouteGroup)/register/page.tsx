import RegisterForm from "@/components/modules/Auth/RegisterForm";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).auth.metaRegister };
}

const RegisterPage = () => {
  return <RegisterForm />;
};

export default RegisterPage;
