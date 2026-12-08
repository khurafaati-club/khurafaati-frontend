/** Class strings shared by the content and account pages, so the Doodle Bazaar look stays consistent. */
export const ui = {
  page: "mx-auto max-w-[1344px] px-4 sm:px-8",
  h1: "font-display text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl",
  h2: "font-display text-3xl font-bold tracking-tight sm:text-4xl",
  card: "rounded-3xl border-[2.5px] border-ink bg-paper",
  label: "flex flex-col gap-1.5 text-sm font-extrabold",
  input: "min-h-12 w-full min-w-0 rounded-2xl border-[2.5px] border-ink bg-white px-4 text-base font-semibold text-ink",
  chip: "rounded-full border-2 border-ink px-3 py-0.5 text-sm font-extrabold",
  btnInk: "pop inline-flex min-h-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-ink px-6 font-extrabold text-cream",
  btnSun: "pop inline-flex min-h-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-sun px-6 font-extrabold text-ink",
  btnPaper: "pop inline-flex min-h-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper px-6 font-extrabold text-ink",
} as const;
