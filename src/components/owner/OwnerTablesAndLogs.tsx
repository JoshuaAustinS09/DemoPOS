"use client";

import { Activity, Users } from "lucide-react";
import type {
  ActorRole,
  ActivityLog,
  RestaurantTable,
  TableStatus,
} from "@/types/database";

const TABLE_STATUS_META: Record<
  TableStatus,
  { label: string; badgeClass: string; borderClass: string }
> = {
  available: {
    label: "Available",
    badgeClass: "bg-success/10 text-success",
    borderClass: "border-border",
  },
  occupied: {
    label: "Occupied",
    badgeClass: "bg-warning/15 text-warning",
    borderClass: "border-warning/40",
  },
  reserved: {
    label: "Reserved",
    badgeClass: "bg-info/15 text-info",
    borderClass: "border-info/40",
  },
};

const ROLE_BADGE: Record<ActorRole, { label: string; className: string }> = {
  cashier: { label: "Kasir", className: "bg-forest-green/10 text-forest-green" },
  kitchen: { label: "Dapur", className: "bg-warning/15 text-warning" },
  owner: { label: "Owner", className: "bg-info/15 text-info" },
  system: { label: "Sistem", className: "bg-warm-ivory text-muted" },
};

function formatDateTimeWib(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface OwnerTablesAndLogsProps {
  tables: RestaurantTable[];
  activityLogs: ActivityLog[];
}

export function OwnerTablesAndLogs({
  tables,
  activityLogs,
}: OwnerTablesAndLogsProps) {
  const availableCount = tables.filter((t) => t.status === "available").length;
  const occupiedCount = tables.filter((t) => t.status === "occupied").length;
  const reservedCount = tables.filter((t) => t.status === "reserved").length;

  return (
    <section
      aria-label="Ringkasan meja dan riwayat aktivitas"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Ringkasan Meja */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-charcoal">
              Ringkasan Meja
            </h2>
            <p className="text-xs text-muted">
              {availableCount} available · {occupiedCount} occupied ·{" "}
              {reservedCount} reserved
            </p>
          </div>
        </div>

        {tables.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-warm-ivory text-xs text-muted">
            Belum ada data meja.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
            {tables.map((table) => {
              const meta = TABLE_STATUS_META[table.status];
              return (
                <div
                  key={table.id}
                  className={`flex flex-col gap-1.5 rounded-lg border bg-warm-ivory/40 p-3 ${meta.borderClass}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold text-charcoal">
                      {table.table_number}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                    <Users className="h-3 w-3" strokeWidth={1.75} />
                    {table.capacity} kursi
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Riwayat Aktivitas */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-deep-forest" strokeWidth={1.75} />
          <div>
            <h2 className="font-display text-sm font-semibold text-charcoal">
              Riwayat Aktivitas
            </h2>
            <p className="text-xs text-muted">
              {activityLogs.length} aktivitas operasional terbaru
            </p>
          </div>
        </div>

        {activityLogs.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-warm-ivory text-xs text-muted">
            Belum ada aktivitas tercatat.
          </div>
        ) : (
          <ul className="flex max-h-[420px] flex-col divide-y divide-border/70 overflow-y-auto pr-1">
            {activityLogs.map((log) => {
              const roleMeta = ROLE_BADGE[log.actor_role] ?? ROLE_BADGE.system;
              return (
                <li
                  key={log.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${roleMeta.className}`}
                      >
                        {roleMeta.label}
                      </span>
                      <span className="text-xs font-medium text-charcoal">
                        {log.description}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">
                    {formatDateTimeWib(log.created_at)} WIB
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
