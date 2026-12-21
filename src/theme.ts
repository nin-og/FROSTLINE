export const theme = {
  background: '#030d21',
  surface: '#0b2342',
  primary: '#4ffaff',
  secondary: '#ff5426',
  text: '#ffffff',
  textMuted: 'rgba(255, 255, 255, 0.7)',
};

export type Theme = typeof theme;

export function applyTheme(t: Theme): void {
  const s = document.documentElement.style;
  s.setProperty('--color-background', t.background);
  s.setProperty('--color-surface', t.surface);
  s.setProperty('--color-primary', t.primary);
  s.setProperty('--color-secondary', t.secondary);
  s.setProperty('--color-text', t.text);
  s.setProperty('--color-text-muted', t.textMuted);
}
