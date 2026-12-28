import { WorkspaceSwitcher } from "@/components/ui/WorkspaceSwitcher";
import { OwnerWorkspace } from "@/components/owner/OwnerWorkspace";

export default function OwnerPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <WorkspaceSwitcher active="owner" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <OwnerWorkspace />
      </main>
    </div>
  );
}
