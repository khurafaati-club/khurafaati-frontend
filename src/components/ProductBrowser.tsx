"use client";

import { useMemo, useState } from "react";
import { ALL_SIZES, CATEGORIES, type Category, type Product, type Size } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { Icon } from "./Icons";
import { ProductCard } from "./ProductCard";
import { QuickView } from "./QuickView";

export type CatFilter = Category | "all";
type Sort = "featured" | "new" | "price-asc" | "price-desc" | "name";

type Props = {
  title: string;
  id?: string;
  initialCategory?: CatFilter;
  initialQuery?: string;
  /** Controlled category (shop page keeps it in the URL) */
  category?: CatFilter;
  onCategoryChange?: (c: CatFilter) => void;
  breadcrumb?: boolean;
};

const TABS: { id: CatFilter; label: string }[] = [
  { id: "all", label: "All" },
  ...CATEGORIES.map((c) => ({ id: c.id as CatFilter, label: c.plural })),
];

function sortProducts(list: Product[], sort: Sort) {
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
    if (a.price == null && b.price == null) return 0;
    if (a.price == null) return 1;
    if (b.price == null) return -1;
    return (a.price - b.price) * dir;
  };
  const copy = [...list];
  if (sort === "new") return copy.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
  if (sort === "price-asc") return copy.sort(byPrice(1));
  if (sort === "price-desc") return copy.sort(byPrice(-1));
  if (sort === "name") return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

export function ProductBrowser({ title, id, initialCategory = "all", initialQuery = "", category, onCategoryChange, breadcrumb }: Props) {
  const { products, colours: allColours } = useCatalog();
  const [localCat, setLocalCat] = useState<CatFilter>(initialCategory);
  const cat = category ?? localCat;
  const Heading = breadcrumb ? "h1" : "h2";
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colours, setColours] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("featured");
  const [query, setQuery] = useState(initialQuery);
  const [quick, setQuick] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (sizes.length === 0 || sizes.some((s) => p.inStock.includes(s))) &&
        (colours.length === 0 || colours.includes(p.colorName)) &&
        (!q || `${p.name} ${p.colorName} ${p.category}`.toLowerCase().includes(q)),
    );
    return sortProducts(list, sort);
  }, [products, cat, sizes, colours, sort, query]);

  function pickCategory(next: CatFilter) {
    if (onCategoryChange) onCategoryChange(next);
    else setLocalCat(next);
  }

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const activeFilters = sizes.length + colours.length + (query ? 1 : 0);

  const filters = (
    <div className="flex flex-col gap-7">
      <fieldset className="hidden lg:block">
        <legend className="mb-3 font-display text-lg font-bold">Category</legend>
        <div className="flex flex-col">
          {TABS.map((t) => {
            const n = t.id === "all" ? products.length : products.filter((p) => p.category === t.id).length;
            return (
              <label key={t.id} className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="category"
                    checked={cat === t.id}
                    onChange={() => pickCategory(t.id)}
                    className="size-[18px] accent-ink"
                  />
                  <span className={cat === t.id ? "font-extrabold" : ""}>{t.id === "all" ? "All products" : t.label}</span>
                </span>
                <span className="text-muted">{n}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-display text-lg font-bold">Size</legend>
        <div className="flex flex-wrap gap-2">
          {ALL_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sizes.includes(s)}
              onClick={() => setSizes((l) => toggle(l, s))}
              className={`min-h-11 min-w-12 rounded-full border-[2.5px] border-ink px-3 text-sm font-extrabold ${
                sizes.includes(s) ? "bg-ink text-cream" : "bg-paper"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-display text-lg font-bold">Colour</legend>
        <div className="flex flex-wrap gap-2.5">
          {allColours.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={colours.includes(c.name)}
              aria-label={c.name}
              title={c.name}
              onClick={() => setColours((l) => toggle(l, c.name))}
              className={`size-9 rounded-full border-[2.5px] border-ink ${colours.includes(c.name) ? "ring-3 ring-ink ring-offset-2 ring-offset-paper" : ""}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </fieldset>
      {activeFilters > 0 ? (
        <button
          type="button"
          onClick={() => {
            setSizes([]);
            setColours([]);
            setQuery("");
          }}
          className="self-start font-extrabold underline"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );

  return (
    <section id={id} className="mx-auto max-w-[1344px] scroll-mt-6 px-4 pt-14 pb-16 sm:px-8 lg:pt-20 lg:pb-20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-7 sm:gap-5">
        <div className="flex flex-col gap-2">
          {breadcrumb ? <span className="text-sm text-muted">Home / Shop</span> : null}
          {/* On the shop page (the one with the breadcrumb) this is the page's title; on the home page, a section. */}
          <Heading className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</Heading>
          {query ? (
            <p className="text-muted">
              Results for “<strong className="text-ink">{query}</strong>”
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? "product" : "products"}
          </span>
          <label className="flex items-center gap-2.5 font-bold">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="min-h-11 rounded-2xl border-[2.5px] border-ink bg-paper px-3 font-semibold"
            >
              <option value="featured">Featured</option>
              <option value="new">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
      </div>

      {/* Phone / tablet: filters button + category chips in one swipeable row, collapsible filters */}
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 lg:hidden">
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="mobile-filters"
            onClick={() => setFiltersOpen((o) => !o)}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-full border-[2.5px] border-ink bg-paper px-4 font-extrabold"
          >
            <Icon name="filter" size={18} /> Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          <div role="group" aria-label="Category" className="flex shrink-0 gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={cat === t.id}
                onClick={() => pickCategory(t.id)}
                className={`min-h-10 shrink-0 rounded-full border-[2.5px] border-ink px-4 font-extrabold ${cat === t.id ? "bg-ink text-cream" : "bg-paper"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {filtersOpen ? (
          <div id="mobile-filters" className="rounded-3xl border-[2.5px] border-ink bg-paper p-5">
            {filters}
          </div>
        ) : null}
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside aria-label="Filters" className="sticky top-6 hidden rounded-3xl border-[2.5px] border-ink bg-paper p-6 lg:block">
          {filters}
        </aside>
        {shown.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
            {shown.map((p) => (
              <ProductCard key={p.slug} product={p} onQuickView={setQuick} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border-[2.5px] border-dashed border-ink bg-paper p-10 text-center">
            <p className="font-display text-2xl font-bold">No nonsense found.</p>
            <p className="mt-2 text-muted">Try another size, colour or search.</p>
          </div>
        )}
      </div>

      <QuickView product={quick} onClose={() => setQuick(null)} />
    </section>
  );
}
