"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toasts = useUiStore((state) => state.toasts);
  const dismiss = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismiss(toast.id), 4600),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toasts, dismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 bottom-5 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:items-end"
    >
      {toasts.map((toast) => {
        const Icon = toast.tone === "error" ? AlertCircle : toast.tone === "success" ? CheckCircle2 : Info;
        return (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-[360px] items-start gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-3.5 shadow-[0_20px_60px_-20px_rgba(15,20,22,0.45)]"
          >
            <span
              className={cn(
                "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                toast.tone === "error"
                  ? "bg-[color-mix(in_srgb,#b4472f_14%,transparent)] text-[#b4472f]"
                  : toast.tone === "success"
                    ? "bg-[var(--ocean-soft)] text-[var(--ocean)]"
                    : "bg-[var(--surface-raised)] text-[var(--text-secondary)]",
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium leading-tight">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-[10px] leading-relaxed text-[var(--text-secondary)]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="grid size-5 shrink-0 place-items-center rounded-full text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <X className="size-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
