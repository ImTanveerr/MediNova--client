import { getT } from "@/i18n/server"
import PaymentResult from "@/components/modules/Patient/Appointments/PaymentResult"
import { Button } from "@/components/ui/button"
import Link from "next/link"

/** Stripe Checkout redirects here after payment with ?session_id=cs_... */
const PaymentSuccessPage = async ({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) => {
  const { session_id: sessionId } = await searchParams
  const t = (await getT()).svc.pages

  if (!sessionId) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <h1 className="text-xl font-semibold">{t.noPaymentTitle}</h1>
        <p className="text-sm text-muted-foreground">{t.noPaymentText}</p>
        <Button asChild>
          <Link href="/dashboard/my-appointments">{t.toAppointments}</Link>
        </Button>
      </div>
    )
  }

  return <PaymentResult sessionId={sessionId} />
}

export default PaymentSuccessPage
