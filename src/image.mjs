// Generates a 1200x627 LinkedIn image from brand tokens. Usage:
//   node src/image.mjs <out.png> "<headline>" ["<kicker>"]
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, headline, kicker = ''] = process.argv.slice(2);
if (!out || !headline) {
  console.error('usage: node src/image.mjs <out.png> "<headline>" ["<kicker>"]');
  process.exit(1);
}

const tokens = JSON.parse(readFileSync(path.join(root, 'brand/tokens.json'), 'utf8'));
const c = {};
for (const t of tokens.color.tokens) c[t.name] = typeof t.value === 'string' ? t.value : t.value.claro;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wrap = (text, max) => {
  const lines = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if ((line + ' ' + w).trim().length > max) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
};

const W = 1200, H = 627;
const lines = wrap(headline, 20).slice(0, 4);
const size = lines.length > 3 ? 64 : 76;
const logo = readFileSync(path.join(root, 'brand/logos/showkeeper-firma.svg'));
const logoUri = 'data:image/svg+xml;base64,' + logo.toString('base64');

// Festón: scalloped curtain edge across the top, in telon.
let scallop = `M0 0H${W}V26`;
for (let x = W; x > 0; x -= 60) scallop += `q-30 36 -60 0`;
scallop += 'Z';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${c.sala}"/>
<path d="${scallop}" fill="${c.telon}"/>
<circle cx="1090" cy="470" r="110" fill="${c.foco}" opacity="0.9"/>
${kicker ? `<text x="80" y="140" font-family="JetBrains Mono" font-weight="600" font-size="22" letter-spacing="2" fill="${c['tinta-suave']}">${esc(kicker.toUpperCase())}</text>` : ''}
${lines.map((l, i) => `<text x="80" y="${215 + i * (size * 1.1)}" font-family="Fraunces" font-weight="600" font-size="${size}" fill="${c.tinta}">${esc(l)}</text>`).join('\n')}
<image href="${logoUri}" x="80" y="${H - 110}" width="308" height="56"/>
</svg>`;

const png = new Resvg(svg, {
  font: {
    fontFiles: ['Fraunces.ttf', 'HankenGrotesk.ttf', 'JetBrainsMono.ttf'].map((f) => path.join(root, 'assets/fonts', f)),
    loadSystemFonts: false,
    defaultFontFamily: 'Hanken Grotesk',
  },
}).render().asPng();
writeFileSync(out, png);
console.log('wrote', out);
