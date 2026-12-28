"use client";

import Image from "next/image";
import { Plus, Search, UtensilsCrossed } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { Category, Product } from "@/types/database";

interface ProductCatalogProps {
  categories: Category[];
  products: Product[];
  selectedCategoryId: string;
  searchQuery: string;
  onCategoryChange: (categoryId: string) => void;
  onSearchChange: (query: string) => void;
  onSelectProduct?: (product: Product) => void;
}

export function ProductCatalog({
  categories,
  products,
  selectedCategoryId,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectProduct,
}: ProductCatalogProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchCategory =
      selectedCategoryId === "all" ||
      product.category_id === selectedCategoryId;
    if (!matchCategory) return false;

    if (!normalizedQuery) return true;
    const categoryName = categoryMap.get(product.category_id) ?? "";
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      (product.description ?? "").toLowerCase().includes(normalizedQuery) ||
      categoryName.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section aria-label="Katalog produk" className="flex flex-col gap-4">
      {/* Bar Pencarian & Filter Kategori */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari menu (contoh: ayam, kopi, soto)..."
            aria-label="Cari produk"
            className="w-full rounded-lg border border-border bg-warm-ivory py-2.5 pl-9 pr-4 text-sm text-charcoal placeholder:text-muted focus:border-forest-green focus:bg-pure-white focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter kategori"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === "all"}
            onClick={() => onCategoryChange("all")}
            className={`shrink-0 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              selectedCategoryId === "all"
                ? "border-deep-forest bg-deep-forest text-pure-white"
                : "border-border bg-surface text-muted hover:border-forest-green/50 hover:text-charcoal"
            }`}
          >
            Semua ({products.length})
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.id).length;
            const isActive = selectedCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`shrink-0 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-deep-forest bg-deep-forest text-pure-white"
                    : "border-border bg-surface text-muted hover:border-forest-green/50 hover:text-charcoal"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Produk */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-warm-ivory text-muted">
            <UtensilsCrossed className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <p className="font-display text-sm font-semibold text-charcoal">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-xs text-muted">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product, index) => {
            const available = product.is_available;
            const categoryName = categoryMap.get(product.category_id) ?? "Menu";

            return (
              <article
                key={product.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-surface transition-colors ${
                  available
                    ? "border-border hover:border-forest-green/50"
                    : "border-border/80 opacity-70"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-warm-ivory">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      loading={index < 3 ? "eager" : "lazy"}
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className={`object-cover ${available ? "" : "grayscale"}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted">
                      <UtensilsCrossed className="h-8 w-8" strokeWidth={1.5} />
                    </div>
                  )}

                  <span
                    className={`absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      available
                        ? "bg-surface/95 text-success border border-border"
                        : "bg-danger text-pure-white"
                    }`}
                  >
                    {available ? "Tersedia" : "Habis"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <p className="text-[11px] font-medium text-muted">
                    {categoryName}
                  </p>
                  <h3 className="mt-0.5 line-clamp-1 font-display text-sm font-semibold text-charcoal">
                    {product.name}
                  </h3>
                  {product.description ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {product.description}
                    </p>
                  ) : null}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-sm font-semibold text-charcoal">
                      {formatRupiah(Number(product.price))}
                    </span>

                    <button
                      type="button"
                      disabled={!available || !onSelectProduct}
                      onClick={() => onSelectProduct?.(product)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        available
                          ? "bg-forest-green text-pure-white hover:bg-deep-forest disabled:cursor-not-allowed disabled:bg-border disabled:text-muted"
                          : "cursor-not-allowed bg-border text-muted"
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>{available ? "Tambah" : "Habis"}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
