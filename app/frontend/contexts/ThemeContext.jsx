import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext();

function getSystemTheme() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredTheme() {
  if (typeof window === "undefined") return "system";
  try {
    const stored = localStorage.getItem("theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function applyThemeToDocument(theme, systemTheme, suppressTransitions = false) {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  const resolved = theme === "system" ? systemTheme : theme;

  if (suppressTransitions) {
    root.classList.add("theme-transition-suppress");
  }

  root.classList.toggle("dark", resolved === "dark");

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = theme === "system" ? "light dark" : theme;
  }

  if (suppressTransitions) {
    // Force a style flush, then restore transitions on the next animation frame
    void root.offsetHeight;
    requestAnimationFrame(() => {
      root.classList.remove("theme-transition-suppress");
    });
  }
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    applyThemeToDocument(theme, systemTheme, false);
  }, [theme, systemTheme]);

  // Listen to OS color-scheme changes without clearing an explicit user override
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  // Sync theme changes across browser tabs
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleStorage = (event) => {
      if (event.key === "theme") {
        setThemeState(
          event.newValue === "light" || event.newValue === "dark"
            ? event.newValue
            : "system",
        );
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setTheme = useCallback(
    (nextTheme) => {
      const normalized =
        nextTheme === "light" || nextTheme === "dark" ? nextTheme : "system";
      applyThemeToDocument(normalized, systemTheme, true);
      setThemeState(normalized);
      try {
        if (normalized === "system") {
          localStorage.removeItem("theme");
        } else {
          localStorage.setItem("theme", normalized);
        }
      } catch {
        // Ignore storage errors (e.g., restricted privacy mode)
      }
    },
    [systemTheme],
  );

  // Two-state toggle: flip to opposite of currently rendered scheme;
  // if that matches the OS default, clear the override so it follows system again.
  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemTheme();
    const currentResolved = theme === "system" ? currentSystem : theme;
    const target = currentResolved === "dark" ? "light" : "dark";
    const nextTheme = target === currentSystem ? "system" : target;
    setTheme(nextTheme);
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{ theme, resolvedTheme, setTheme, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
