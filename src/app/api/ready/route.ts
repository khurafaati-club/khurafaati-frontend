import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import { backendUrl } from "@/lib/backend";

// Once per server process.
let started: Promise<void> | undefined;

/**
 * Cloud Run asks this before a new instance takes visitors (khurafaati-infra, web.tf). An instance
 * starts with the pages from when the image was built, maybe days ago, and nobody told it about
 * the products changed since. So the first call drops them, and the first visitor gets the current
 * list. If the backend can't be reached, the built pages are better than none: they stay.
 */
export async function GET() {
  await connection();
  started ??= dropBuiltPages();
  await started;
  return new Response("ok", { headers: { "cache-control": "no-store" } });
}

async function dropBuiltPages() {
  const url = backendUrl("/products");
  if (!url) return;
  const reachable = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5_000) }).then(
    (res) => res.ok,
    () => false,
  );
  if (reachable) revalidateTag("catalog", { expire: 0 });
}
