import {lightColors, darkColors} from './colors';

export function resolveTheme(theme, scheme, palettes) {
  const isDark = theme === 'Dark' || (theme !== 'Light' && scheme === 'dark');
  const base = isDark ? darkColors : lightColors;
  const dynamic = theme === 'Dynamic' ? palettes?.[isDark ? 'dark' : 'light'] : null;
  if (!dynamic) return {isDark, colors: base};

  const colors = {...base};
  for (const key of Object.keys(base)) {
    if (typeof dynamic[key] === 'string' && /^#[0-9a-f]{6}$/i.test(dynamic[key])) {
      colors[key] = dynamic[key];
    }
  }
  return {isDark, colors};
}
