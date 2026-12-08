import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { Star } from "./Icons";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-[1344px] items-center gap-10 px-4 pt-6 pb-8 sm:px-8 sm:pt-8 sm:pb-16 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12 lg:pt-12 lg:pb-20">
      <div className="flex flex-col items-start gap-4 sm:gap-6">
        <span className="-rotate-2 rounded-full border-2 border-ink bg-sun px-4 py-2 text-sm font-extrabold">
          New drop · {site.dropName}
        </span>
        <h1 className="font-display text-[clamp(52px,8vw,96px)] leading-[0.95] font-bold tracking-tight">
          Wear the
          <br />
          nonsense.
        </h1>
        <p className="max-w-[30ch] text-lg leading-relaxed text-muted sm:text-xl">{site.description}</p>
        <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3.5">
          <Link href="/shop" className="pop rounded-full border-[2.5px] border-ink bg-ink px-3 py-3.5 text-center text-[15px] font-extrabold text-cream sm:px-7 sm:py-4 sm:text-[17px]">
            Shop the drop
          </Link>
          <Link href="/#categories" className="pop rounded-full border-[2.5px] border-ink bg-paper px-3 py-3.5 text-center text-[15px] font-extrabold whitespace-nowrap sm:px-7 sm:py-4 sm:text-[17px]">
            Browse categories
          </Link>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-muted">
          {site.heroNotes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto w-full max-w-[600px] p-3 sm:p-5">
        <div className="doodle -rotate-2 border-[3px] border-ink bg-paper p-5 shadow-[10px_10px_0_#5C8A5A] sm:p-7">
          <Image
            src="/brand/logo.png"
            alt="Khurafaati logo — a monkey in a cap swinging on a vine above the wordmark, Wear the Nonsense"
            width={815}
            height={525}
            className="h-auto w-full rounded-xl"
            priority
          />
        </div>
        <Star className="absolute -top-1 right-1 size-14 rotate-12 sm:size-16" />
      </div>
    </section>
  );
}

export function Marquee() {
  const text = site.marquee.map((m) => `${m} ✦ `).join("").repeat(2);
  return (
    <div className="overflow-hidden bg-ink py-2.5 text-sun sm:py-4" aria-hidden="true">
      <div className="animate-marquee flex w-max gap-10 font-display text-[18px] font-bold whitespace-nowrap sm:text-[26px]">
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
