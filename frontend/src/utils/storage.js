const TOKEN_KEY = 'lv_token';
const THEME_KEY = 'lv_theme';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const themeStorage = {
  get: () => localStorage.getItem(THEME_KEY) || 'light',
  set: (theme) => localStorage.setItem(THEME_KEY, theme),
};
