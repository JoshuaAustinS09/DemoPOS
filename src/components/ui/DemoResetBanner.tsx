"use client";

import { RefreshCw, X } from "lucide-react";

interface DemoResetBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function DemoResetBanner({ message, onDismiss }: DemoResetBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-xl border border-info/30 bg-info/10 px-4 py-3 text-xs text-charcoal"
    >
      <div className="flex items-center gap-2">
        <RefreshCw className="h-4 w-4 shrink-0 text-info" strokeWidth={1.75} />
        <p className="font-medium">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup pemberitahuan reset demo"
        className="rounded-md p-1 text-muted hover:bg-surface hover:text-charcoal"
      >
        <X className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
