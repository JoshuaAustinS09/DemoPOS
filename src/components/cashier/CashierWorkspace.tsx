"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Printer, RefreshCw, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { createPaidOrderAction } from "@/server/actions";
import type {
  Category,
  CreatePaidOrderResult,
  DiscountPreset,
  OrderType,
  PaymentMethod,
  Product,
  Restaurant,
  RestaurantTable,
} from "@/types/database";
import {
  CartPanel,
  formatCartItemNotes,
  type CartItem,
  type DrinkIceOption,
} from "./CartPanel";
import { CheckoutModal } from "./CheckoutModal";
import { OrderTypeTablePicker } from "./OrderTypeTablePicker";
import { ProductCatalog } from "./ProductCatalog";
import { ReceiptModal, type ReceiptData } from "./ReceiptModal";

const DRINK_CATEGORY_NAMES = new Set(["kopi", "minuman non-kopi"]);

function createLineId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `ord-${crypto.randomUUID()}`;
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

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
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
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

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [submittingCheckout, setSubmittingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<CreatePaidOrderResult | null>(null);
  const [lastReceipt, setLastReceipt] = useState<ReceiptData | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const loadCatalog = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    const [restaurantRes, categoriesRes, productsRes, tablesRes] =
      await Promise.all([
        supabase
          .from("restaurants")
          .select("*")
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("categories")
          .select("*")
          .order("display_order", { ascending: true }),
        supabase
          .from("products")
          .select("*")
          .order("name", { ascending: true }),
        supabase
          .from("restaurant_tables")
          .select("*")
          .order("table_number", { ascending: true }),
      ]);

    if (restaurantRes.error) throw restaurantRes.error;
    if (categoriesRes.error) throw categoriesRes.error;
    if (productsRes.error) throw productsRes.error;
    if (tablesRes.error) throw tablesRes.error;

    return {
      restaurant: restaurantRes.data ?? null,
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
      setRestaurant(data.restaurant);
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
        setRestaurant(data.restaurant);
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

  const drinkCategoryIds = useMemo(
    () =>
      new Set(
        categories
          .filter((c) => DRINK_CATEGORY_NAMES.has(c.name.trim().toLowerCase()))
          .map((c) => c.id)
      ),
    [categories]
  );

  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;

  const canProceedToCheckout =
    cartItems.length > 0 &&
    (orderType === "takeaway" || selectedTable !== null);

  const handleAddToCart = useCallback(
    (product: Product) => {
      if (!product.is_available) return;
      const isDrink = drinkCategoryIds.has(product.category_id);

      setCartItems((prev) => {
        // Gabungkan ke baris pertama yang masih default (catatan kosong & opsi es default)
        const existingIndex = prev.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.notes === "" &&
            (!isDrink || item.iceOption === "ice")
        );
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          if (existing.quantity >= 100) return prev;
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, product, isDrink, quantity: item.quantity + 1 }
              : item
          );
        }
        return [
          ...prev,
          {
            lineId: createLineId(),
            product,
            quantity: 1,
            notes: "",
            isDrink,
            iceOption: isDrink ? "ice" : null,
          },
        ];
      });
      setIdempotencyKey("");
    },
    [drinkCategoryIds]
  );

  const handleUpdateQuantity = useCallback((lineId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.lineId !== lineId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > 100) return item;
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
    setIdempotencyKey("");
  }, []);

  const handleRemoveItem = useCallback((lineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.lineId !== lineId));
    setIdempotencyKey("");
  }, []);

  const handleUpdateItemNotes = useCallback((lineId: string, notes: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.lineId === lineId ? { ...item, notes: notes.slice(0, 200) } : item
      )
    );
    setIdempotencyKey("");
  }, []);

  const handleUpdateItemIce = useCallback(
    (lineId: string, iceOption: DrinkIceOption) => {
      setCartItems((prev) =>
        prev.map((item) =>
          item.lineId === lineId ? { ...item, iceOption } : item
        )
      );
      setIdempotencyKey("");
    },
    []
  );

  const handleSplitLine = useCallback((lineId: string) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.lineId === lineId);
      if (idx === -1) return prev;
      const target = prev[idx];
      const newLine: CartItem = {
        lineId: createLineId(),
        product: target.product,
        quantity: 1,
        notes: "",
        isDrink: target.isDrink,
        iceOption: target.isDrink
          ? target.iceOption === "ice"
            ? "no_ice"
            : "ice"
          : null,
      };
      const updated = [...prev];
      if (target.quantity > 1) {
        updated[idx] = { ...target, quantity: target.quantity - 1 };
      }
      updated.splice(idx + 1, 0, newLine);
      return updated;
    });
    setIdempotencyKey("");
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    setDiscountPercent(0);
    setOrderNotes("");
    setIdempotencyKey("");
  }, []);

  const handleOpenCheckout = useCallback(() => {
    if (!canProceedToCheckout) return;
    setCheckoutError(null);
    if (!idempotencyKey) {
      setIdempotencyKey(createIdempotencyKey());
    }
    setCheckoutOpen(true);
  }, [canProceedToCheckout, idempotencyKey]);

  const handleConfirmCheckout = useCallback(async () => {
    if (submittingCheckout || !canProceedToCheckout) return;

    const key = idempotencyKey || createIdempotencyKey();
    if (!idempotencyKey) {
      setIdempotencyKey(key);
    }

    setSubmittingCheckout(true);
    setCheckoutError(null);

    try {
      const result = await createPaidOrderAction({
        orderType,
        tableId: orderType === "dine_in" ? selectedTableId : null,
        paymentMethod,
        discountPercent,
        idempotencyKey: key,
        notes: orderNotes.trim() || null,
        items: cartItems.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          notes: formatCartItemNotes(item),
        })),
      });

      if (!result.ok) {
        setCheckoutError(result.error);
        return;
      }

      const receiptSnapshot: ReceiptData = {
        restaurant,
        order: result.data,
        orderType,
        tableNumber:
          orderType === "dine_in" ? selectedTable?.table_number ?? null : null,
        paymentMethod,
        orderNotes: orderNotes.trim() || null,
        items: cartItems.map((item) => ({
          lineId: item.lineId,
          productName: item.product.name,
          quantity: item.quantity,
          unitPrice: Number(item.product.price),
          notes: formatCartItemNotes(item),
        })),
      };

      setLastOrder(result.data);
      setLastReceipt(receiptSnapshot);
      setReceiptOpen(true);
      setCheckoutOpen(false);
      setCartItems([]);
      setDiscountPercent(0);
      setOrderNotes("");
      setIdempotencyKey("");
      if (orderType === "dine_in") {
        setSelectedTableId(null);
      }

      // Segarkan data meja & produk dari database
      try {
        const refreshed = await loadCatalog();
        setRestaurant(refreshed.restaurant);
        setCategories(refreshed.categories);
        setProducts(refreshed.products);
        setTables(refreshed.tables);
      } catch {
        // Data tetap valid; pengguna dapat menekan Muat Ulang bila jaringan terputus sesaat
      }
    } catch {
      setCheckoutError(
        "Gagal menghubungi server. Coba konfirmasi ulang — pesanan ganda otomatis dicegah."
      );
    } finally {
      setSubmittingCheckout(false);
    }
  }, [
    canProceedToCheckout,
    cartItems,
    discountPercent,
    idempotencyKey,
    loadCatalog,
    orderNotes,
    orderType,
    paymentMethod,
    restaurant,
    selectedTable,
    selectedTableId,
    submittingCheckout,
  ]);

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

      {lastOrder ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-surface px-4 py-3"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-success"
              strokeWidth={1.75}
            />
            <div>
              <p className="font-display text-sm font-semibold text-charcoal">
                Pembayaran berhasil — {lastOrder.order_number}
              </p>
              <p className="text-xs text-muted">
                Total {formatRupiah(Number(lastOrder.total))} ·{" "}
                {lastOrder.payment_method.toUpperCase()} · Pesanan telah dikirim
                ke dapur.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {lastReceipt ? (
              <button
                type="button"
                onClick={() => setReceiptOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
              >
                <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Lihat Struk</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setLastOrder(null)}
              aria-label="Tutup notifikasi pesanan"
              className="rounded-md p-1 text-muted hover:bg-warm-ivory hover:text-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      ) : null}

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
            canProceedToCheckout={canProceedToCheckout}
            checkoutHint={
              orderType === "dine_in" && !selectedTable
                ? "Pilih meja yang tersedia terlebih dahulu untuk melanjutkan."
                : null
            }
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onUpdateItemNotes={handleUpdateItemNotes}
            onUpdateItemIce={handleUpdateItemIce}
            onSplitLine={handleSplitLine}
            onDiscountChange={(discount) => {
              setDiscountPercent(discount);
              setIdempotencyKey("");
            }}
            onOrderNotesChange={(notes) => {
              setOrderNotes(notes);
              setIdempotencyKey("");
            }}
            onClearCart={handleClearCart}
            onCheckoutClick={handleOpenCheckout}
          />
        </aside>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        items={cartItems}
        orderType={orderType}
        selectedTable={selectedTable}
        discountPercent={discountPercent}
        orderNotes={orderNotes}
        paymentMethod={paymentMethod}
        submitting={submittingCheckout}
        error={checkoutError}
        onPaymentMethodChange={setPaymentMethod}
        onClose={() => {
          if (!submittingCheckout) setCheckoutOpen(false);
        }}
        onConfirm={() => void handleConfirmCheckout()}
      />

      <ReceiptModal
        receipt={receiptOpen ? lastReceipt : null}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
}
