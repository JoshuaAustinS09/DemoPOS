"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Memantau demo_state.generation secara real-time (dan saat reconnect).
 * Ketika generation bertambah (karena reset_demo() berjalan di server),
 * callback onReset dipanggil agar workspace mengosongkan state sementara
 * dan memuat ulang seluruh data dari database.
 */
export function useDemoGeneration(onReset: (newGeneration: number) => void) {
  const knownGenerationRef = useRef<number | null>(null);
  const onResetRef = useRef(onReset);
  const [resetBannerMessage, setResetBannerMessage] = useState<string | null>(
    null
  );

  useEffect(() => {
    onResetRef.current = onReset;
  }, [onReset]);

  const checkGeneration = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("demo_state")
        .select("generation, is_resetting")
        .order("last_reset_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error || !data) return;

      const latestGen = Number(data.generation);
      if (!Number.isFinite(latestGen)) return;

      if (knownGenerationRef.current === null) {
        knownGenerationRef.current = latestGen;
        return;
      }

      if (latestGen > knownGenerationRef.current && !data.is_resetting) {
        knownGenerationRef.current = latestGen;
        setResetBannerMessage(
          `Data demo telah diperbarui ke kondisi awal (generasi #${latestGen}).`
        );
        onResetRef.current(latestGen);
      }
    } catch {
      // Abaikan gangguan jaringan sesaat; pengecekan diulang saat reconnect
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void checkGeneration();
    }, 0);

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`demo-state-watch-${Math.random().toString(36).slice(2, 8)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "demo_state" },
        () => {
          void checkGeneration();
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          void checkGeneration();
        }
      });

    const handleOnline = () => {
      void checkGeneration();
    };
    window.addEventListener("online", handleOnline);

    return () => {
      clearTimeout(initialTimer);
      window.removeEventListener("online", handleOnline);
      void supabase.removeChannel(channel);
    };
  }, [checkGeneration]);

  const dismissResetBanner = useCallback(() => {
    setResetBannerMessage(null);
  }, []);

  return { resetBannerMessage, dismissResetBanner };
}
