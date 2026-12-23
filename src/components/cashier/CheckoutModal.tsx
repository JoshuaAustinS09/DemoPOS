"use client";

import {
  AlertCircle,
  Banknote,
  CreditCard,
  Loader2,
  QrCode,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type {
  DiscountPreset,
  OrderType,
  PaymentMethod,
  RestaurantTable,
} from "@/types/database";
import { formatCartItemNotes, type CartItem } from "./CartPanel";

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: typeof Banknote;
}[] = [
  {
    value: "cash",
    label: "Tunai (Cash)",
    description: "Simulasi pembayaran uang tunai di kasir",
    icon: Banknote,
  },
  {
    value: "qris",
    label: "QRIS",
    description: "Simulasi pindai kode QR pembayaran",
    icon: QrCode,
  },
  {
    value: "card",
    label: "Kartu (Card)",
    description: "Simulasi kartu debit atau kredit",
    icon: CreditCard,
  },
];

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  orderType: OrderType;
  selectedTable: RestaurantTable | null;
  discountPercent: DiscountPreset;
  orderNotes: string;
  paymentMethod: PaymentMethod;
  submitting: boolean;
  error: string | null;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function CheckoutModal({
  open,
  items,
  orderType,
  selectedTable,
  discountPercent,
  orderNotes,
  paymentMethod,
  submitting,
  error,
  onPaymentMethodChange,
  onClose,
  onConfirm,
}: CheckoutModalProps) {
  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const total = subtotal - discountAmount;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-surface">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2
              id="checkout-modal-title"
              className="font-display text-base font-semibold text-charcoal"
            >
              Ringkasan &amp; Pembayaran
            </h2>
            <p className="text-xs text-muted">
              {orderType === "dine_in" && selectedTable
                ? `Dine-in · Meja ${selectedTable.table_number}`
                : "Takeaway"}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-warm-ivory hover:text-charcoal disabled:opacity-50"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
          {/* Daftar item */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted">
              Pesanan ({items.reduce((sum, i) => sum + i.quantity, 0)} item)
            </p>
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-warm-ivory/40">
              {items.map((item) => {
                const lineNote = formatCartItemNotes(item);
                const lineTotal = Number(item.product.price) * item.quantity;

                return (
                  <li
                    key={item.product.id}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-charcoal">
                        {item.quantity}x {item.product.name}
                      </p>
                      {lineNote ? (
                        <p className="mt-0.5 text-xs text-muted">{lineNote}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-charcoal">
                      {formatRupiah(lineTotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {orderNotes.trim() ? (
              <p className="mt-2 rounded-lg border border-border bg-warm-ivory/50 px-3 py-2 text-xs text-muted">
                <span className="font-medium text-charcoal">Catatan:</span>{" "}
                {orderNotes.trim()}
              </p>
            ) : null}
          </div>

          {/* Metode pembayaran */}
          <div>
            <p className="mb-2 text-xs font-medium text-muted">
              Metode Pembayaran (Simulasi)
            </p>
            <div className="flex flex-col gap-2">
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = paymentMethod === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={submitting}
                    aria-pressed={isSelected}
                    onClick={() => onPaymentMethodChange(option.value)}
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-forest-green bg-forest-green/10"
                        : "border-border bg-surface hover:border-forest-green/50"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isSelected
                          ? "border-forest-green bg-deep-forest text-pure-white"
                          : "border-border bg-warm-ivory text-deep-forest"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-charcoal">
                        {option.label}
                      </p>
                      <p className="text-xs text-muted">{option.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan nominal */}
          <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-warm-ivory/60 p-3 text-sm">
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
                Total Bayar
              </span>
              <span className="font-display text-base font-semibold text-deep-forest">
                {formatRupiah(total)}
              </span>
            </div>
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-xs text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <p>{error}</p>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-warm-ivory disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-forest-green px-4 py-2 text-sm font-medium text-pure-white transition-colors hover:bg-deep-forest disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                <span>Memproses...</span>
              </>
            ) : (
              <span>Konfirmasi Bayar</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
