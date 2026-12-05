/**
 * THEME HELPERS
 * -------------
 * The active theme is stored in ONE place: the `data-theme` attribute on <html>.
 * CSS variables in globals.css react to it, and React components read it with
 * the `useTheme` hook (which watches the attribute).
 *
 * On first load an inline script in layout.js sets the attribute *before* the
 * page paints, so there is no flash of the wrong theme (see THEME_SCRIPT).
 */

export const THEME_KEY = "theme";

/**
 * Runs in <head> before React hydrates. Kept as a plain string because it
 * must execute synchronously and without any bundle.
 * Order of preference: saved choice → OS preference → dark.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})();`;

export function getTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode / storage disabled: theme still applies for this visit */
  }
}

/**
 * Toggle the theme. When the browser supports the View Transitions API, the new
 * theme is revealed as a circle growing out of the point that was clicked.
 * Browsers without the API get an instant swap.
 *
 * @param {{x:number, y:number}} [origin] viewport coordinates of the click
 */
export function toggleTheme(origin) {
  const next = getTheme() === "dark" ? "light" : "dark";
  if (!document.startViewTransition) {
    applyTheme(next);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? 0;
  // Radius big enough to cover the farthest corner of the viewport
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => applyTheme(next));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}
