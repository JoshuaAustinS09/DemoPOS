"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bell,
  ChefHat,
  RefreshCw,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useDemoGeneration } from "@/features/demo/useDemoGeneration";
import { DemoResetBanner } from "@/components/ui/DemoResetBanner";
import { updateKitchenStatusAction } from "@/server/actions";
import type { OrderItem } from "@/types/database";
import {
  KitchenTicketCard,
  type KitchenTicketRecord,
} from "./KitchenTicketCard";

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
  return "Gagal memuat tiket dapur dari database.";
}

export function KitchenWorkspace() {
  const [tickets, setTickets] = useState<KitchenTicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);

  const [nowMs, setNowMs] = useState(0);
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);
  const [ticketErrors, setTicketErrors] = useState<Record<string, string>>({});

  // Deduplikasi notifikasi pesanan baru per ticket ID
  const initializedRef = useRef(false);
  const seenTicketIdsRef = useRef<Set<string>>(new Set());
  const [newHighlightIds, setNewHighlightIds] = useState<Set<string>>(
    () => new Set()
  );
  const [toastMessages, setToastMessages] = useState<
    { id: string; orderNumber: string }[]
  >([]);
  const refetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadTickets = useCallback(async (): Promise<KitchenTicketRecord[]> => {
    const supabase = getSupabaseBrowserClient();
    const [ticketsRes, ordersRes, itemsRes, tablesRes] = await Promise.all([
      supabase
        .from("kitchen_tickets")
        .select("*")
        .in("status", ["new", "preparing", "ready"])
        .order("received_at", { ascending: true }),
      supabase
        .from("orders")
        .select("*")
        .in("order_status", ["pending", "preparing", "ready"]),
      supabase.from("order_items").select("*"),
      supabase.from("restaurant_tables").select("id, table_number"),
    ]);

    if (ticketsRes.error) throw ticketsRes.error;
    if (ordersRes.error) throw ordersRes.error;
    if (itemsRes.error) throw itemsRes.error;
    if (tablesRes.error) throw tablesRes.error;

    const orderMap = new Map((ordersRes.data ?? []).map((o) => [o.id, o]));
    const tableMap = new Map(
      (tablesRes.data ?? []).map((t) => [t.id, t.table_number])
    );
    const itemsByOrder = new Map<string, OrderItem[]>();
    for (const item of itemsRes.data ?? []) {
      const list = itemsByOrder.get(item.order_id) ?? [];
      list.push(item);
      itemsByOrder.set(item.order_id, list);
    }

    const merged: KitchenTicketRecord[] = [];
    for (const ticket of ticketsRes.data ?? []) {
      const order = orderMap.get(ticket.order_id);
      if (!order) continue; // Sembunyikan tiket untuk order yang sudah completed/cancelled
      merged.push({
        ...ticket,
        order,
        order_items: itemsByOrder.get(order.id) ?? [],
        table_number: order.table_id ? tableMap.get(order.table_id) ?? null : null,
      });
    }

    return merged;
  }, []);

  const syncTicketsAndNotify = useCallback((nextTickets: KitchenTicketRecord[]) => {
    setTickets(nextTickets);

    if (!initializedRef.current) {
      for (const t of nextTickets) {
        seenTicketIdsRef.current.add(t.id);
      }
      initializedRef.current = true;
      return;
    }

    const newlyArrived: KitchenTicketRecord[] = [];
    for (const t of nextTickets) {
      if (!seenTicketIdsRef.current.has(t.id)) {
        seenTicketIdsRef.current.add(t.id);
        if (t.status === "new") {
          newlyArrived.push(t);
        }
      }
    }

    if (newlyArrived.length > 0) {
      setNewHighlightIds((prev) => {
        const next = new Set(prev);
        for (const t of newlyArrived) next.add(t.id);
        return next;
      });
      setToastMessages((prev) => [
        ...newlyArrived.map((t) => ({
          id: t.id,
          orderNumber: t.order.order_number,
        })),
        ...prev,
      ].slice(0, 4));
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadTickets();
      syncTicketsAndNotify(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [loadTickets, syncTicketsAndNotify]);

  const scheduleSilentRefresh = useCallback(() => {
    if (refetchTimerRef.current) {
      clearTimeout(refetchTimerRef.current);
    }
    refetchTimerRef.current = setTimeout(() => {
      void loadTickets()
        .then((data) => syncTicketsAndNotify(data))
        .catch(() => {
          // Biarkan data terakhir tampil bila refresh latar gagal sesaat
        });
    }, 200);
  }, [loadTickets, syncTicketsAndNotify]);

  useEffect(() => {
    let active = true;

    loadTickets()
      .then((data) => {
        if (!active) return;
        syncTicketsAndNotify(data);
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
  }, [loadTickets, syncTicketsAndNotify]);

  // Realtime subscription: kitchen_tickets & orders
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel("kitchen-workspace-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "kitchen_tickets" },
        () => scheduleSilentRefresh()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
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

  // Tick timer visual tiap 1 detik
  useEffect(() => {
    const firstTick = setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      clearTimeout(firstTick);
      clearInterval(interval);
    };
  }, []);

  const handleUpdateStatus = useCallback(
    async (ticketId: string, nextStatus: "preparing" | "ready") => {
      setUpdatingTicketId(ticketId);
      setTicketErrors((prev) => {
        if (!(ticketId in prev)) return prev;
        const copy = { ...prev };
        delete copy[ticketId];
        return copy;
      });

      try {
        const result = await updateKitchenStatusAction({
          ticketId,
          newStatus: nextStatus,
        });

        if (!result.ok) {
          setTicketErrors((prev) => ({ ...prev, [ticketId]: result.error }));
          return;
        }

        // Hapus penanda baru & toast ketika tiket mulai diproses
        setNewHighlightIds((prev) => {
          if (!prev.has(ticketId)) return prev;
          const next = new Set(prev);
          next.delete(ticketId);
          return next;
        });
        setToastMessages((prev) => prev.filter((m) => m.id !== ticketId));

        const refreshed = await loadTickets();
        syncTicketsAndNotify(refreshed);
      } catch {
        setTicketErrors((prev) => ({
          ...prev,
          [ticketId]: "Gagal memperbarui status tiket. Silakan coba lagi.",
        }));
      } finally {
        setUpdatingTicketId(null);
      }
    },
    [loadTickets, syncTicketsAndNotify]
  );

  const handleDemoReset = useCallback(() => {
    seenTicketIdsRef.current.clear();
    initializedRef.current = false;
    setNewHighlightIds(new Set());
    setToastMessages([]);
    setTicketErrors({});
    setUpdatingTicketId(null);
    scheduleSilentRefresh();
  }, [scheduleSilentRefresh]);

  const { resetBannerMessage, dismissResetBanner } =
    useDemoGeneration(handleDemoReset);

  const newTickets = tickets.filter((t) => t.status === "new");
  const preparingTickets = tickets.filter((t) => t.status === "preparing");
  const readyTickets = tickets.filter((t) => t.status === "ready");

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-danger/30 bg-surface p-6">
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
          <h2 className="font-display text-base font-semibold">
            Gagal Memuat Data Dapur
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
    <div className="flex flex-col gap-5">
      {/* Bar Atas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold text-charcoal">
              Dapur (KDS)
            </h1>
            <p className="text-xs text-muted">
              {newTickets.length} baru · {preparingTickets.length} disiapkan ·{" "}
              {readyTickets.length} siap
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

        <button
          type="button"
          onClick={() => void fetchAll()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Notifikasi Reset Demo */}
      <DemoResetBanner
        message={resetBannerMessage}
        onDismiss={dismissResetBanner}
      />

      {/* Notifikasi Pesanan Baru (deduplikasi per ticket ID) */}
      {toastMessages.length > 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-charcoal">
            <Bell className="h-4 w-4 shrink-0 text-warning" strokeWidth={2} />
            <span>
              Pesanan baru masuk:{" "}
              <strong>
                {toastMessages.map((m) => m.orderNumber).join(", ")}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessages([])}
            aria-label="Tutup notifikasi pesanan baru"
            className="rounded-md p-1 text-muted hover:bg-surface hover:text-charcoal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : null}

      {/* Papan 3 Kolom: New / Preparing / Ready */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <KitchenColumn
          title="New"
          subtitle="Pesanan baru masuk"
          count={newTickets.length}
          accentClass="bg-warning"
          tickets={newTickets}
          nowMs={nowMs}
          newHighlightIds={newHighlightIds}
          updatingTicketId={updatingTicketId}
          ticketErrors={ticketErrors}
          onUpdateStatus={(id, next) => void handleUpdateStatus(id, next)}
        />

        <KitchenColumn
          title="Preparing"
          subtitle="Sedang disiapkan"
          count={preparingTickets.length}
          accentClass="bg-info"
          tickets={preparingTickets}
          nowMs={nowMs}
          newHighlightIds={newHighlightIds}
          updatingTicketId={updatingTicketId}
          ticketErrors={ticketErrors}
          onUpdateStatus={(id, next) => void handleUpdateStatus(id, next)}
        />

        <KitchenColumn
          title="Ready"
          subtitle="Siap disajikan"
          count={readyTickets.length}
          accentClass="bg-success"
          tickets={readyTickets}
          nowMs={nowMs}
          newHighlightIds={newHighlightIds}
          updatingTicketId={updatingTicketId}
          ticketErrors={ticketErrors}
          onUpdateStatus={(id, next) => void handleUpdateStatus(id, next)}
        />
      </div>
    </div>
  );
}

interface KitchenColumnProps {
  title: string;
  subtitle: string;
  count: number;
  accentClass: string;
  tickets: KitchenTicketRecord[];
  nowMs: number;
  newHighlightIds: Set<string>;
  updatingTicketId: string | null;
  ticketErrors: Record<string, string>;
  onUpdateStatus: (ticketId: string, nextStatus: "preparing" | "ready") => void;
}

function KitchenColumn({
  title,
  subtitle,
  count,
  accentClass,
  tickets,
  nowMs,
  newHighlightIds,
  updatingTicketId,
  ticketErrors,
  onUpdateStatus,
}: KitchenColumnProps) {
  return (
    <section
      aria-label={`Kolom ${title}`}
      className="flex flex-col gap-3 rounded-xl border border-border bg-warm-ivory/60 p-3.5"
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-charcoal">
              {title}
            </h2>
            <p className="text-[11px] text-muted">{subtitle}</p>
          </div>
        </div>
        <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-semibold text-charcoal">
          {count}
        </span>
      </header>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/70 px-4 py-10 text-center">
          <ChefHat className="mb-2 h-6 w-6 text-muted/70" strokeWidth={1.5} />
          <p className="text-xs font-medium text-muted">
            Tidak ada pesanan di {title}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tickets.map((ticket) => (
            <KitchenTicketCard
              key={ticket.id}
              ticket={ticket}
              nowMs={nowMs}
              isNewHighlight={newHighlightIds.has(ticket.id)}
              isUpdating={updatingTicketId === ticket.id}
              errorMessage={ticketErrors[ticket.id] ?? null}
              onUpdateStatus={onUpdateStatus}
            />
          ))}
        </div>
      )}
    </section>
  );
}
