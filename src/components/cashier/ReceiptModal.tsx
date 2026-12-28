"use client";

import { Printer, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type {
  CreatePaidOrderResult,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Restaurant,
} from "@/types/database";

export interface ReceiptItemSnapshot {
  lineId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  notes: string | null;
}

export interface ReceiptData {
  restaurant: Restaurant | null;
  order: CreatePaidOrderResult;
  orderType: OrderType;
  tableNumber: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  orderNotes: string | null;
  items: ReceiptItemSnapshot[];
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "Tunai (Cash)",
  qris: "QRIS",
  card: "Kartu (Card)",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Dibayar (Simulasi)",
  refunded: "Refunded (Dibatalkan)",
  unpaid: "Belum Dibayar",
};

function formatDateTimeWib(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function printReceiptViaIframe(receipt: ReceiptData): void {
  const {
    restaurant,
    order,
    orderType,
    tableNumber,
    paymentMethod,
    orderNotes,
    items,
  } = receipt;

  const status = receipt.paymentStatus ?? order.payment_status ?? "paid";
  const jenisLabel =
    orderType === "dine_in"
      ? `Dine-in${tableNumber ? ` · Meja ${tableNumber}` : ""}`
      : "Takeaway";

  const itemsHtml = items
    .map(
      (item) => `
      <div class="item">
        <div class="row">
          <span class="bold">${escapeHtml(item.productName)}</span>
          <span class="bold">${escapeHtml(formatRupiah(item.unitPrice * item.quantity))}</span>
        </div>
        <div class="meta">
          ${item.quantity} x ${escapeHtml(formatRupiah(item.unitPrice))}${item.notes ? ` · ${escapeHtml(item.notes)}` : ""}
        </div>
      </div>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Struk ${escapeHtml(order.order_number)}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; }
    body {
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      color: #111;
      background: #fff;
      margin: 0;
      padding: 8px;
      width: 72mm;
      font-size: 11px;
      line-height: 1.4;
    }
    .center { text-align: center; }
    .title { font-size: 14px; font-weight: 700; margin: 0; }
    .muted { color: #555; font-size: 10px; margin: 2px 0 0; }
    .section { border-top: 1px dashed #bbb; margin-top: 8px; padding-top: 8px; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .bold { font-weight: 600; }
    .item { margin-bottom: 6px; }
    .meta { color: #555; font-size: 10px; }
    .total { border-top: 1px solid #333; margin-top: 6px; padding-top: 6px; font-size: 13px; font-weight: 700; }
    .footer { text-align: center; color: #666; font-size: 9px; margin-top: 12px; }
  </style>
</head>
<body>
  <div class="center">
    <p class="title">${escapeHtml(restaurant?.name ?? "Rasa & Co. Kitchen")}</p>
    ${restaurant?.address ? `<p class="muted">${escapeHtml(restaurant.address)}</p>` : ""}
    ${restaurant?.phone ? `<p class="muted">${escapeHtml(restaurant.phone)}</p>` : ""}
  </div>

  <div class="section">
    <div class="row"><span class="meta">No. Pesanan</span><span class="bold">${escapeHtml(order.order_number)}</span></div>
    <div class="row"><span class="meta">Waktu</span><span>${escapeHtml(formatDateTimeWib(order.created_at))} WIB</span></div>
    <div class="row"><span class="meta">Jenis</span><span>${escapeHtml(jenisLabel)}</span></div>
    <div class="row"><span class="meta">Metode Bayar</span><span>${escapeHtml(PAYMENT_LABELS[paymentMethod])}</span></div>
    <div class="row"><span class="meta">Status</span><span class="bold">${escapeHtml(PAYMENT_STATUS_LABELS[status])}</span></div>
  </div>

  <div class="section">${itemsHtml}</div>

  ${orderNotes ? `<div class="section meta">Catatan pesanan: ${escapeHtml(orderNotes)}</div>` : ""}

  <div class="section">
    <div class="row"><span class="meta">Subtotal</span><span>${escapeHtml(formatRupiah(Number(order.subtotal)))}</span></div>
    <div class="row"><span class="meta">Diskon</span><span>${Number(order.discount) > 0 ? `-${escapeHtml(formatRupiah(Number(order.discount)))}` : "Rp 0"}</span></div>
    <div class="row total"><span>Total</span><span>${escapeHtml(formatRupiah(Number(order.total)))}</span></div>
  </div>

  <p class="footer">Terima kasih telah berkunjung! · Struk Demo Siteworthy POS</p>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      iframe.remove();
    }, 500);
  };

  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) {
      cleanup();
      return;
    }
    win.focus();
    win.print();
    cleanup();
  };

  const doc = iframe.contentDocument;
  if (!doc) {
    cleanup();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
}

interface ReceiptModalProps {
  receipt: ReceiptData | null;
  onClose: () => void;
}

export function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  if (!receipt) return null;

  const {
    restaurant,
    order,
    orderType,
    tableNumber,
    paymentMethod,
    orderNotes,
    items,
  } = receipt;
  const status = receipt.paymentStatus ?? order.payment_status ?? "paid";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2
            id="receipt-modal-title"
            className="font-display text-base font-semibold text-charcoal"
          >
            Struk Pembayaran
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-warm-ivory hover:text-charcoal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="mx-auto rounded-lg border border-dashed border-border bg-pure-white p-5 font-sans text-charcoal">
            <div className="border-b border-dashed border-border pb-3 text-center">
              <p className="font-display text-base font-semibold">
                {restaurant?.name ?? "Rasa & Co. Kitchen"}
              </p>
              {restaurant?.address ? (
                <p className="mt-0.5 text-[11px] text-muted">
                  {restaurant.address}
                </p>
              ) : null}
              {restaurant?.phone ? (
                <p className="text-[11px] text-muted">{restaurant.phone}</p>
              ) : null}
            </div>

            <div className="space-y-1 border-b border-dashed border-border py-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-muted">No. Pesanan</span>
                <span className="font-semibold">{order.order_number}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Waktu</span>
                <span>{formatDateTimeWib(order.created_at)} WIB</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Jenis</span>
                <span>
                  {orderType === "dine_in"
                    ? `Dine-in${tableNumber ? ` · Meja ${tableNumber}` : ""}`
                    : "Takeaway"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Metode Bayar</span>
                <span>{PAYMENT_LABELS[paymentMethod]}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Status</span>
                <span
                  className={`font-medium ${
                    status === "paid"
                      ? "text-success"
                      : status === "refunded"
                      ? "text-danger"
                      : "text-warning"
                  }`}
                >
                  {PAYMENT_STATUS_LABELS[status]}
                </span>
              </div>
            </div>

            <ul className="space-y-2 border-b border-dashed border-border py-3 text-xs">
              {items.map((item) => (
                <li key={item.lineId} className="flex flex-col gap-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{item.productName}</span>
                    <span className="shrink-0 font-medium">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted">
                    {item.quantity} x {formatRupiah(item.unitPrice)}
                    {item.notes ? ` · ${item.notes}` : ""}
                  </div>
                </li>
              ))}
            </ul>

            {orderNotes ? (
              <p className="border-b border-dashed border-border py-2 text-[11px] text-muted">
                Catatan pesanan: {orderNotes}
              </p>
            ) : null}

            <div className="space-y-1 pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatRupiah(Number(order.subtotal))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Diskon</span>
                <span>
                  {Number(order.discount) > 0
                    ? `-${formatRupiah(Number(order.discount))}`
                    : "Rp 0"}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between border-t border-border pt-2 text-sm font-semibold">
                <span>Total</span>
                <span>{formatRupiah(Number(order.total))}</span>
              </div>
            </div>

            <p className="mt-4 text-center text-[10px] text-muted">
              Terima kasih telah berkunjung! · Struk Demo Siteworthy POS
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-warm-ivory"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => printReceiptViaIframe(receipt)}
            className="inline-flex items-center gap-2 rounded-lg bg-forest-green px-4 py-2 text-sm font-medium text-pure-white transition-colors hover:bg-deep-forest"
          >
            <Printer className="h-4 w-4" strokeWidth={1.75} />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>
    </div>
  );
}
