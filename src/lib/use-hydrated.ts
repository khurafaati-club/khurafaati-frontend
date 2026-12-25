import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False until the page's code runs in the browser. Forms keep their button off until then: pressed
 * earlier, the browser would send the form by itself, reloading the page with the fields in its
 * address.
 */
export function useHydrated() {
  return useSyncExternalStore(never, () => true, () => false);
}
