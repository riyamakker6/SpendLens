import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const THEME_KEY = 'Spendlens_theme';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem(THEME_KEY) || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  
  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme || 'light');
  }, []);

  const toggleDarkLight = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const isDark = theme === 'dark' || ['cyberpunk', 'space', 'gaming'].includes(theme);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleDarkLight, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
