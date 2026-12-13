import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface ToastBannerProps {
  variant: "success" | "error";
  message: string;
  onDismiss?: () => void;
}

export function ToastBanner({ variant, message, onDismiss }: ToastBannerProps) {
  const isSuccess = variant === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`animate-slide-down flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-sm shadow-sm ${
        isSuccess
          ? "border-orange-200 bg-orange-50/90 text-black"
          : "border-rose-300 bg-rose-50/95 text-rose-800"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-orange-500" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
        )}
        <span className="font-medium">{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
