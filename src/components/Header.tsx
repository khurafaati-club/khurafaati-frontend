"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCartCount } from "@/lib/cart";
import { CATEGORIES } from "@/lib/products";
import { site } from "@/lib/site";
import { useWishlist } from "@/lib/wishlist";
import { useCatalog } from "./CatalogProvider";
import { Garment } from "./Garment";
import { Icon } from "./Icons";

const NAV = [
  { href: "/shop?category=tee", label: "T-shirts" },
  { href: "/shop?category=hoodie", label: "Hoodies" },
  { href: "/shop?category=sweatshirt", label: "Sweatshirts" },
  { href: "/club", label: "The Club" },
];

/** Phone menu only: on larger screens these sit in the header as icons or in the footer. */
const MOBILE_EXTRA = [
  { href: "/account", label: "My account" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/track-order", label: "Track an order" },
  { href: "/help", label: "Help" },
];

const FEATURE_COLOURS = { tee: "#E8833A", hoodie: "#2F6FB0", sweatshirt: "#5C8A5A" } as const;
const FEATURE_TINTS = { tee: "bg-peach", hoodie: "bg-sky", sweatshirt: "bg-mint" } as const;

export function Header() {
  const count = useCartCount();
  const { products } = useCatalog();
  const saved = useWishlist().length;
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    setMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="relative z-30 bg-cream">
      <p className="bg-ink px-4 py-2.5 text-center text-sm font-bold text-cream">{site.announcement}</p>

      <div className="mx-auto flex h-20 max-w-[1344px] items-center gap-3 px-4 sm:px-8 lg:gap-5">
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full border-[2.5px] border-ink bg-paper lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>

        <Link href="/" className="flex items-center gap-3" aria-label="Khurafaati home">
          <Image
            src="/brand/monkey.png"
            alt=""
            width={52}
            height={52}
            className="size-11 rounded-full border-[2.5px] border-ink object-cover sm:size-[52px]"
            priority
          />
          <span className="font-display text-2xl font-bold tracking-tight sm:text-[30px]">Khurafaati</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 text-[16px] font-extrabold lg:flex">
          <div className="group relative">
            <Link
              href="/shop"
              className="flex min-h-11 items-center gap-1.5 rounded-full px-3 whitespace-nowrap hover:bg-sand"
              aria-haspopup="true"
            >
              Shop <Icon name="chevron" size={16} />
            </Link>
            {/* Mega menu: opens on hover or keyboard focus */}
            <div className="invisible absolute top-full left-0 w-[760px] translate-y-1 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="grid grid-cols-3 gap-4 rounded-3xl border-[2.5px] border-ink bg-paper p-5 font-normal shadow-[8px_8px_0_#1F2233]">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.id}
                    href={`/shop?category=${c.id}`}
                    className={`lift flex flex-col gap-2 rounded-2xl border-[2.5px] border-ink p-4 ${FEATURE_TINTS[c.id]}`}
                  >
                    <Garment kind={c.id} color={FEATURE_COLOURS[c.id]} className="h-24 self-center" />
                    <span className="font-display text-xl font-bold">{c.plural}</span>
                    <span className="text-sm leading-snug text-muted">{c.blurb}</span>
                    <span className="text-sm font-extrabold">
                      {products.filter((p) => p.category === c.id).length} styles →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} className="flex min-h-11 items-center rounded-full px-3 whitespace-nowrap hover:bg-sand">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          <form role="search" onSubmit={search} className="hidden xl:block">
            <label className="flex h-12 w-52 items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-paper px-4">
              <Icon name="search" size={18} className="text-muted" />
              <span className="sr-only">Search products</span>
              <input
                name="q"
                type="search"
                placeholder="Search the shop"
                className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
              />
            </label>
          </form>
          <Link
            href="/shop"
            aria-label="Search"
            className="hidden size-12 place-items-center rounded-full border-[2.5px] border-ink bg-paper sm:grid xl:hidden"
          >
            <Icon name="search" />
          </Link>
          <Link
            href="/account"
            aria-label="My account"
            className="hidden size-12 place-items-center rounded-full border-[2.5px] border-ink bg-paper sm:grid lg:hidden xl:grid"
          >
            <Icon name="user" />
          </Link>
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${saved} ${saved === 1 ? "item" : "items"}`}
            className="relative hidden size-12 place-items-center rounded-full border-[2.5px] border-ink bg-paper sm:grid"
          >
            <Icon name="heart" />
            {saved ? (
              <span aria-hidden="true" className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-ink bg-sun px-1 text-[11px] font-extrabold">
                {saved}
              </span>
            ) : null}
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            className="pop flex h-12 items-center gap-2 rounded-full border-[2.5px] border-ink bg-orange px-4 font-extrabold sm:px-5"
          >
            <Icon name="bag" />
            <span className="whitespace-nowrap">
              <span className="sr-only sm:not-sr-only">Cart </span>
              <span aria-live="polite">
                ({count}
                <span className="sr-only"> items</span>)
              </span>
            </span>
          </Link>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-menu" className="border-t-[2.5px] border-ink bg-paper px-4 pt-4 pb-6 sm:px-8 lg:hidden">
          <form role="search" onSubmit={search} className="mb-4">
            <label className="flex h-12 items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-cream px-4">
              <Icon name="search" size={18} className="text-muted" />
              <span className="sr-only">Search products</span>
              <input name="q" type="search" placeholder="Search tees, hoodies…" className="w-full bg-transparent outline-none" />
            </label>
          </form>
          <nav aria-label="Mobile" className="flex flex-col text-lg font-extrabold">
            <Link href="/shop" onClick={() => setMenuOpen(false)} className="border-b-2 border-sand py-3">
              Shop all
            </Link>
            {NAV.map((n) => (
              <Link key={n.label} href={n.href} onClick={() => setMenuOpen(false)} className="border-b-2 border-sand py-3">
                {n.label}
              </Link>
            ))}
            {MOBILE_EXTRA.map((n) => (
              <Link key={n.label} href={n.href} onClick={() => setMenuOpen(false)} className="border-b-2 border-sand py-3 text-base font-bold">
                {n.label}
                {n.href === "/wishlist" && saved ? ` (${saved})` : ""}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
