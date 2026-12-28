"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  Search,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { upsertProductAction } from "@/server/actions";
import type { Category, Product } from "@/types/database";
import { BUILT_IN_PRODUCT_IMAGES } from "./product-images";

interface OwnerProductManagerProps {
  categories: Category[];
  products: Product[];
  onProductsChanged: () => Promise<void>;
}

interface ProductFormState {
  productId: string | null;
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string;
  isAvailable: boolean;
}

export function OwnerProductManager({
  categories,
  products,
  onProductsChanged,
}: OwnerProductManagerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>({
    productId: null,
    name: "",
    description: "",
    price: "",
    categoryId: categories[0]?.id ?? "",
    imageUrl: BUILT_IN_PRODUCT_IMAGES[0]?.url ?? "",
    isAvailable: true,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    if (!query) return true;
    const catName = categoryMap.get(p.category_id) ?? "";
    return (
      p.name.toLowerCase().includes(query) ||
      catName.toLowerCase().includes(query)
    );
  });

  const openCreateModal = () => {
    setFormError(null);
    setForm({
      productId: null,
      name: "",
      description: "",
      price: "",
      categoryId: categories[0]?.id ?? "",
      imageUrl: BUILT_IN_PRODUCT_IMAGES[0]?.url ?? "",
      isAvailable: true,
    });
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormError(null);
    setForm({
      productId: product.id,
      name: product.name,
      description: product.description ?? "",
      price: String(Number(product.price)),
      categoryId: product.category_id,
      imageUrl: product.image_url ?? BUILT_IN_PRODUCT_IMAGES[0]?.url ?? "",
      isAvailable: product.is_available,
    });
    setFormOpen(true);
  };

  const handleToggleAvailability = async (product: Product) => {
    setTogglingId(product.id);
    setListError(null);
    try {
      const result = await upsertProductAction({
        productId: product.id,
        categoryId: product.category_id,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        imageUrl: product.image_url,
        isAvailable: !product.is_available,
      });

      if (!result.ok) {
        setListError(result.error);
        return;
      }

      await onProductsChanged();
    } catch {
      setListError("Gagal mengubah ketersediaan produk. Silakan coba lagi.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedPrice = Number(form.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError("Harga produk harus berupa angka 0 atau lebih.");
      return;
    }

    setSaving(true);
    try {
      const result = await upsertProductAction({
        productId: form.productId,
        categoryId: form.categoryId,
        name: form.name,
        description: form.description || null,
        price: parsedPrice,
        imageUrl: form.imageUrl || null,
        isAvailable: form.isAvailable,
      });

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      setFormOpen(false);
      await onProductsChanged();
    } catch {
      setFormError("Gagal menyimpan data produk. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="Pengelolaan produk"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-charcoal">
            Kelola Produk
          </h2>
          <p className="text-xs text-muted">
            {products.length} produk · perubahan ketersediaan langsung sinkron ke
            Kasir
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-forest-green px-3.5 py-2 text-xs font-medium text-pure-white hover:bg-deep-forest"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>Tambah Produk</span>
        </button>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          strokeWidth={1.75}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama produk atau kategori..."
          aria-label="Cari produk"
          className="w-full rounded-lg border border-border bg-warm-ivory py-2 pl-9 pr-4 text-xs text-charcoal placeholder:text-muted focus:border-forest-green focus:bg-pure-white focus:outline-none"
        />
      </div>

      {listError ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>{listError}</p>
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-medium text-muted">
              <th className="pb-2 pr-3">Produk</th>
              <th className="pb-2 pr-3">Kategori</th>
              <th className="pb-2 pr-3 text-right">Harga</th>
              <th className="pb-2 pr-3">Ketersediaan</th>
              <th className="pb-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filteredProducts.map((product) => {
              const isBusy = togglingId === product.id;

              return (
                <tr key={product.id}>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-warm-ivory">
                        {product.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted">
                            <UtensilsCrossed className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-charcoal">
                          {product.name}
                        </p>
                        {product.description ? (
                          <p className="max-w-xs truncate text-[11px] text-muted">
                            {product.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-muted">
                    {categoryMap.get(product.category_id) ?? "-"}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-charcoal">
                    {formatRupiah(Number(product.price))}
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleAvailability(product)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-60 ${
                        product.is_available
                          ? "border-success/30 bg-success/10 text-success hover:bg-success/20"
                          : "border-danger/30 bg-danger/10 text-danger hover:bg-danger/20"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : null}
                      <span>
                        {product.is_available ? "Tersedia" : "Habis"}
                      </span>
                    </button>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-charcoal hover:border-forest-green/50"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {formOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
        >
          <form
            onSubmit={(e) => void handleSubmitForm(e)}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-surface"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h3
                id="product-form-title"
                className="font-display text-base font-semibold text-charcoal"
              >
                {form.productId ? "Edit Produk" : "Tambah Produk Baru"}
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormOpen(false)}
                aria-label="Tutup form produk"
                className="rounded-lg p-1.5 text-muted hover:bg-warm-ivory hover:text-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 text-sm">
              <div>
                <label
                  htmlFor="product-name"
                  className="mb-1 block text-xs font-medium text-muted"
                >
                  Nama Produk
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-border bg-warm-ivory px-3 py-2 text-sm text-charcoal focus:border-forest-green focus:bg-pure-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-category"
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Kategori
                  </label>
                  <select
                    id="product-category"
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full rounded-lg border border-border bg-warm-ivory px-3 py-2 text-sm text-charcoal focus:border-forest-green focus:bg-pure-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="product-price"
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Harga (Rupiah)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    required
                    min={0}
                    step={500}
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full rounded-lg border border-border bg-warm-ivory px-3 py-2 text-sm text-charcoal focus:border-forest-green focus:bg-pure-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="product-desc"
                  className="mb-1 block text-xs font-medium text-muted"
                >
                  Deskripsi (opsional)
                </label>
                <textarea
                  id="product-desc"
                  rows={2}
                  maxLength={400}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-warm-ivory px-3 py-2 text-sm text-charcoal focus:border-forest-green focus:bg-pure-white focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-muted">
                  Pilih Gambar Bawaan
                </p>
                <div className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto rounded-lg border border-border bg-warm-ivory/60 p-2 sm:grid-cols-6">
                  {BUILT_IN_PRODUCT_IMAGES.map((img) => {
                    const selected = form.imageUrl === img.url;
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: img.url })}
                        title={img.label}
                        className={`relative aspect-[4/3] overflow-hidden rounded-md border transition-all ${
                          selected
                            ? "border-forest-green ring-2 ring-forest-green/40"
                            : "border-border opacity-80 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={img.label}
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm({ ...form, isAvailable: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-border text-forest-green focus:ring-forest-green"
                />
                <span>Produk tersedia untuk dipesan</span>
              </label>

              {formError ? (
                <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-danger">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                  />
                  <p>{formError}</p>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-charcoal hover:bg-warm-ivory"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-forest-green px-4 py-2 text-sm font-medium text-pure-white hover:bg-deep-forest disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Produk</span>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}
