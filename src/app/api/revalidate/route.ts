import { revalidateTag } from "next/cache";
import { isAllowedRevalidateCaller } from "@/lib/revalidate-auth";

/**
 * The backend calls this after a product changes, so the next page shows it straight away
 * instead of a copy up to a minute or two old. Off (404) until REVALIDATE_CALLER is set.
 */
export async function POST(request: Request) {
  const caller = process.env.REVALIDATE_CALLER;
  if (!caller) return new Response(null, { status: 404 });

  const token = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  const audience = process.env.REVALIDATE_AUDIENCE ?? "khurafaati-shop-revalidate";
  if (!token || !(await isAllowedRevalidateCaller(token, { caller, audience }))) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  // Expire now: the next visitor gets fresh data, nobody is served the old list again.
  revalidateTag("catalog", { expire: 0 });
  return Response.json({ revalidated: true });
}
