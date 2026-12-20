import { createContext, useCallback, useEffect, useState } from 'react';
import { themeStorage } from '../utils/storage';

export const ThemeContext = createContext(null);

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

/** Applies light / dark / system theme by toggling the `dark` class on <html>. */
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(themeStorage.get);

  useEffect(() => {
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && prefersDark());
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    if (theme !== 'system') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  const setTheme = useCallback((next) => {
    themeStorage.set(next);
    setThemeState(next);
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}
