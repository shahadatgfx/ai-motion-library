"use client";
import { useEffect } from "react";
import { useTheme } from "@/lib/storage";
export function ThemeSync() {
  const theme = useTheme();
  useEffect(() => {
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(theme);
  }, [theme]);
  return null;
}
