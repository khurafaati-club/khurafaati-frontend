import { unstable_rethrow } from "next/navigation";
import type { Failure } from "./backend";

/**
 * Waits for a server action called from a form. When the browser can't reach the shop (connection
 * dropped, or a new version was just deployed), the action throws, which would replace the page and
 * lose what was typed: this turns it into a message to show instead. Redirects also arrive as
 * throws, so those go on to Next.js.
 */
export async function reachServer<T>(action: Promise<T>): Promise<T | Failure> {
  try {
    return await action;
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, message: "We couldn't reach the shop. Check your connection and try again." };
  }
}
