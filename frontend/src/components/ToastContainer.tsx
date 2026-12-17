import React from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useAuth } from "../store/AuthContext";

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAuth();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const icon =
          t.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
          ) : t.type === "warning" ? (
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          ) : t.type === "error" ? (
            <XCircle className="h-4 w-4 text-[#EF4444]" />
          ) : (
            <Info className="h-4 w-4 text-[#2563EB]" />
          );

        return (
          <div
            key={t.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-xl dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC]"
          >
            <div className="flex items-center gap-2.5">
              {icon}
              <span>{t.title}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
