import { Info, Store } from "lucide-react";
import { WorkspaceSelector } from "@/components/ui/WorkspaceSelector";

export default function HomePage() {
  return (
    <main className="flex min-h-full flex-1 flex-col bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-deep-forest text-pure-white">
                <Store className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-charcoal">
                  Rasa &amp; Co. Kitchen
                </p>
                <p className="text-xs text-muted">Siteworthy Restaurant POS</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1 text-xs font-medium text-charcoal">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Demo Interaktif
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
            Satu Restoran. Tiga Ruang Kerja.
            <br className="hidden sm:block" /> Satu Sistem Terintegrasi.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Pilih ruang kerja untuk mencoba alur operasional restoran secara
            langsung tanpa login. Semua perubahan tersinkronisasi secara
            real-time dalam satu database demo bersama.
          </p>
        </header>

        <section aria-label="Pilihan ruang kerja">
          <WorkspaceSelector />
        </section>

        <footer className="mt-10 flex items-start gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-info"
            strokeWidth={1.75}
          />
          <p>
            Ini adalah purwarupa demonstrasi publik, bukan sistem POS produksi.
            Semua transaksi dan pembayaran bersifat simulasi, tidak memerlukan
            akun, dan data demo direset otomatis setiap 6 jam (00:00, 06:00,
            12:00, dan 18:00 WIB). Mohon tidak memasukkan data pelanggan asli.
          </p>
        </footer>
      </div>
    </main>
  );
}
