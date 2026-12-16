import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadEnv() {
  const f = path.join(root, '.env');
  if (!existsSync(f)) return;
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env) && m[2] !== '') process.env[m[1]] = m[2];
  }
}

export async function tg(method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await res.json();
  if (!j.ok) throw new Error(`Telegram ${method}: ${j.description}`);
  return j.result;
}

// Draft format: frontmatter (id-less) + "## es" and "## en" sections.
//   ---
//   status: draft
//   image_headline: Tu app, en escena
//   image_kicker: Showkeeper
//   ---
//   ## es
//   ...text...
//   ## en
//   ...text...
export function parseDraft(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('draft is missing frontmatter');
  const meta = {};
  for (const l of m[1].split('\n')) {
    const k = l.match(/^([a-z_]+):\s*(.*)$/);
    if (k) meta[k[1]] = k[2].trim();
  }
  const sections = {};
  const parts = m[2].split(/^##\s+(es|en)\s*$/m);
  for (let i = 1; i < parts.length; i += 2) sections[parts[i]] = parts[i + 1].trim();
  return { meta, sections };
}

export function serializeDraft({ meta, sections }) {
  const fm = Object.entries(meta).map(([k, v]) => `${k}: ${v}`).join('\n');
  const body = Object.entries(sections).map(([k, v]) => `## ${k}\n${v}`).join('\n\n');
  return `---\n${fm}\n---\n${body}\n`;
}
