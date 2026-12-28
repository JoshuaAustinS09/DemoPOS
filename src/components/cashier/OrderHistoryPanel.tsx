"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Printer,
  XCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type {
  KitchenTicket,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
  RestaurantTable,
} from "@/types/database";

export interface CashierOrderRecord extends Order {
  order_items: OrderItem[];
  payments: Payment[];
  kitchen_ticket: KitchenTicket | null;
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Menunggu Dapur",
    badgeClass: "bg-warning/15 text-warning",
  },
  preparing: {
    label: "Disiapkan",
    badgeClass: "bg-info/15 text-info",
  },
  ready: {
    label: "Siap Disajikan",
    badgeClass: "bg-success/15 text-success",
  },
  completed: {
    label: "Selesai",
    badgeClass: "bg-deep-forest/10 text-deep-forest",
  },
  cancelled: {
    label: "Dibatalkan",
    badgeClass: "bg-danger/15 text-danger",
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  paid: { label: "Dibayar", className: "text-success" },
  refunded: { label: "Refunded", className: "text-danger" },
  unpaid: { label: "Belum Bayar", className: "text-warning" },
};

function formatTimeWib(iso: string): string {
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

interface OrderHistoryPanelProps {
  orders: CashierOrderRecord[];
  tables: RestaurantTable[];
  actionOrderId: string | null;
  actionError: string | null;
  onCompleteOrder: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onViewReceipt: (order: CashierOrderRecord) => void;
}

export function OrderHistoryPanel({
  orders,
  tables,
  actionOrderId,
  actionError,
  onCompleteOrder,
  onCancelOrder,
  onViewReceipt,
}: OrderHistoryPanelProps) {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const tableMap = new Map(tables.map((t) => [t.id, t.table_number]));

  return (
    <section
      aria-label="Riwayat pesanan"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList
            className="h-4 w-4 text-deep-forest"
            strokeWidth={1.75}
          />
          <h2 className="font-display text-base font-semibold text-charcoal">
            Riwayat &amp; Status Pesanan
          </h2>
          <span className="rounded-md bg-warm-ivory px-2 py-0.5 text-xs font-medium text-muted">
            {orders.length} transaksi
          </span>
        </div>
      </div>

      {actionError ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>{actionError}</p>
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-warm-ivory px-6 py-12 text-center">
          <p className="font-display text-sm font-semibold text-charcoal">
            Belum ada transaksi
          </p>
          <p className="mt-1 text-xs text-muted">
            Pesanan yang sudah dibayar akan muncul di sini secara real-time.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.order_status];
            const payMeta = PAYMENT_STATUS_META[order.payment_status];
            const tableNumber = order.table_id
              ? tableMap.get(order.table_id)
              : null;
            const paymentMethod =
              order.payments[0]?.payment_method?.toUpperCase() ?? "-";
            const isBusy = actionOrderId === order.id;
            const isConfirmingCancel = confirmCancelId === order.id;

            return (
              <article
                key={order.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-warm-ivory/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-semibold text-charcoal">
                      {order.order_number}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <span className={`text-[11px] font-medium ${payMeta.className}`}>
                      {payMeta.label} ({paymentMethod})
                    </span>
                  </div>

                  <p className="text-xs text-muted">
                    {formatTimeWib(order.created_at)} WIB ·{" "}
                    {order.order_type === "dine_in"
                      ? `Dine-in${tableNumber ? ` · Meja ${tableNumber}` : ""}`
                      : "Takeaway"}{" "}
                    · {order.order_items.reduce((s, i) => s + i.quantity, 0)} item
                  </p>

                  {order.order_items.length > 0 ? (
                    <p className="truncate text-xs text-charcoal/80">
                      {order.order_items
                        .map((i) => `${i.quantity}x ${i.product_name}`)
                        .join(", ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className="mr-2 font-display text-sm font-semibold text-deep-forest">
                    {formatRupiah(Number(order.total))}
                  </span>

                  <button
                    type="button"
                    onClick={() => onViewReceipt(order)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
                  >
                    <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Struk</span>
                  </button>

                  {order.order_status === "ready" ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onCompleteOrder(order.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-forest-green px-3 py-1.5 text-xs font-medium text-pure-white hover:bg-deep-forest disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>Selesaikan</span>
                    </button>
                  ) : null}

                  {order.order_status === "pending" ? (
                    isConfirmingCancel ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmCancelId(null);
                            onCancelOrder(order.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-danger px-2.5 py-1.5 text-xs font-medium text-pure-white hover:opacity-90 disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : null}
                          <span>Ya, Batalkan</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmCancelId(null)}
                          className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-muted hover:text-charcoal"
                        >
                          Tidak
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmCancelId(order.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-danger/30 bg-surface px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Batalkan</span>
                      </button>
                    )
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
