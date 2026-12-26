import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";
import type { Failure } from "./backend";

/**
 * Waits for a server action called from a form. When the connection drops, or the shop was deployed
 * after the page was opened, the action throws, which would replace the page and lose what was
 * typed: this turns it into a message to show instead. Redirects also arrive as throws, so those go
 * on to Next.js.
 */
export async function reachServer<T>(action: Promise<T>): Promise<T | Failure> {
  try {
    return await action;
  } catch (error) {
    unstable_rethrow(error);
    // Every deploy renames the actions, so an older page's forms can't work until it's refreshed.
    if (unstable_isUnrecognizedActionError(error)) {
      return { ok: false, message: "The shop was just updated. Please refresh the page and try again." };
    }
    return { ok: false, message: "We couldn't reach the shop. Check your connection and try again." };
  }
}
