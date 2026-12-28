"use client";

import { ShoppingBag, Users, Utensils } from "lucide-react";
import type { OrderType, RestaurantTable, TableStatus } from "@/types/database";

const TABLE_STATUS_META: Record<
  TableStatus,
  { label: string; badgeClass: string }
> = {
  available: {
    label: "Tersedia",
    badgeClass: "bg-success/10 text-success",
  },
  occupied: {
    label: "Terisi",
    badgeClass: "bg-warning/15 text-warning",
  },
  reserved: {
    label: "Dipesan",
    badgeClass: "bg-info/15 text-info",
  },
};

interface OrderTypeTablePickerProps {
  orderType: OrderType;
  tables: RestaurantTable[];
  selectedTableId: string | null;
  onOrderTypeChange: (type: OrderType) => void;
  onSelectTable: (tableId: string | null) => void;
}

export function OrderTypeTablePicker({
  orderType,
  tables,
  selectedTableId,
  onOrderTypeChange,
  onSelectTable,
}: OrderTypeTablePickerProps) {
  const availableCount = tables.filter((t) => t.status === "available").length;

  const handleOrderType = (nextType: OrderType) => {
    onOrderTypeChange(nextType);
    if (nextType === "takeaway") {
      onSelectTable(null);
    }
  };

  return (
    <section
      aria-label="Jenis pesanan dan meja"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4"
    >
      {/* Toggle Dine-in / Takeaway */}
      <div>
        <p className="mb-2 text-xs font-medium text-muted">Jenis Pesanan</p>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-border bg-warm-ivory p-1">
          <button
            type="button"
            onClick={() => handleOrderType("dine_in")}
            aria-pressed={orderType === "dine_in"}
            className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              orderType === "dine_in"
                ? "bg-deep-forest text-pure-white"
                : "text-muted hover:text-charcoal"
            }`}
          >
            <Utensils className="h-4 w-4" strokeWidth={1.75} />
            <span>Dine-in</span>
          </button>

          <button
            type="button"
            onClick={() => handleOrderType("takeaway")}
            aria-pressed={orderType === "takeaway"}
            className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              orderType === "takeaway"
                ? "bg-deep-forest text-pure-white"
                : "text-muted hover:text-charcoal"
            }`}
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span>Takeaway</span>
          </button>
        </div>
      </div>

      {/* Pilihan Meja jika Dine-in */}
      {orderType === "dine_in" ? (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted">Pilih Meja</p>
            <span className="text-[11px] text-muted">
              {availableCount} dari {tables.length} tersedia
            </span>
          </div>

          {tables.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-warm-ivory px-3 py-4 text-center text-xs text-muted">
              Belum ada data meja.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {tables.map((table) => {
                const isAvailable = table.status === "available";
                const isSelected = selectedTableId === table.id;
                const statusMeta = TABLE_STATUS_META[table.status];

                return (
                  <button
                    key={table.id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() =>
                      onSelectTable(isSelected ? null : table.id)
                    }
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-forest-green bg-forest-green/10"
                        : isAvailable
                        ? "border-border bg-surface hover:border-forest-green/50"
                        : "cursor-not-allowed border-border/70 bg-warm-ivory opacity-65"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-display text-sm font-semibold text-charcoal">
                        {table.table_number}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">
                      <Users className="h-3 w-3" strokeWidth={1.75} />
                      {table.capacity} kursi
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!selectedTableId ? (
            <p className="mt-2 text-xs text-warning">
              Pilih meja yang tersedia untuk pesanan Dine-in.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-warm-ivory px-3 py-3 text-xs text-muted">
          Pesanan dibawa pulang tidak memerlukan pemilihan meja.
        </div>
      )}
    </section>
  );
}
