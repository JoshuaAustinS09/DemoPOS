import { WorkspaceSwitcher } from "@/components/ui/WorkspaceSwitcher";

export default function KitchenPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <WorkspaceSwitcher active="kitchen" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h1 className="font-display text-xl font-semibold text-charcoal">
            Ruang Kerja Dapur (KDS)
          </h1>
          <p className="mt-1 text-sm text-muted">
            Shell navigasi siap. Papan pesanan New / Preparing / Ready dan
            pembaruan real-time akan dibangun pada Tahap 4.
          </p>
        </div>
      </main>
    </div>
  );
}
