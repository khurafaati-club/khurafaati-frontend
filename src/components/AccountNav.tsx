import Link from "next/link";

const LINKS = [
  { id: "orders", href: "/account", label: "My orders" },
  { id: "profile", href: "/account/profile", label: "Profile" },
  { id: "addresses", href: "/account/addresses", label: "Saved addresses" },
  { id: "wishlist", href: "/wishlist", label: "Wishlist" },
  { id: "track", href: "/track-order", label: "Track an order" },
  { id: "club", href: "/club", label: "Club points" },
  { id: "help", href: "/help", label: "Help centre" },
] as const;

export type AccountSection = (typeof LINKS)[number]["id"];

export function AccountNav({ active }: { active: AccountSection }) {
  return (
    <nav aria-label="Account" className="grid grid-cols-2 gap-1 rounded-3xl border-[2.5px] border-ink bg-paper p-3 lg:sticky lg:grid-cols-1 lg:top-6">
      {LINKS.map((l) => (
        <Link
          key={l.id}
          href={l.href}
          aria-current={l.id === active ? "page" : undefined}
          className={`rounded-2xl px-4 py-3 font-bold ${l.id === active ? "bg-ink text-cream" : "hover:bg-sand"}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
