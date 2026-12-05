"use client";

import { useSyncExternalStore } from "react";
import { getTheme } from "@/lib/theme";

/**
 * Subscribes React to the `data-theme` attribute on <html>.
 *
 * Why useSyncExternalStore instead of useState + useEffect?
 * The theme lives OUTSIDE React (it is set by an inline script before
 * hydration, and can be changed by the navbar toggle or the command palette).
 * useSyncExternalStore is React's official way to read external state: every
 * component that uses this hook stays in sync, and there is no tearing.
 */
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

// On the server there is no document: assume dark (the default design).
const getServerSnapshot = () => "dark";

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, getServerSnapshot);
}
