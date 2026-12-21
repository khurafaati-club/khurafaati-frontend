"use server";

import { redirect } from "next/navigation";
import { backendUrl, endSession } from "@/lib/session";

/** Logs this browser out: the backend deletes the session, and the cookie goes too. */
export async function logout() {
  const token = await endSession();
  const url = backendUrl("/auth/logout");
  if (token && url) {
    // If the backend can't be reached, the cookie is gone anyway and the session runs out on its own.
    await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    }).catch(() => {});
  }
  redirect("/");
}
