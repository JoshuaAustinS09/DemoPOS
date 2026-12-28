"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import type {
  KitchenTicket,
  Order,
  OrderItem,
} from "@/types/database";

export interface KitchenTicketRecord extends KitchenTicket {
  order: Order;
  order_items: OrderItem[];
  table_number: string | null;
}

function formatTimeWib(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatElapsed(receivedAt: string, nowMs: number): {
  label: string;
  isUrgent: boolean;
  isWarning: boolean;
} {
  if (nowMs <= 0) {
    return { label: "--:--", isWarning: false, isUrgent: false };
  }
  const startMs = new Date(receivedAt).getTime();
  const diffSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;

  return {
    label: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    isWarning: mins >= 10 && mins < 20,
    isUrgent: mins >= 20,
  };
}

interface KitchenTicketCardProps {
  ticket: KitchenTicketRecord;
  nowMs: number;
  isNewHighlight: boolean;
  isUpdating: boolean;
  errorMessage: string | null;
  onUpdateStatus: (ticketId: string, nextStatus: "preparing" | "ready") => void;
}

export function KitchenTicketCard({
  ticket,
  nowMs,
  isNewHighlight,
  isUpdating,
  errorMessage,
  onUpdateStatus,
}: KitchenTicketCardProps) {
  const elapsed = formatElapsed(ticket.received_at, nowMs);

  const timerClass =
    ticket.status === "ready"
      ? "bg-success/10 text-success"
      : elapsed.isUrgent
      ? "bg-danger/15 text-danger"
      : elapsed.isWarning
      ? "bg-warning/15 text-warning"
      : "bg-warm-ivory text-charcoal";

  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border bg-surface p-4 transition-colors ${
        isNewHighlight && ticket.status === "new"
          ? "border-warning ring-2 ring-warning/25"
          : "border-border"
      }`}
    >
      {/* Header: Order Number & Timer */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold tracking-tight text-charcoal">
              {ticket.order.order_number}
            </h3>
            {isNewHighlight && ticket.status === "new" ? (
              <span className="rounded bg-warning px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pure-white">
                Baru
              </span>
            ) : null}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1 font-medium text-charcoal">
              {ticket.order.order_type === "dine_in" ? (
                <>
                  <Utensils className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {ticket.table_number
                      ? `Meja ${ticket.table_number}`
                      : "Dine-in"}
                  </span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Takeaway</span>
                </>
              )}
            </span>
            <span>·</span>
            <span>{formatTimeWib(ticket.received_at)} WIB</span>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-mono text-xs font-semibold tabular-nums ${timerClass}`}
          title="Durasi sejak pesanan diterima dapur"
        >
          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{elapsed.label}</span>
        </span>
      </div>

      {/* Daftar Item */}
      <ul className="flex flex-col divide-y divide-border/70 border-y border-border py-1">
        {ticket.order_items.map((item) => (
          <li key={item.id} className="flex items-start gap-2.5 py-2">
            <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded bg-warm-ivory px-1.5 text-xs font-semibold text-deep-forest">
              {item.quantity}x
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-charcoal">
                {item.product_name}
              </p>
              {item.notes ? (
                <p className="mt-0.5 text-xs font-medium text-warning">
                  Catatan: {item.notes}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {/* Catatan pesanan keseluruhan */}
      {ticket.order.notes ? (
        <div className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-charcoal">
          <span className="font-semibold">Catatan pesanan:</span>{" "}
          {ticket.order.notes}
        </div>
      ) : null}

      {/* Error per tiket */}
      {errorMessage ? (
        <div className="flex items-start gap-1.5 rounded-lg border border-danger/30 bg-danger/5 px-2.5 py-2 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      {/* Tombol aksi status */}
      {ticket.status === "new" ? (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onUpdateStatus(ticket.id, "preparing")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-forest-green px-3 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-deep-forest disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <>
              <span>Start Preparing</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </>
          )}
        </button>
      ) : null}

      {ticket.status === "preparing" ? (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onUpdateStatus(ticket.id, "ready")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-success px-3 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
              <span>Mark as Ready</span>
            </>
          )}
        </button>
      ) : null}

      {ticket.status === "ready" ? (
        <div className="flex items-center justify-center gap-1.5 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs font-semibold text-success">
          <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
          <span>Menunggu diambil / diselesaikan kasir</span>
        </div>
      ) : null}
    </article>
  );
}
