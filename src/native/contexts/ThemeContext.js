import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import { storage } from "../lib/storage";

const ThemeContext = createContext();
const THEME_KEY = "native_theme_preference_v2";

export const colors = {
  light: {
    background: "#F8FAFC", // Modern slate 50
    surface: "#FFFFFF",
    card: "#FFFFFF",
    cardSecondary: "#F1F5F9",
    border: "#E2E8F0",
    borderLight: "#F1F5F9",
    headerGradStart: "#047857", // Emerald 700
    headerGradEnd: "#0D9488",   // Teal 600
    headerText: "#FFFFFF",
    headerSub: "#CCFBF1",
    text: "#0F172A",          // Slate 900
    textSecondary: "#475569", // Slate 600
    textMuted: "#94A3B8",     // Slate 400
    primary: "#059669",       // Emerald 600
    primaryDark: "#047857",
    primaryLight: "#D1FAE5",
    primaryText: "#065F46",
    accent: "#F59E0B",        // Amber 500
    accentLight: "#FEF3C7",
    accentText: "#92400E",
    indigo: "#6366F1",        // Indigo 500
    indigoLight: "#EEF2FF",
    indigoText: "#3730A3",
    rose: "#F43F5E",          // Rose 500
    roseLight: "#FFE4E6",
    roseText: "#9F1239",
    danger: "#EF4444",
    tabBarBg: "#FFFFFF",
    tabBarBorder: "#E2E8F0",
    tabBarActive: "#059669",
    tabBarInactive: "#94A3B8",
    shadow: "rgba(15, 23, 42, 0.08)",
  },
  dark: {
    background: "#090D16",    // Ultra-modern deep midnight
    surface: "#131B2E",       // Midnight card
    card: "#131B2E",
    cardSecondary: "#1E293B",
    border: "#1E293B",
    borderLight: "#334155",
    headerGradStart: "#064E3B",
    headerGradEnd: "#115E59",
    headerText: "#FFFFFF",
    headerSub: "#99F6E4",
    text: "#F8FAFC",          // Slate 50
    textSecondary: "#CBD5E1", // Slate 300
    textMuted: "#64748B",     // Slate 500
    primary: "#10B981",       // Emerald 500
    primaryDark: "#059669",
    primaryLight: "rgba(16, 185, 129, 0.18)",
    primaryText: "#6EE7B7",
    accent: "#FBBF24",        // Amber 400
    accentLight: "rgba(251, 191, 36, 0.18)",
    accentText: "#FDE68A",
    indigo: "#818CF8",
    indigoLight: "rgba(129, 140, 248, 0.18)",
    indigoText: "#C7D2FE",
    rose: "#FB7185",
    roseLight: "rgba(251, 113, 133, 0.18)",
    roseText: "#FECDD3",
    danger: "#F87171",
    tabBarBg: "#131B2E",
    tabBarBorder: "#1E293B",
    tabBarActive: "#10B981",
    tabBarInactive: "#64748B",
    shadow: "rgba(0, 0, 0, 0.4)",
  }
};

export const subjectColors = {
  Science: { bg: "#D1FAE5", text: "#065F46", dot: "#059669" },
  Mathematics: { bg: "#EEF2FF", text: "#3730A3", dot: "#6366F1" },
  Maths: { bg: "#EEF2FF", text: "#3730A3", dot: "#6366F1" },
  English: { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
  Hindi: { bg: "#FFE4E6", text: "#9F1239", dot: "#F43F5E" },
  Social: { bg: "#F3E8FF", text: "#6B21A8", dot: "#A855F7" },
  "Social Science": { bg: "#F3E8FF", text: "#6B21A8", dot: "#A855F7" },
  EVS: { bg: "#CCFBF1", text: "#115E59", dot: "#14B8A6" },
  Physics: { bg: "#E0F2FE", text: "#075985", dot: "#0EA5E9" },
  Chemistry: { bg: "#EDE9FE", text: "#5B21B6", dot: "#8B5CF6" },
  Biology: { bg: "#DCFCE7", text: "#166534", dot: "#22C55E" },
  "Computer Science": { bg: "#F1F5F9", text: "#334155", dot: "#64748B" },
  Default: { bg: "#F1F5F9", text: "#475569", dot: "#059669" },
};

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [dark, setDark] = useState(false); // Default to clean modern light/dark mode

  useEffect(() => {
    (async () => {
      const res = await storage.get(THEME_KEY);
      if (res && res.value !== null) {
        setDark(res.value === "dark");
      }
    })();
  }, []);

  const toggleTheme = async () => {
    const next = !dark;
    setDark(next);
    await storage.set(THEME_KEY, next ? "dark" : "light");
  };

  const themeColors = dark ? colors.dark : colors.light;

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme, colors: themeColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
