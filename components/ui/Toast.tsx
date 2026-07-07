"use client";
// =============================================================================
// LibSpace — Toast UI Component (SVG icons, no emoji)
// =============================================================================

import { useToast } from "@/lib/toast-context";
import { ToastVariant } from "@/lib/types";
import {
  IconCheckCircle,
  IconXCircle,
  IconWarning,
  IconInfo,
  IconX,
} from "@/components/ui/Icons";

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "bg-emerald-500 text-white border-emerald-600",
  error:   "bg-rose-500 text-white border-rose-600",
  warning: "bg-amber-400 text-slate-900 border-amber-500",
  info:    "bg-blue-600 text-white border-blue-700",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const cls = "w-4 h-4 shrink-0 mt-0.5";
  switch (variant) {
    case "success": return <IconCheckCircle className={cls} />;
    case "error":   return <IconXCircle className={cls} />;
    case "warning": return <IconWarning className={cls} />;
    case "info":    return <IconInfo className={cls} />;
  }
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi"
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className={[
            "flex items-start gap-3 px-4 py-3 rounded-2xl shadow-lg border",
            "pointer-events-auto animate-slide-in",
            VARIANT_STYLES[toast.variant],
          ].join(" ")}
        >
          <ToastIcon variant={toast.variant} />
          <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
          <button
            onClick={() => dismissToast(toast.id)}
            aria-label="Tutup notifikasi"
            className="ml-auto shrink-0 opacity-60 hover:opacity-100 transition-opacity"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
