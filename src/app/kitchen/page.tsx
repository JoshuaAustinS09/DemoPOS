import { WorkspaceSwitcher } from "@/components/ui/WorkspaceSwitcher";
import { KitchenWorkspace } from "@/components/kitchen/KitchenWorkspace";

export default function KitchenPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <WorkspaceSwitcher active="kitchen" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <KitchenWorkspace />
      </main>
    </div>
  );
}
