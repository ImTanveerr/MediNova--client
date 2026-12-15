import ResetPasswordForm from "@/components/modules/Auth/ResetPasswordForm";
import { getDefaultDashboardRoute, type UserRole } from "@/lib/auth/authUtils";
import { getCurrentUser } from "@/lib/auth/currentUser";
import { redirect } from "next/navigation";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).auth.metaReset };
}

interface ResetPasswordPageProps {
  searchParams: Promise<{ email?: string }>;
}

/**
 * Two flows share this page:
 * - First login: signed in with a temporary password (needPasswordChange) — e.g. a doctor created
 *   by an admin. They set their own password and go to their dashboard.
 * - Forgot password: logged out, reset with the 6-digit code emailed from /forgot-password.
 */
const ResetPasswordPage = async ({ searchParams }: ResetPasswordPageProps) => {
  const { email } = await searchParams;
  const user = await getCurrentUser();

  if (user?.needPasswordChange) {
    const role = user.role as UserRole;
    return (
      <ResetPasswordForm
        mode="first-login"
        name={user.name ?? "there"}
        role={role}
        dashboardHref={getDefaultDashboardRoute(role)}
      />
    );
  }

  if (user) {
    // Signed in and no reset needed: use Change Password instead.
    redirect(getDefaultDashboardRoute(user.role as UserRole));
  }

  if (!email) {
    redirect("/forgot-password");
  }

  return <ResetPasswordForm mode="otp" email={email} />;
};

export default ResetPasswordPage;
