"use client";

import { useEffect, useState } from "react";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlined from "@mui/icons-material/WbSunnyOutlined";

type Theme = "dark" | "light";

function readStoredTheme(): Theme {
  const storedTheme = window.localStorage.getItem("himstar-theme");
  return storedTheme === "light" ? "light" : "dark";
}

export function ThemeToggle({ className = "icon-button" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    return readStoredTheme();
  });
  const isLight = theme === "light";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("himstar-theme", theme);
  }, [theme]);

  return (
    <button
      className={className}
      type="button"
      suppressHydrationWarning
      aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
      aria-pressed={isLight}
      onClick={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
    >
      {isLight ? <DarkModeOutlined /> : <WbSunnyOutlined />}
    </button>
  );
}
