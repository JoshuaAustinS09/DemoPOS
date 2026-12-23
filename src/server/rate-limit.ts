import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function enforceRateLimit(
  scope: "order" | "kitchen" | "product" | "status",
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: true } | { allowed: false; error: string }> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const realIp = headerStore.get("x-real-ip");
  const ip =
    forwarded?.split(",")[0]?.trim() || realIp?.trim() || "local";

  const key = `${scope}:${ip}`.slice(0, 200);
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key: key,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("[rate-limit] RPC error:", error.code, error.message);
    const detail =
      process.env.NODE_ENV !== "production" && error.message
        ? ` (${error.message}${error.code ? ` [${error.code}]` : ""})`
        : "";
    // Fail-safe: jangan diamkan error database, tetapi beri pesan jelas
    return {
      allowed: false,
      error: `Sistem sedang sibuk memvalidasi permintaan. Coba lagi sebentar.${detail}`,
    };
  }

  if (!data) {
    return {
      allowed: false,
      error: "Terlalu banyak permintaan. Tunggu beberapa detik lalu coba lagi.",
    };
  }

  return { allowed: true };
}
