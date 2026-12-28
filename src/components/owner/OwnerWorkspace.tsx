"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  computeOwnerAnalytics,
  type OwnerPeriod,
} from "@/features/owner/analytics";
import type { Order, OrderItem, Payment } from "@/types/database";
import { OwnerCharts } from "./OwnerCharts";
import { OwnerMetricsStrip } from "./OwnerMetricsStrip";
import { OwnerTopProductsAndOrders } from "./OwnerTopProductsAndOrders";

const PERIOD_OPTIONS: { value: OwnerPeriod; label: string }[] = [
  { value: "today", label: "Hari Ini" },
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
];

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (
    typeof err === "object" &&
    err !== null &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    const msg = (err as { message: string }).message;
    const code =
      "code" in err && typeof (err as { code: unknown }).code === "string"
        ? ` [${(err as { code: string }).code}]`
        : "";
    return `${msg}${code}`;
  }
  return "Gagal memuat data dashboard pemilik dari database.";
}

export function OwnerWorkspace() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [nowMs, setNowMs] = useState(0);

  const [period, setPeriod] = useState<OwnerPeriod>("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    const [ordersRes, itemsRes, paymentsRes] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("order_items").select("*"),
      supabase.from("payments").select("*"),
    ]);

    if (ordersRes.error) throw ordersRes.error;
    if (itemsRes.error) throw itemsRes.error;
    if (paymentsRes.error) throw paymentsRes.error;

    return {
      orders: ordersRes.data ?? [],
      orderItems: itemsRes.data ?? [],
      payments: paymentsRes.data ?? [],
      fetchedAtMs: Date.now(),
    };
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadData();
      setOrders(data.orders);
      setOrderItems(data.orderItems);
      setPayments(data.payments);
      setNowMs(data.fetchedAtMs);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [loadData]);

  useEffect(() => {
    let active = true;
    loadData()
      .then((data) => {
        if (!active) return;
        setOrders(data.orders);
        setOrderItems(data.orderItems);
        setPayments(data.payments);
        setNowMs(data.fetchedAtMs);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadData]);

  const analytics = useMemo(() => {
    if (nowMs <= 0) return null;
    return computeOwnerAnalytics({
      orders,
      orderItems,
      payments,
      period,
      nowMs,
    });
  }, [nowMs, orderItems, orders, payments, period]);

  if (loading || !analytics) {
    return (
      <div className="flex flex-col gap-5">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-xl border border-border bg-surface lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-surface lg:col-span-5" />
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-danger/30 bg-surface p-6">
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
          <h2 className="font-display text-base font-semibold">
            Gagal Memuat Data Pemilik
          </h2>
        </div>
        <p className="text-sm text-muted">{error}</p>
        <button
          type="button"
          onClick={() => void fetchAll()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-forest-green px-4 py-2 text-sm font-medium text-pure-white hover:bg-deep-forest"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-charcoal">
            Dashboard Pemilik
          </h1>
          <p className="text-xs text-muted">
            Ringkasan kinerja &amp; analisis penjualan real-time dari database
            demo (zona Asia/Jakarta)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter periode"
            className="inline-flex rounded-lg border border-border bg-warm-ivory p-0.5"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const isActive = period === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPeriod(opt.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-deep-forest text-pure-white"
                      : "text-muted hover:text-charcoal"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void fetchAll()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      <OwnerMetricsStrip analytics={analytics} period={period} />
      <OwnerCharts analytics={analytics} period={period} />
      <OwnerTopProductsAndOrders
        topProducts={analytics.topProducts}
        recentOrders={orders}
        period={period}
      />
    </div>
  );
}
