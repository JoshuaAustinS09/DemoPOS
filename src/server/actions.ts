"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CancelOrderResult,
  CompleteOrderResult,
  CreatePaidOrderResult,
  Product,
  UpdateKitchenStatusResult,
} from "@/types/database";
import { enforceRateLimit } from "./rate-limit";
import {
  validateCancelOrderInput,
  validateCreateOrderInput,
  validateOrderIdInput,
  validateUpdateKitchenStatusInput,
  validateUpsertProductInput,
} from "./validation";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function formatRpcError(message: string): string {
  const colonIdx = message.indexOf(":");
  if (colonIdx > 0 && colonIdx < 40) {
    const prefix = message.slice(0, colonIdx).trim();
    if (/^[A-Z0-9_]+$/.test(prefix)) {
      return message.slice(colonIdx + 1).trim();
    }
  }
  return "Terjadi kesalahan pada server. Silakan coba lagi.";
}

export async function createPaidOrderAction(
  rawInput: unknown
): Promise<ActionResult<CreatePaidOrderResult>> {
  const parsed = validateCreateOrderInput(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const limit = await enforceRateLimit("order", 20, 60);
  if (!limit.allowed) return { ok: false, error: limit.error };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("create_paid_order", {
    p_order_type: parsed.data.orderType,
    p_table_id: parsed.data.tableId,
    p_payment_method: parsed.data.paymentMethod,
    p_discount_percent: parsed.data.discountPercent,
    p_items: parsed.data.items,
    p_idempotency_key: parsed.data.idempotencyKey,
    p_notes: parsed.data.notes,
  });

  if (error) {
    console.error("[createPaidOrderAction]", error.message);
    return { ok: false, error: formatRpcError(error.message) };
  }

  return { ok: true, data };
}

export async function updateKitchenStatusAction(
  rawInput: unknown
): Promise<ActionResult<UpdateKitchenStatusResult>> {
  const parsed = validateUpdateKitchenStatusInput(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const limit = await enforceRateLimit("kitchen", 40, 60);
  if (!limit.allowed) return { ok: false, error: limit.error };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("update_kitchen_status", {
    p_ticket_id: parsed.data.ticketId,
    p_new_status: parsed.data.newStatus,
  });

  if (error) {
    console.error("[updateKitchenStatusAction]", error.message);
    return { ok: false, error: formatRpcError(error.message) };
  }

  return { ok: true, data };
}

export async function completeOrderAction(
  rawInput: unknown
): Promise<ActionResult<CompleteOrderResult>> {
  const parsed = validateOrderIdInput(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const limit = await enforceRateLimit("status", 30, 60);
  if (!limit.allowed) return { ok: false, error: limit.error };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("complete_order", {
    p_order_id: parsed.data.orderId,
  });

  if (error) {
    console.error("[completeOrderAction]", error.message);
    return { ok: false, error: formatRpcError(error.message) };
  }

  return { ok: true, data };
}

export async function cancelOrderAction(
  rawInput: unknown
): Promise<ActionResult<CancelOrderResult>> {
  const parsed = validateCancelOrderInput(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const limit = await enforceRateLimit("status", 20, 60);
  if (!limit.allowed) return { ok: false, error: limit.error };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("cancel_order", {
    p_order_id: parsed.data.orderId,
    p_reason: parsed.data.reason,
  });

  if (error) {
    console.error("[cancelOrderAction]", error.message);
    return { ok: false, error: formatRpcError(error.message) };
  }

  return { ok: true, data };
}

export async function upsertProductAction(
  rawInput: unknown
): Promise<ActionResult<Product>> {
  const parsed = validateUpsertProductInput(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const limit = await enforceRateLimit("product", 30, 60);
  if (!limit.allowed) return { ok: false, error: limit.error };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("upsert_product", {
    p_product_id: parsed.data.productId,
    p_category_id: parsed.data.categoryId,
    p_name: parsed.data.name,
    p_description: parsed.data.description,
    p_price: parsed.data.price,
    p_image_url: parsed.data.imageUrl,
    p_is_available: parsed.data.isAvailable,
  });

  if (error) {
    console.error("[upsertProductAction]", error.message);
    return { ok: false, error: formatRpcError(error.message) };
  }

  return { ok: true, data };
}
