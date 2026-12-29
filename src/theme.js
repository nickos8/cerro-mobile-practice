import { usePrefs } from './store/prefs';

// Icons can't use class names for their colour, so they take it from here. Keep in step with global.css.
const light = {
  ink: '#333333', muted: '#626874', line: '#e4e8ef', page: '#f7f9fb', brand800: '#0f5f4f', brand700: '#047862',
  danger800: '#991b1b', warn800: '#92400e',
};
const dark = {
  ink: '#f0f2f4', muted: '#a0a8b2', line: '#373d44', page: '#14171a', brand800: '#a5f3e0', brand700: '#5fe3c8',
  danger800: '#fca5a5', warn800: '#fcd34d',
};

export const BRAND = '#31d7b4';
export const ON_BRAND = '#1f2423';

export const useColors = () => (usePrefs((s) => s.dark) ? dark : light);
