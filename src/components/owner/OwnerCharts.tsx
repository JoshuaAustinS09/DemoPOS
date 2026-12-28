"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/format";
import type { OwnerAnalytics, OwnerPeriod } from "@/features/owner/analytics";

const METHOD_COLORS: Record<string, string> = {
  cash: "#183C32",
  qris: "#245B49",
  card: "#4779B8",
};

const PERIOD_LABEL: Record<OwnerPeriod, string> = {
  today: "Hari ini",
  "7d": "7 hari terakhir",
  "30d": "30 hari terakhir",
};

interface OwnerChartsProps {
  analytics: OwnerAnalytics;
  period: OwnerPeriod;
}

export function OwnerCharts({ analytics, period }: OwnerChartsProps) {
  const hasAnySales = analytics.periodRevenue > 0;

  return (
    <section
      aria-label="Analisis penjualan"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Grafik Pendapatan Harian */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-7">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Pendapatan Harian
          </h2>
          <p className="text-xs text-muted">
            Hanya pembayaran berstatus paid · {PERIOD_LABEL[period]}
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.dailySeries}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#E7E8E2"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#7B817A", fontSize: 11 }}
                axisLine={{ stroke: "#E7E8E2" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#7B817A", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={68}
                tickFormatter={(value: number) =>
                  value >= 1_000_000
                    ? `${(value / 1_000_000).toFixed(1)}jt`
                    : value >= 1_000
                    ? `${Math.round(value / 1_000)}rb`
                    : String(value)
                }
              />
              <Tooltip
                cursor={{ fill: "#F8F7F2" }}
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E7E8E2",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value) => [
                  formatRupiah(Number(value ?? 0)),
                  "Pendapatan",
                ]}
              />
              <Bar
                dataKey="revenue"
                fill="#183C32"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grafik Penjualan per Metode Pembayaran */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-5">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Metode Pembayaran
          </h2>
          <p className="text-xs text-muted">
            Distribusi penjualan · {PERIOD_LABEL[period]}
          </p>
        </div>

        {!hasAnySales ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border bg-warm-ivory px-4 text-center text-xs text-muted">
            Belum ada pembayaran pada periode ini.
          </div>
        ) : (
          <div className="flex h-64 flex-col justify-between gap-3">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.paymentMethods}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="#E7E8E2"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#7B817A", fontSize: 11 }}
                    axisLine={{ stroke: "#E7E8E2" }}
                    tickLine={false}
                    tickFormatter={(value: number) =>
                      value >= 1_000
                        ? `${Math.round(value / 1_000)}rb`
                        : String(value)
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={92}
                    tick={{ fill: "#252923", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F8F7F2" }}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E7E8E2",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [
                      formatRupiah(Number(value ?? 0)),
                      "Penjualan",
                    ]}
                  />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]} maxBarSize={26}>
                    {analytics.paymentMethods.map((entry) => (
                      <Cell
                        key={entry.method}
                        fill={METHOD_COLORS[entry.method] ?? "#245B49"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
              {analytics.paymentMethods.map((m) => (
                <div key={m.method}>
                  <p className="text-[11px] text-muted">{m.label}</p>
                  <p className="text-xs font-semibold text-charcoal">
                    {m.count} trx
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Grafik Tren Jumlah Pesanan */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-12">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Tren Jumlah Pesanan
          </h2>
          <p className="text-xs text-muted">
            Jumlah pesanan paid per hari · {PERIOD_LABEL[period]}
          </p>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={analytics.dailySeries}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#E7E8E2"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#7B817A", fontSize: 11 }}
                axisLine={{ stroke: "#E7E8E2" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#7B817A", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E7E8E2",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value) => [Number(value ?? 0), "Pesanan"]}
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#245B49"
                strokeWidth={2}
                dot={{ r: 3, fill: "#183C32" }}
                activeDot={{ r: 5, fill: "#183C32" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
