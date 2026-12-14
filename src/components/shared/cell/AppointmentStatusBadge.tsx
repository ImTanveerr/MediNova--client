"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/I18nProvider";

const APPOINTMENT_STATUS_STYLES: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  INPROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  COMPLETED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  CANCELED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export const AppointmentStatusBadge = ({ status }: { status?: string | null }) => {
  const labels = useT().patient.status as Record<string, string>;
  if (!status) return <span className="text-sm text-muted-foreground">-</span>;

  return (
    <Badge variant="outline" className={cn("border-transparent", APPOINTMENT_STATUS_STYLES[status])}>
      {labels[status] ?? status}
    </Badge>
  );
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  REFUNDED: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
};

export const PaymentStatusBadge = ({ status }: { status?: string | null }) => {
  const labels = useT().patient.status as Record<string, string>;
  if (!status) return <span className="text-sm text-muted-foreground">-</span>;

  return (
    <Badge
      variant="outline"
      className={cn("border-transparent", PAYMENT_STATUS_STYLES[status] ?? "bg-muted text-muted-foreground")}
    >
      {labels[status] ?? status}
    </Badge>
  );
};
