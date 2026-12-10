// Prints the WCAG contrast ratio of every text/background pair in src/theme/theme.ts.
// Run: node scripts/contrast.mjs   (evidence for D7 / D10)
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/theme/theme.ts', import.meta.url), 'utf8');
function palette(name) {
  const block = src.slice(src.indexOf(`export const ${name}`));
  const colors = block.slice(block.indexOf('colors: {'), block.indexOf('},', block.indexOf('colors: {')));
  return Object.fromEntries([...colors.matchAll(/(\w+): '(#[0-9A-Fa-f]{6})'/g)].map((m) => [m[1], m[2]]));
}
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ['text', 'surface'], ['text', 'background'], ['textSecondary', 'surface'], ['textSecondary', 'background'],
  ['onPrimary', 'primary'], ['primary', 'surface'], ['border', 'surface'], ['danger', 'surface'],
  ['onBanner', 'banner'], ['onToast', 'toast'], ['toastAction', 'toast'], ['text', 'placeholder'],
];
for (const theme of ['standardTheme', 'highContrastTheme']) {
  const p = palette(theme);
  console.log(`\n${theme}`);
  for (const [fg, bg] of pairs) {
    const r = ratio(p[fg], p[bg]);
    const need = fg === 'border' ? 3 : 4.5; // WCAG 2.2: 3:1 for UI parts, 4.5:1 for text (AA)
    console.log(`  ${(fg + ' on ' + bg).padEnd(28)} ${r.toFixed(1).padStart(5)}:1  ${r >= need ? 'pass' : 'FAIL'}${r >= 7 && fg !== 'border' ? ' (AAA)' : ''}`);
  }
}
