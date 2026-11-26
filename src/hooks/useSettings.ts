import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, SETTINGS_STORAGE_KEY, writeJSON } from "../lib/storage";
import type { AppSettings, ThemePreference } from "../lib/types";

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    writeJSON(SETTINGS_STORAGE_KEY, settings);
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const isDark = settings.theme === "dark" || (settings.theme === "system" && media.matches);
      root.dataset.theme = isDark ? "dark" : "light";
      root.dataset.contrast = settings.highContrast ? "high" : "normal";
      root.style.colorScheme = isDark ? "dark" : "light";
    };
    applyTheme();
    media.addEventListener?.("change", applyTheme);
    return () => media.removeEventListener?.("change", applyTheme);
  }, [settings.theme, settings.highContrast]);

  const update = (patch: Partial<AppSettings>) => setSettings((current) => ({ ...current, ...patch }));
  const setTheme = (theme: ThemePreference) => update({ theme });
  const reset = () => setSettings(DEFAULT_SETTINGS);

  return { settings, update, setTheme, reset };
}
