export type WorkspaceKey = "cashier" | "kitchen" | "owner";

export const WORKSPACE_STORAGE_KEY = "siteworthy_pos_last_workspace";

export interface WorkspaceDefinition {
  key: WorkspaceKey;
  href: string;
  label: string;
  englishLabel: string;
  description: string;
  deviceHint: string;
}

export const WORKSPACES: WorkspaceDefinition[] = [
  {
    key: "cashier",
    href: "/cashier",
    label: "Kasir",
    englishLabel: "Cashier",
    description: "Mengelola pesanan pelanggan, meja, dan simulasi pembayaran.",
    deviceHint: "Tablet / Desktop",
  },
  {
    key: "kitchen",
    href: "/kitchen",
    label: "Dapur",
    englishLabel: "Kitchen",
    description: "Menerima tiket pesanan masuk dan memproses status makanan.",
    deviceHint: "Tablet / Desktop",
  },
  {
    key: "owner",
    href: "/owner",
    label: "Pemilik",
    englishLabel: "Owner",
    description: "Memantau ringkasan penjualan, produk, meja, dan aktivitas.",
    deviceHint: "Desktop / Tablet",
  },
];

export function isWorkspaceKey(value: string | null): value is WorkspaceKey {
  return value === "cashier" || value === "kitchen" || value === "owner";
}
