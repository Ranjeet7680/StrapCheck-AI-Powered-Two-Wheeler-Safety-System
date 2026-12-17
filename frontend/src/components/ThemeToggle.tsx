import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../themes/ThemeContext";
import type { ThemeMode } from "../types";

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const options: Array<{ mode: ThemeMode; label: string; icon: React.ReactNode }> = [
    { mode: "light", label: "Light theme", icon: <Sun className="h-4 w-4" /> },
    { mode: "dark", label: "Dark theme", icon: <Moon className="h-4 w-4" /> },
    { mode: "system", label: "System theme", icon: <Monitor className="h-4 w-4" /> },
  ];

  return (
    <div
      className="inline-flex items-center rounded-xl border border-slate-200 bg-white/80 p-1 dark:border-slate-700 dark:bg-[#111827]"
      role="group"
      aria-label="Theme switcher"
    >
      {options.map((opt) => (
        <button
          key={opt.mode}
          type="button"
          onClick={() => setTheme(opt.mode)}
          aria-label={opt.label}
          title={opt.label}
          className={`rounded-lg p-1.5 transition-colors ${
            theme === opt.mode
              ? "bg-[#22C55E] text-[#080D17]"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          {opt.icon}
        </button>
      ))}
    </div>
  );
};
