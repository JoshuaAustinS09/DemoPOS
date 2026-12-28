"use client";

import { formatRupiah } from "@/lib/format";
import type { OwnerAnalytics, OwnerPeriod } from "@/features/owner/analytics";

const PERIOD_SUBTITLES: Record<OwnerPeriod, string> = {
  today: "Hari ini (WIB)",
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
};

interface OwnerMetricsStripProps {
  analytics: OwnerAnalytics;
  period: OwnerPeriod;
}

export function OwnerMetricsStrip({
  analytics,
  period,
}: OwnerMetricsStripProps) {
  const periodLabel = PERIOD_SUBTITLES[period];

  return (
    <section
      aria-label="Ringkasan metrik"
      className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
    >
      <div className="p-4 sm:border-b sm:border-r sm:border-border lg:border-b-0 lg:border-r-0">
        <p className="text-xs font-medium text-muted">Pendapatan Hari Ini</p>
        <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-deep-forest">
          {formatRupiah(analytics.todayRevenue)}
        </p>
        <p className="mt-1 text-[11px] text-muted">
          {analytics.todayOrderCount} pesanan dibayar (WIB)
        </p>
      </div>

      <div className="p-4 sm:border-b sm:border-border lg:border-b-0">
        <p className="text-xs font-medium text-muted">Total Pesanan</p>
        <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-charcoal">
          {analytics.periodOrderCount}
        </p>
        <p className="mt-1 text-[11px] text-muted">{periodLabel}</p>
      </div>

      <div className="p-4 sm:border-r sm:border-border lg:border-r-0">
        <p className="text-xs font-medium text-muted">Rata-rata Nilai Pesanan</p>
        <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-charcoal">
          {formatRupiah(analytics.averageOrderValue)}
        </p>
        <p className="mt-1 text-[11px] text-muted">
          Total {formatRupiah(analytics.periodRevenue)}
        </p>
      </div>

      <div className="p-4">
        <p className="text-xs font-medium text-muted">Produk Terlaris</p>
        <p
          className="mt-1.5 truncate font-display text-lg font-semibold tracking-tight text-charcoal"
          title={analytics.topProduct?.productName ?? "Belum ada data"}
        >
          {analytics.topProduct ? analytics.topProduct.productName : "—"}
        </p>
        <p className="mt-1 text-[11px] text-muted">
          {analytics.topProduct
            ? `${analytics.topProduct.quantity} terjual · ${formatRupiah(
                analytics.topProduct.revenue
              )}`
            : "Belum ada transaksi paid"}
        </p>
      </div>
    </section>
  );
}
