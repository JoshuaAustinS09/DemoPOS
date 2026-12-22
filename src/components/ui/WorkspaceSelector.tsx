"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChefHat,
  CreditCard,
  LayoutDashboard,
} from "lucide-react";
import {
  WORKSPACES,
  WORKSPACE_STORAGE_KEY,
  isWorkspaceKey,
  type WorkspaceKey,
} from "./workspace-config";

const WORKSPACE_ICONS: Record<WorkspaceKey, typeof CreditCard> = {
  cashier: CreditCard,
  kitchen: ChefHat,
  owner: LayoutDashboard,
};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): WorkspaceKey | null {
  try {
    const saved = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    return isWorkspaceKey(saved) ? saved : null;
  } catch {
    return null;
  }
}

function getServerSnapshot(): WorkspaceKey | null {
  return null;
}

export function WorkspaceSelector() {
  const lastWorkspace = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const handleSelect = (key: WorkspaceKey) => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, key);
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {WORKSPACES.map((ws) => {
        const Icon = WORKSPACE_ICONS[ws.key];
        const isLast = lastWorkspace === ws.key;

        return (
          <Link
            key={ws.key}
            href={ws.href}
            onClick={() => handleSelect(ws.key)}
            className={`group flex flex-col justify-between rounded-xl border bg-surface p-6 transition-colors ${
              isLast
                ? "border-forest-green ring-1 ring-forest-green/20"
                : "border-border hover:border-forest-green/60"
            }`}
          >
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-warm-ivory text-deep-forest">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                {isLast ? (
                  <span className="rounded-md bg-forest-green/10 px-2.5 py-1 text-xs font-medium text-forest-green">
                    Terakhir dibuka
                  </span>
                ) : (
                  <span className="text-xs text-muted">{ws.deviceHint}</span>
                )}
              </div>

              <h2 className="font-display text-lg font-semibold text-charcoal">
                {ws.label}
                <span className="ml-2 text-sm font-normal text-muted">
                  {ws.englishLabel}
                </span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {ws.description}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-1.5 text-sm font-medium text-forest-green">
              <span>Masuk ruang kerja</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
