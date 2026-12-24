import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// index.html reads the same key before the first paint.
const STORAGE_KEY = "theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

const getTheme = (): Theme => {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return systemDark.matches ? "dark" : "light";
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  systemDark.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    systemDark.removeEventListener("change", listener);
  };
};

const setTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  // Colours the browser's own bar on a phone; the same as --page.
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content = theme === "dark" ? "#1d2022" : "#ffffff";
    });
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
};

/** Follows the system until the person picks a theme. */
const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getTheme);
  return {
    theme,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
};

export default useTheme;
