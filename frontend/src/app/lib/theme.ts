import { createContext, useContext } from "react";

// ── Brand colors
export const NAVY = "#13213B";
export const GOLD = "#E8A33D";
export const LIVE_RED = "#D4423D";

// ── Theme
export function makeTheme(dark: boolean) {
  return {
    bgPage: dark ? "#0D1526" : "#F1F3F7",
    bgCard: dark ? "#1A2744" : "#FFFFFF",
    bgCardHover: dark ? "#1E2E50" : "#F8FAFC",
    bgSidebar: dark ? "#0A1020" : NAVY,
    bgHeader: dark ? "#131F38" : "#FFFFFF",
    bgInput: dark ? "#0D1526" : "#F8FAFC",
    textPrimary: dark ? "#E2E8F0" : NAVY,
    textSecondary: dark ? "#94A3B8" : "#374151",
    textMuted: dark ? "#475569" : "#9CA3AF",
    border: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)",
    borderStrong: dark ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.13)",
    divider: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
    sidebarText: dark ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.5)",
    sidebarActive: GOLD,
    badgeBg: dark ? "#1E2E50" : "#F1F3F7",
  };
}
export type Theme = ReturnType<typeof makeTheme>;

export const ThemeCtx = createContext<{ isDark: boolean; t: Theme; toggleDark: () => void }>({
  isDark: false,
  t: makeTheme(false),
  toggleDark: () => {},
});
export const useTheme = () => useContext(ThemeCtx);
