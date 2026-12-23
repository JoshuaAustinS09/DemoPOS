"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Category,
  DiscountPreset,
  OrderType,
  Product,
  RestaurantTable,
} from "@/types/database";
import { CartPanel, type CartItem } from "./CartPanel";
import { OrderTypeTablePicker } from "./OrderTypeTablePicker";
import { ProductCatalog } from "./ProductCatalog";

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
  return "Gagal memuat data katalog dan meja dari database.";
}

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
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState<DiscountPreset>(0);
  const [orderNotes, setOrderNotes] = useState("");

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
      setError(extractErrorMessage(err));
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
        setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadCatalog]);

  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;

  const handleAddToCart = useCallback((product: Product) => {
    if (!product.is_available) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= 100) return prev;
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, notes: "" }];
    });
  }, []);

  const handleUpdateQuantity = useCallback(
    (productId: string, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((item) => {
            if (item.product.id !== productId) return item;
            const nextQty = item.quantity + delta;
            if (nextQty > 100) return item;
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleUpdateItemNotes = useCallback(
    (productId: string, notes: string) => {
      setCartItems((prev) =>
        prev.map((item) =>
          item.product.id === productId
            ? { ...item, notes: notes.slice(0, 200) }
            : item
        )
      );
    },
    []
  );

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    setDiscountPercent(0);
    setOrderNotes("");
  }, []);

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
            onSelectProduct={handleAddToCart}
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

          <CartPanel
            items={cartItems}
            discountPercent={discountPercent}
            orderNotes={orderNotes}
            canProceedToCheckout={false}
            checkoutHint={
              orderType === "dine_in" && !selectedTable
                ? "Pilih meja terlebih dahulu. Checkout pembayaran diaktifkan pada tahap 3.4."
                : "Checkout pembayaran akan diaktifkan pada tahap 3.4."
            }
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onUpdateItemNotes={handleUpdateItemNotes}
            onDiscountChange={setDiscountPercent}
            onOrderNotesChange={setOrderNotes}
            onClearCart={handleClearCart}
          />
        </aside>
      </div>
    </div>
  );
}
