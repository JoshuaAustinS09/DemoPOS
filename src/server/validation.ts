import type {
  CreatePaidOrderItemInput,
  DiscountPreset,
  OrderType,
  PaymentMethod,
} from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface ValidatedCreateOrderInput {
  orderType: OrderType;
  tableId: string | null;
  paymentMethod: PaymentMethod;
  discountPercent: DiscountPreset;
  items: CreatePaidOrderItemInput[];
  idempotencyKey: string;
  notes: string | null;
}

export function validateCreateOrderInput(
  raw: unknown
): ValidationResult<ValidatedCreateOrderInput> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data pesanan tidak valid." };
  }

  const input = raw as Record<string, unknown>;
  const orderType = input.orderType;
  if (orderType !== "dine_in" && orderType !== "takeaway") {
    return { ok: false, error: "Jenis pesanan harus Dine-in atau Takeaway." };
  }

  let tableId: string | null = null;
  if (orderType === "dine_in") {
    if (!isValidUuid(input.tableId)) {
      return { ok: false, error: "Pilih meja yang valid untuk Dine-in." };
    }
    tableId = input.tableId.trim();
  }

  const paymentMethod = input.paymentMethod;
  if (
    paymentMethod !== "cash" &&
    paymentMethod !== "qris" &&
    paymentMethod !== "card"
  ) {
    return { ok: false, error: "Metode pembayaran tidak valid." };
  }

  const discountPercent = input.discountPercent;
  if (
    discountPercent !== 0 &&
    discountPercent !== 5 &&
    discountPercent !== 10
  ) {
    return { ok: false, error: "Diskon hanya boleh 0%, 5%, atau 10%." };
  }

  const idempotencyKey =
    typeof input.idempotencyKey === "string"
      ? input.idempotencyKey.trim()
      : "";
  if (idempotencyKey.length < 8 || idempotencyKey.length > 120) {
    return { ok: false, error: "Idempotency key tidak valid." };
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: "Keranjang tidak boleh kosong." };
  }
  if (input.items.length > 50) {
    return { ok: false, error: "Maksimal 50 baris item per pesanan." };
  }

  const items: CreatePaidOrderItemInput[] = [];
  for (let i = 0; i < input.items.length; i++) {
    const rawItem = input.items[i];
    if (!rawItem || typeof rawItem !== "object") {
      return { ok: false, error: `Item ke-${i + 1} tidak valid.` };
    }
    const item = rawItem as Record<string, unknown>;
    if (!isValidUuid(item.product_id)) {
      return { ok: false, error: `ID produk item ke-${i + 1} tidak valid.` };
    }
    const qty = item.quantity;
    if (
      typeof qty !== "number" ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 100
    ) {
      return {
        ok: false,
        error: `Jumlah item ke-${i + 1} harus antara 1 sampai 100.`,
      };
    }
    const itemNotes =
      typeof item.notes === "string" ? item.notes.trim().slice(0, 200) : "";

    items.push({
      product_id: item.product_id.trim(),
      quantity: qty,
      notes: itemNotes || null,
    });
  }

  const notes =
    typeof input.notes === "string" ? input.notes.trim().slice(0, 300) : "";

  return {
    ok: true,
    data: {
      orderType,
      tableId,
      paymentMethod,
      discountPercent,
      items,
      idempotencyKey,
      notes: notes || null,
    },
  };
}

export function validateUpdateKitchenStatusInput(raw: unknown): ValidationResult<{
  ticketId: string;
  newStatus: "preparing" | "ready";
}> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data status dapur tidak valid." };
  }
  const input = raw as Record<string, unknown>;
  if (!isValidUuid(input.ticketId)) {
    return { ok: false, error: "ID tiket dapur tidak valid." };
  }
  if (input.newStatus !== "preparing" && input.newStatus !== "ready") {
    return { ok: false, error: "Status tujuan dapur tidak valid." };
  }
  return {
    ok: true,
    data: {
      ticketId: input.ticketId.trim(),
      newStatus: input.newStatus,
    },
  };
}

export function validateOrderIdInput(raw: unknown): ValidationResult<{
  orderId: string;
}> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data pesanan tidak valid." };
  }
  const input = raw as Record<string, unknown>;
  if (!isValidUuid(input.orderId)) {
    return { ok: false, error: "ID pesanan tidak valid." };
  }
  return { ok: true, data: { orderId: input.orderId.trim() } };
}

export function validateCancelOrderInput(raw: unknown): ValidationResult<{
  orderId: string;
  reason: string | null;
}> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data pembatalan tidak valid." };
  }
  const input = raw as Record<string, unknown>;
  if (!isValidUuid(input.orderId)) {
    return { ok: false, error: "ID pesanan tidak valid." };
  }
  const reason =
    typeof input.reason === "string" ? input.reason.trim().slice(0, 150) : "";
  return {
    ok: true,
    data: {
      orderId: input.orderId.trim(),
      reason: reason || null,
    },
  };
}

export interface ValidatedUpsertProductInput {
  productId: string | null;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
}

export function validateUpsertProductInput(
  raw: unknown
): ValidationResult<ValidatedUpsertProductInput> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Data produk tidak valid." };
  }
  const input = raw as Record<string, unknown>;

  let productId: string | null = null;
  if (input.productId !== null && input.productId !== undefined && input.productId !== "") {
    if (!isValidUuid(input.productId)) {
      return { ok: false, error: "ID produk tidak valid." };
    }
    productId = input.productId.trim();
  }

  if (!isValidUuid(input.categoryId)) {
    return { ok: false, error: "Kategori produk wajib dipilih." };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length < 1 || name.length > 120) {
    return { ok: false, error: "Nama produk wajib 1–120 karakter." };
  }

  const description =
    typeof input.description === "string"
      ? input.description.trim().slice(0, 400)
      : "";

  const price = typeof input.price === "number" ? input.price : Number(input.price);
  if (!Number.isFinite(price) || price < 0 || price > 99_999_999) {
    return { ok: false, error: "Harga produk tidak valid." };
  }

  let imageUrl: string | null = null;
  if (typeof input.imageUrl === "string" && input.imageUrl.trim().length > 0) {
    const cleaned = input.imageUrl.trim();
    if (cleaned.length > 300 || !cleaned.startsWith("/images/products/")) {
      return {
        ok: false,
        error: "Gambar produk harus dipilih dari katalog bawaan.",
      };
    }
    imageUrl = cleaned;
  }

  if (typeof input.isAvailable !== "boolean") {
    return { ok: false, error: "Status ketersediaan produk tidak valid." };
  }

  return {
    ok: true,
    data: {
      productId,
      categoryId: input.categoryId.trim(),
      name,
      description: description || null,
      price: Math.round(price * 100) / 100,
      imageUrl,
      isAvailable: input.isAvailable,
    },
  };
}
