"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

type Theme = "light" | "dark";
const KEY = "dw-theme";

/** Runs in <head> before first paint so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}`;

const root = () => document.documentElement;
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const read = (): Theme | null => (root().dataset.theme === "dark" ? "dark" : root().dataset.theme === "light" ? "light" : null);

function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => null);
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    root().dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {}
  };
  return { theme, toggle, target: theme === "dark" ? "light" : "dark" } as const;
}

/** Top-bar icon button, with a spoken name. */
export function ThemeToggleIcon() {
  const { toggle, target } = useTheme();
  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${target} mode`} className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surf">
      <Icon name={target === "dark" ? "moon" : "sun"} size={19} />
    </button>
  );
}
