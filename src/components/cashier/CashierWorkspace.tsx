"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, ShoppingCart } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Category,
  OrderType,
  Product,
  RestaurantTable,
} from "@/types/database";
import { OrderTypeTablePicker } from "./OrderTypeTablePicker";
import { ProductCatalog } from "./ProductCatalog";

export function CashierWorkspace() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("dine_in");
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    const [categoriesRes, productsRes, tablesRes] = await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase.from("products").select("*").order("name", { ascending: true }),
      supabase
        .from("restaurant_tables")
        .select("*")
        .order("table_number", { ascending: true }),
    ]);

    if (categoriesRes.error) throw categoriesRes.error;
    if (productsRes.error) throw productsRes.error;
    if (tablesRes.error) throw tablesRes.error;

    return {
      categories: categoriesRes.data ?? [],
      products: productsRes.data ?? [],
      tables: tablesRes.data ?? [],
    };
  }, []);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await loadCatalog();
      setCategories(data.categories);
      setProducts(data.products);
      setTables(data.tables);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal memuat data katalog dan meja dari database.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [loadCatalog]);

  useEffect(() => {
    let active = true;

    loadCatalog()
      .then((data) => {
        if (!active) return;
        setCategories(data.categories);
        setProducts(data.products);
        setTables(data.tables);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Gagal memuat data katalog dan meja dari database.";
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadCatalog]);

  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-xl border border-border bg-surface"
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="h-80 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-danger/30 bg-surface p-6">
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
          <h2 className="font-display text-base font-semibold">
            Gagal Memuat Data Kasir
          </h2>
        </div>
        <p className="text-sm text-muted">{error}</p>
        <button
          type="button"
          onClick={() => void fetchInitialData()}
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
            Kasir
          </h1>
          <p className="text-xs text-muted">
            {products.length} menu ·{" "}
            {tables.filter((t) => t.status === "available").length} meja
            tersedia
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchInitialData()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Muat Ulang</span>
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ProductCatalog
            categories={categories}
            products={products}
            selectedCategoryId={selectedCategoryId}
            searchQuery={searchQuery}
            onCategoryChange={setSelectedCategoryId}
            onSearchChange={setSearchQuery}
          />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-span-4">
          <OrderTypeTablePicker
            orderType={orderType}
            tables={tables}
            selectedTableId={selectedTableId}
            onOrderTypeChange={setOrderType}
            onSelectTable={setSelectedTableId}
          />

          <div className="rounded-xl border border-dashed border-border bg-surface p-5 text-center">
            <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-warm-ivory text-muted">
              <ShoppingCart className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="font-display text-sm font-semibold text-charcoal">
              Keranjang Pesanan
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {orderType === "dine_in" && selectedTable
                ? `Siap untuk Dine-in · Meja ${selectedTable.table_number}. `
                : orderType === "takeaway"
                ? "Siap untuk Takeaway. "
                : ""}
              Keranjang dan tombol tambah akan diaktifkan pada tahap 3.3.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
