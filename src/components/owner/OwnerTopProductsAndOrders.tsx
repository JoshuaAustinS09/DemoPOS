"use client";

import { formatRupiah } from "@/lib/format";
import type {
  OwnerPeriod,
  TopProductSummary,
} from "@/features/owner/analytics";
import type { Order, OrderStatus, PaymentStatus } from "@/types/database";

const PERIOD_LABEL: Record<OwnerPeriod, string> = {
  today: "Hari ini",
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
};

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: { label: "Menunggu", className: "bg-warning/15 text-warning" },
  preparing: { label: "Disiapkan", className: "bg-info/15 text-info" },
  ready: { label: "Siap", className: "bg-success/15 text-success" },
  completed: {
    label: "Selesai",
    className: "bg-deep-forest/10 text-deep-forest",
  },
  cancelled: { label: "Dibatalkan", className: "bg-danger/15 text-danger" },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  paid: { label: "Paid", className: "text-success" },
  refunded: { label: "Refunded", className: "text-danger" },
  unpaid: { label: "Unpaid", className: "text-warning" },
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

interface OwnerTopProductsAndOrdersProps {
  topProducts: TopProductSummary[];
  recentOrders: Order[];
  period: OwnerPeriod;
}

export function OwnerTopProductsAndOrders({
  topProducts,
  recentOrders,
  period,
}: OwnerTopProductsAndOrdersProps) {
  const displayTop = topProducts.slice(0, 8);
  const displayOrders = recentOrders.slice(0, 15);

  return (
    <section
      aria-label="Produk terlaris dan transaksi terbaru"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Produk Terlaris */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-5">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Produk Terlaris
          </h2>
          <p className="text-xs text-muted">
            Berdasarkan jumlah terjual · {PERIOD_LABEL[period]}
          </p>
        </div>

        {displayTop.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-warm-ivory px-4 text-center text-xs text-muted">
            Belum ada produk terjual pada periode ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-medium text-muted">
                  <th className="pb-2 pr-2">#</th>
                  <th className="pb-2 pr-2">Produk</th>
                  <th className="pb-2 pr-2 text-right">Terjual</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {displayTop.map((item, idx) => (
                  <tr key={item.productId}>
                    <td className="py-2.5 pr-2 font-medium text-muted">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 pr-2 font-medium text-charcoal">
                      {item.productName}
                    </td>
                    <td className="py-2.5 pr-2 text-right tabular-nums text-charcoal">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-deep-forest">
                      {formatRupiah(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaksi Terbaru */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-7">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Transaksi Terbaru
          </h2>
          <p className="text-xs text-muted">
            {displayOrders.length} pesanan terakhir di database demo
          </p>
        </div>

        {displayOrders.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-warm-ivory px-4 text-center text-xs text-muted">
            Belum ada transaksi tercatat.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-medium text-muted">
                  <th className="pb-2 pr-3">No. Pesanan</th>
                  <th className="pb-2 pr-3">Waktu</th>
                  <th className="pb-2 pr-3">Jenis</th>
                  <th className="pb-2 pr-3 text-right">Total</th>
                  <th className="pb-2 pr-3">Bayar</th>
                  <th className="pb-2">Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {displayOrders.map((order) => {
                  const orderMeta = ORDER_STATUS_META[order.order_status];
                  const payMeta = PAYMENT_STATUS_META[order.payment_status];

                  return (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-3 font-semibold text-charcoal">
                        {order.order_number}
                      </td>
                      <td className="py-2.5 pr-3 text-muted">
                        {formatDateTimeWib(order.created_at)} WIB
                      </td>
                      <td className="py-2.5 pr-3 text-charcoal">
                        {order.order_type === "dine_in"
                          ? "Dine-in"
                          : "Takeaway"}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-charcoal">
                        {formatRupiah(Number(order.total))}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`font-medium ${payMeta.className}`}>
                          {payMeta.label}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium ${orderMeta.className}`}
                        >
                          {orderMeta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
