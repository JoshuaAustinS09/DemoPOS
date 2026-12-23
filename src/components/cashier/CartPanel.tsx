"use client";

import {
  Minus,
  Plus,
  ShoppingCart,
  Snowflake,
  Split,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { DiscountPreset, Product } from "@/types/database";

export type DrinkIceOption = "ice" | "no_ice";

export interface CartItem {
  lineId: string;
  product: Product;
  quantity: number;
  notes: string;
  isDrink: boolean;
  iceOption: DrinkIceOption | null;
}

export function formatCartItemNotes(item: CartItem): string | null {
  const parts: string[] = [];
  if (item.isDrink && item.iceOption) {
    parts.push(item.iceOption === "ice" ? "Pakai es" : "Tanpa es");
  }
  const trimmed = item.notes.trim();
  if (trimmed) {
    parts.push(trimmed);
  }
  return parts.length > 0 ? parts.join(" · ").slice(0, 200) : null;
}

const DISCOUNT_OPTIONS: DiscountPreset[] = [0, 5, 10];

interface CartPanelProps {
  items: CartItem[];
  discountPercent: DiscountPreset;
  orderNotes: string;
  canProceedToCheckout: boolean;
  checkoutHint?: string | null;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onUpdateItemNotes: (lineId: string, notes: string) => void;
  onUpdateItemIce: (lineId: string, iceOption: DrinkIceOption) => void;
  onSplitLine: (lineId: string) => void;
  onDiscountChange: (discount: DiscountPreset) => void;
  onOrderNotesChange: (notes: string) => void;
  onClearCart: () => void;
  onCheckoutClick?: () => void;
}

export function CartPanel({
  items,
  discountPercent,
  orderNotes,
  canProceedToCheckout,
  checkoutHint,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateItemNotes,
  onUpdateItemIce,
  onSplitLine,
  onDiscountChange,
  onOrderNotesChange,
  onClearCart,
  onCheckoutClick,
}: CartPanelProps) {
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const total = subtotal - discountAmount;

  return (
    <section
      aria-label="Keranjang pesanan"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingCart
            className="h-4 w-4 text-deep-forest"
            strokeWidth={1.75}
          />
          <h2 className="font-display text-sm font-semibold text-charcoal">
            Keranjang
          </h2>
          {totalQty > 0 ? (
            <span className="rounded-md bg-forest-green/10 px-2 py-0.5 text-[11px] font-medium text-forest-green">
              {totalQty} item
            </span>
          ) : null}
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-danger hover:underline"
          >
            Kosongkan
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-warm-ivory px-4 py-8 text-center">
          <p className="text-sm font-medium text-charcoal">
            Keranjang masih kosong
          </p>
          <p className="mt-1 text-xs text-muted">
            Pilih menu dari katalog untuk mulai membuat pesanan.
          </p>
        </div>
      ) : (
        <>
          <ul className="flex max-h-[380px] flex-col gap-3 overflow-y-auto pr-1">
            {items.map((item) => {
              const unitPrice = Number(item.product.price);
              const lineSubtotal = unitPrice * item.quantity;

              return (
                <li
                  key={item.lineId}
                  className="rounded-lg border border-border bg-warm-ivory/60 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-semibold text-charcoal">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatRupiah(unitPrice)} / porsi
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSplitLine(item.lineId)}
                        title={
                          item.quantity > 1
                            ? "Pisahkan 1 item ke baris baru untuk varian berbeda"
                            : "Tambah baris varian baru untuk menu ini"
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-1 text-[10px] font-medium text-muted transition-colors hover:border-forest-green/50 hover:text-forest-green"
                      >
                        <Split className="h-3 w-3" strokeWidth={1.75} />
                        <span>{item.quantity > 1 ? "Pisah 1" : "+ Varian"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.lineId)}
                        aria-label={`Hapus ${item.product.name}`}
                        className="rounded-md p-1 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.lineId, -1)}
                        aria-label={`Kurangi jumlah ${item.product.name}`}
                        className="flex h-7 w-7 items-center justify-center text-charcoal transition-colors hover:bg-warm-ivory"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <span className="min-w-8 text-center text-xs font-semibold text-charcoal">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= 100}
                        onClick={() => onUpdateQuantity(item.lineId, 1)}
                        aria-label={`Tambah jumlah ${item.product.name}`}
                        className="flex h-7 w-7 items-center justify-center text-charcoal transition-colors hover:bg-warm-ivory disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-charcoal">
                      {formatRupiah(lineSubtotal)}
                    </span>
                  </div>

                  {item.isDrink ? (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        aria-pressed={item.iceOption === "ice"}
                        onClick={() => onUpdateItemIce(item.lineId, "ice")}
                        className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          item.iceOption === "ice"
                            ? "border-info bg-info/10 text-info"
                            : "border-border bg-surface text-muted hover:text-charcoal"
                        }`}
                      >
                        <Snowflake className="h-3 w-3" strokeWidth={1.75} />
                        <span>Pakai Es</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={item.iceOption === "no_ice"}
                        onClick={() => onUpdateItemIce(item.lineId, "no_ice")}
                        className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          item.iceOption === "no_ice"
                            ? "border-deep-forest bg-deep-forest text-pure-white"
                            : "border-border bg-surface text-muted hover:text-charcoal"
                        }`}
                      >
                        <span>Tanpa Es</span>
                      </button>
                    </div>
                  ) : null}

                  <input
                    type="text"
                    value={item.notes}
                    maxLength={200}
                    onChange={(e) =>
                      onUpdateItemNotes(item.lineId, e.target.value)
                    }
                    placeholder="Catatan item (opsional)"
                    aria-label={`Catatan untuk ${item.product.name}`}
                    className="mt-2 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-charcoal placeholder:text-muted focus:border-forest-green focus:outline-none"
                  />
                </li>
              );
            })}
          </ul>

          {/* Catatan pesanan keseluruhan */}
          <div>
            <label
              htmlFor="cashier-order-notes"
              className="mb-1 block text-xs font-medium text-muted"
            >
              Catatan Pesanan (opsional)
            </label>
            <input
              id="cashier-order-notes"
              type="text"
              value={orderNotes}
              maxLength={300}
              onChange={(e) => onOrderNotesChange(e.target.value)}
              placeholder="Catatan pesanan (opsional)"
              className="w-full rounded-lg border border-border bg-warm-ivory px-3 py-2 text-xs text-charcoal placeholder:text-muted focus:border-forest-green focus:bg-pure-white focus:outline-none"
            />
          </div>

          {/* Preset diskon */}
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">Diskon</p>
            <div className="grid grid-cols-3 gap-1.5">
              {DISCOUNT_OPTIONS.map((preset) => {
                const isSelected = discountPercent === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onDiscountChange(preset)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-deep-forest bg-deep-forest text-pure-white"
                        : "border-border bg-surface text-charcoal hover:border-forest-green/50"
                    }`}
                  >
                    {preset}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan */}
          <div className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Subtotal</span>
              <span className="font-medium text-charcoal">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Diskon ({discountPercent}%)</span>
              <span className="font-medium text-charcoal">
                {discountAmount > 0 ? `-${formatRupiah(discountAmount)}` : "Rp 0"}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-dashed border-border pt-2">
              <span className="font-display text-sm font-semibold text-charcoal">
                Total
              </span>
              <span className="font-display text-base font-semibold text-deep-forest">
                {formatRupiah(total)}
              </span>
            </div>
            <p className="text-[11px] text-muted">
              Nilai akhir diverifikasi otomatis oleh server saat checkout.
            </p>
          </div>

          <button
            type="button"
            disabled={!canProceedToCheckout || !onCheckoutClick}
            onClick={onCheckoutClick}
            className="w-full rounded-lg bg-forest-green px-4 py-2.5 text-sm font-medium text-pure-white transition-colors hover:bg-deep-forest disabled:cursor-not-allowed disabled:bg-border disabled:text-muted"
          >
            Lanjut Pembayaran
          </button>

          {checkoutHint ? (
            <p className="text-center text-xs text-muted">{checkoutHint}</p>
          ) : null}
        </>
      )}
    </section>
  );
}
