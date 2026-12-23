import { WorkspaceSwitcher } from "@/components/ui/WorkspaceSwitcher";
import { CashierWorkspace } from "@/components/cashier/CashierWorkspace";

export default function CashierPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <WorkspaceSwitcher active="cashier" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <CashierWorkspace />
      </main>
    </div>
  );
}
