import type {
  Order,
  OrderItem,
  Payment,
  PaymentMethod,
} from "@/types/database";

export type OwnerPeriod = "today" | "7d" | "30d";

const JAKARTA_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const JAKARTA_LABEL_FORMAT = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "2-digit",
  month: "short",
});

export function toJakartaDateKey(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return JAKARTA_DATE_FORMAT.format(date);
}

export function getPeriodDateKeys(period: OwnerPeriod, nowMs: number): string[] {
  const days = period === "today" ? 1 : period === "7d" ? 7 : 30;
  const keys: string[] = [];

  // Mulai dari tengah hari Jakarta agar aman dari offset jam
  const todayKey = toJakartaDateKey(new Date(nowMs));
  const [y, m, d] = todayKey.split("-").map(Number);
  const anchorUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0);

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(anchorUtcMs - i * 86_400_000);
    keys.push(toJakartaDateKey(dt));
  }

  return keys;
}

export function formatDateKeyLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return JAKARTA_LABEL_FORMAT.format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
}

export interface DailySeriesPoint {
  dateKey: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface PaymentMethodSummary {
  method: PaymentMethod;
  label: string;
  revenue: number;
  count: number;
}

export interface TopProductSummary {
  productId: string;
  productName: string;
  quantity: number;
  revenue: number;
}

export interface OwnerAnalytics {
  todayRevenue: number;
  todayOrderCount: number;
  periodRevenue: number;
  periodOrderCount: number;
  averageOrderValue: number;
  topProduct: TopProductSummary | null;
  topProducts: TopProductSummary[];
  dailySeries: DailySeriesPoint[];
  paymentMethods: PaymentMethodSummary[];
}

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Tunai (Cash)",
  qris: "QRIS",
  card: "Kartu (Card)",
};

export function computeOwnerAnalytics(params: {
  orders: Order[];
  orderItems: OrderItem[];
  payments: Payment[];
  period: OwnerPeriod;
  nowMs: number;
}): OwnerAnalytics {
  const { orders, orderItems, payments, period, nowMs } = params;

  const todayKey = toJakartaDateKey(new Date(nowMs));
  const dateKeys = getPeriodDateKeys(period, nowMs);
  const dateKeySet = new Set(dateKeys);

  const orderMap = new Map(orders.map((o) => [o.id, o]));

  // Hanya payment berstatus 'paid' yang dihitung sebagai pendapatan (Keputusan #8)
  const paidPayments = payments.filter((p) => p.payment_status === "paid");

  let todayRevenue = 0;
  const todayPaidOrderIds = new Set<string>();

  const dailyMap = new Map<
    string,
    { revenue: number; orderIds: Set<string> }
  >();
  for (const key of dateKeys) {
    dailyMap.set(key, { revenue: 0, orderIds: new Set() });
  }

  const periodPaidOrderIds = new Set<string>();
  let periodRevenue = 0;

  const methodTotals: Record<PaymentMethod, { revenue: number; count: number }> = {
    cash: { revenue: 0, count: 0 },
    qris: { revenue: 0, count: 0 },
    card: { revenue: 0, count: 0 },
  };

  for (const payment of paidPayments) {
    const order = orderMap.get(payment.order_id);
    if (!order) continue;

    const amount = Number(payment.amount) || 0;
    const paidTimestamp = payment.paid_at ?? order.created_at;
    const key = toJakartaDateKey(paidTimestamp);

    if (key === todayKey) {
      todayRevenue += amount;
      todayPaidOrderIds.add(order.id);
    }

    if (dateKeySet.has(key)) {
      periodRevenue += amount;
      periodPaidOrderIds.add(order.id);

      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.revenue += amount;
        bucket.orderIds.add(order.id);
      }

      if (payment.payment_method in methodTotals) {
        methodTotals[payment.payment_method].revenue += amount;
        methodTotals[payment.payment_method].count += 1;
      }
    }
  }

  // Produk terlaris dari order_items milik pesanan yang sudah paid pada periode terpilih
  const productAgg = new Map<string, TopProductSummary>();
  for (const item of orderItems) {
    if (!periodPaidOrderIds.has(item.order_id)) continue;
    const existing = productAgg.get(item.product_id);
    const qty = Number(item.quantity) || 0;
    const rev = Number(item.subtotal) || 0;

    if (existing) {
      existing.quantity += qty;
      existing.revenue += rev;
    } else {
      productAgg.set(item.product_id, {
        productId: item.product_id,
        productName: item.product_name,
        quantity: qty,
        revenue: rev,
      });
    }
  }

  const topProducts = Array.from(productAgg.values()).sort((a, b) => {
    if (b.quantity !== a.quantity) return b.quantity - a.quantity;
    return b.revenue - a.revenue;
  });

  const periodOrderCount = periodPaidOrderIds.size;
  const averageOrderValue =
    periodOrderCount > 0 ? Math.round(periodRevenue / periodOrderCount) : 0;

  const dailySeries: DailySeriesPoint[] = dateKeys.map((dateKey) => {
    const bucket = dailyMap.get(dateKey);
    return {
      dateKey,
      label: formatDateKeyLabel(dateKey),
      revenue: bucket?.revenue ?? 0,
      orders: bucket?.orderIds.size ?? 0,
    };
  });

  const paymentMethods: PaymentMethodSummary[] = (
    ["cash", "qris", "card"] as PaymentMethod[]
  ).map((method) => ({
    method,
    label: PAYMENT_METHOD_LABELS[method],
    revenue: methodTotals[method].revenue,
    count: methodTotals[method].count,
  }));

  return {
    todayRevenue,
    todayOrderCount: todayPaidOrderIds.size,
    periodRevenue,
    periodOrderCount,
    averageOrderValue,
    topProduct: topProducts[0] ?? null,
    topProducts,
    dailySeries,
    paymentMethods,
  };
}
