"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  LayoutDashboard,
  Package,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useDemoGeneration } from "@/features/demo/useDemoGeneration";
import { DemoResetBanner } from "@/components/ui/DemoResetBanner";
import {
  computeOwnerAnalytics,
  type OwnerPeriod,
} from "@/features/owner/analytics";
import type {
  ActivityLog,
  Category,
  Order,
  OrderItem,
  Payment,
  Product,
  RestaurantTable,
} from "@/types/database";
import { OwnerCharts } from "./OwnerCharts";
import { OwnerMetricsStrip } from "./OwnerMetricsStrip";
import { OwnerProductManager } from "./OwnerProductManager";
import { OwnerTablesAndLogs } from "./OwnerTablesAndLogs";
import { OwnerTopProductsAndOrders } from "./OwnerTopProductsAndOrders";

type OwnerTab = "overview" | "products" | "operations";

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
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [nowMs, setNowMs] = useState(0);

  const [activeTab, setActiveTab] = useState<OwnerTab>("overview");
  const [period, setPeriod] = useState<OwnerPeriod>("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);

  const refetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    const [
      ordersRes,
      itemsRes,
      paymentsRes,
      categoriesRes,
      productsRes,
      tablesRes,
      logsRes,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("order_items").select("*"),
      supabase.from("payments").select("*"),
      supabase
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase.from("products").select("*").order("name", { ascending: true }),
      supabase
        .from("restaurant_tables")
        .select("*")
        .order("table_number", { ascending: true }),
      supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    if (ordersRes.error) throw ordersRes.error;
    if (itemsRes.error) throw itemsRes.error;
    if (paymentsRes.error) throw paymentsRes.error;
    if (categoriesRes.error) throw categoriesRes.error;
    if (productsRes.error) throw productsRes.error;
    if (tablesRes.error) throw tablesRes.error;
    if (logsRes.error) throw logsRes.error;

    return {
      orders: ordersRes.data ?? [],
      orderItems: itemsRes.data ?? [],
      payments: paymentsRes.data ?? [],
      categories: categoriesRes.data ?? [],
      products: productsRes.data ?? [],
      tables: tablesRes.data ?? [],
      activityLogs: logsRes.data ?? [],
      fetchedAtMs: Date.now(),
    };
  }, []);

  const applyData = useCallback(
    (data: Awaited<ReturnType<typeof loadData>>) => {
      setOrders(data.orders);
      setOrderItems(data.orderItems);
      setPayments(data.payments);
      setCategories(data.categories);
      setProducts(data.products);
      setTables(data.tables);
      setActivityLogs(data.activityLogs);
      setNowMs(data.fetchedAtMs);
    },
    []
  );

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadData();
      applyData(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [applyData, loadData]);

  const silentRefresh = useCallback(async () => {
    try {
      const data = await loadData();
      applyData(data);
    } catch {
      // Biarkan data terakhir tampil bila refresh latar gagal sesaat
    }
  }, [applyData, loadData]);

  const scheduleSilentRefresh = useCallback(() => {
    if (refetchTimerRef.current) {
      clearTimeout(refetchTimerRef.current);
    }
    refetchTimerRef.current = setTimeout(() => {
      void silentRefresh();
    }, 250);
  }, [silentRefresh]);

  useEffect(() => {
    let active = true;
    loadData()
      .then((data) => {
        if (!active) return;
        applyData(data);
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
  }, [applyData, loadData]);

  // Realtime: orders, payments, products, activity_logs, restaurant_tables
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel("owner-workspace-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => scheduleSilentRefresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments" },
        () => scheduleSilentRefresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => scheduleSilentRefresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "activity_logs" },
        () => scheduleSilentRefresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "restaurant_tables" },
        () => scheduleSilentRefresh()
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setIsLive(true);
          scheduleSilentRefresh();
        } else {
          setIsLive(false);
        }
      });

    const handleOnline = () => scheduleSilentRefresh();
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
      if (refetchTimerRef.current) {
        clearTimeout(refetchTimerRef.current);
      }
      void supabase.removeChannel(channel);
    };
  }, [scheduleSilentRefresh]);

  const handleDemoReset = useCallback(() => {
    scheduleSilentRefresh();
  }, [scheduleSilentRefresh]);

  const { resetBannerMessage, dismissResetBanner } =
    useDemoGeneration(handleDemoReset);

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
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold text-charcoal">
              Dashboard Pemilik
            </h1>
            <p className="text-xs text-muted">
              Pemantauan penjualan, produk, meja, dan aktivitas (zona
              Asia/Jakarta)
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
              isLive
                ? "border-success/30 bg-success/10 text-success"
                : "border-border bg-surface text-muted"
            }`}
          >
            {isLive ? (
              <Wifi className="h-3 w-3" strokeWidth={2} />
            ) : (
              <WifiOff className="h-3 w-3" strokeWidth={2} />
            )}
            <span>{isLive ? "Live" : "Offline"}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "overview" ? (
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
          ) : null}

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

      <DemoResetBanner
        message={resetBannerMessage}
        onDismiss={dismissResetBanner}
      />

      {/* Tab Navigasi Owner */}
      <div
        role="tablist"
        aria-label="Menu pemilik"
        className="flex flex-wrap items-center gap-1 border-b border-border"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "overview"}
          onClick={() => setActiveTab("overview")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "overview"
              ? "border-deep-forest text-deep-forest"
              : "border-transparent text-muted hover:text-charcoal"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
          <span>Ringkasan</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "products"}
          onClick={() => setActiveTab("products")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "products"
              ? "border-deep-forest text-deep-forest"
              : "border-transparent text-muted hover:text-charcoal"
          }`}
        >
          <Package className="h-4 w-4" strokeWidth={1.75} />
          <span>Produk ({products.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "operations"}
          onClick={() => setActiveTab("operations")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "operations"
              ? "border-deep-forest text-deep-forest"
              : "border-transparent text-muted hover:text-charcoal"
          }`}
        >
          <Activity className="h-4 w-4" strokeWidth={1.75} />
          <span>Meja &amp; Aktivitas</span>
        </button>
      </div>

      {activeTab === "overview" ? (
        <div className="flex flex-col gap-6">
          <OwnerMetricsStrip analytics={analytics} period={period} />
          <OwnerCharts analytics={analytics} period={period} />
          <OwnerTopProductsAndOrders
            topProducts={analytics.topProducts}
            recentOrders={orders}
            period={period}
          />
        </div>
      ) : null}

      {activeTab === "products" ? (
        <OwnerProductManager
          categories={categories}
          products={products}
          onProductsChanged={silentRefresh}
        />
      ) : null}

      {activeTab === "operations" ? (
        <OwnerTablesAndLogs tables={tables} activityLogs={activityLogs} />
      ) : null}
    </div>
  );
}
