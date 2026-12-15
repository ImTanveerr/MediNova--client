"use client";
import { useT } from "@/i18n/I18nProvider";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCw } from "lucide-react";

export const QueryError = ({ message, onRetry, retrying }: { message?: string; onRetry?: () => void; retrying?: boolean }) => {
  const t = useT().dash.query;
  return (
  <Alert variant="destructive">
    <AlertCircle className="h-4 w-4" />
    <AlertTitle>{t.errorTitle}</AlertTitle>
    <AlertDescription>
      <p>{message || t.errorHint}</p>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry} disabled={retrying}>
          <RotateCw className={retrying ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          {retrying ? t.retrying : t.retry}
        </Button>
      )}
    </AlertDescription>
  </Alert>
  );
};
