"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChefHat, CreditCard, LayoutDashboard, Store } from "lucide-react";
import {
  WORKSPACES,
  WORKSPACE_STORAGE_KEY,
  type WorkspaceKey,
} from "./workspace-config";

const WORKSPACE_ICONS: Record<WorkspaceKey, typeof CreditCard> = {
  cashier: CreditCard,
  kitchen: ChefHat,
  owner: LayoutDashboard,
};

interface WorkspaceSwitcherProps {
  active: WorkspaceKey;
}

export function WorkspaceSwitcher({ active }: WorkspaceSwitcherProps) {
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, active);
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }
  }, [active]);

  const handleSwitch = (key: WorkspaceKey) => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, key);
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-charcoal transition-opacity hover:opacity-80"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-deep-forest text-pure-white">
            <Store className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-sm font-semibold text-charcoal">
              Rasa &amp; Co. Kitchen
            </span>
            <span className="text-[11px] text-muted">
              Siteworthy POS · Demo
            </span>
          </div>
        </Link>

        <nav
          aria-label="Pilih ruang kerja"
          className="flex items-center gap-1 rounded-lg border border-border bg-warm-ivory p-1"
        >
          {WORKSPACES.map((ws) => {
            const Icon = WORKSPACE_ICONS[ws.key];
            const isActive = ws.key === active;

            return (
              <Link
                key={ws.key}
                href={ws.href}
                onClick={() => handleSwitch(ws.key)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-deep-forest text-pure-white"
                    : "text-muted hover:text-charcoal"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{ws.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
