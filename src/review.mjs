// Sends drafts to Telegram and waits for Aprobar ES / Aprobar EN / Rechazar.
// Reply to a draft's text message with new text to edit that language.
//   node src/review.mjs            send drafts and wait for decisions
//   node src/review.mjs --dry-run  print what would be sent, change nothing
import { readdirSync, readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { loadEnv, tg, parseDraft, serializeDraft, root } from './lib.mjs';
loadEnv();

const dry = process.argv.includes('--dry-run');
const dir = (d) => path.join(root, 'content', d);
const drafts = readdirSync(dir('drafts')).filter((f) => f.endsWith('.md'));
if (!drafts.length) { console.log('No drafts in content/drafts.'); process.exit(0); }

function renderImage(name, meta) {
  const out = path.join(dir('drafts'), name.replace(/\.md$/, '.png'));
  execFileSync('node', [path.join(root, 'src/image.mjs'), out, meta.image_headline, meta.image_kicker || ''], { stdio: 'inherit' });
  return out;
}

if (dry) {
  for (const f of drafts) {
    const d = parseDraft(readFileSync(path.join(dir('drafts'), f), 'utf8'));
    console.log(`\n[dry-run] ${f}`);
    if (d.meta.image_headline) console.log('  image:', d.meta.image_headline);
    for (const [l, t] of Object.entries(d.sections)) console.log(`  --- ${l}\n${t}`);
  }
  process.exit(0);
}

const chat = process.env.TELEGRAM_CHAT_ID;
if (!chat) { console.error('TELEGRAM_CHAT_ID missing. Run: node src/setup-telegram.mjs'); process.exit(1); }

const pending = new Map(); // message_id of text message -> { file, lang }
const open = new Set();
const decided = new Map(); // file -> Set of languages already approved or rejected
const langsOf = new Map(); // file -> number of languages in the draft

for (const f of drafts) {
  const d = parseDraft(readFileSync(path.join(dir('drafts'), f), 'utf8'));
  if (d.meta.image_headline) {
    const png = renderImage(f, d.meta);
    const form = new FormData();
    form.append('chat_id', chat);
    form.append('photo', new Blob([readFileSync(png)]), 'post.png');
    form.append('caption', `Imagen del borrador ${f}`);
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendPhoto`, { method: 'POST', body: form });
    if (!(await r.json()).ok) throw new Error('sendPhoto failed');
  }
  for (const [lang, text] of Object.entries(d.sections)) {
    const m = await tg('sendMessage', {
      chat_id: chat,
      text: `[${lang.toUpperCase()}] ${f}\n\n${text}\n\nResponde a este mensaje con el texto nuevo para editarlo.`,
      reply_markup: { inline_keyboard: [[
        { text: `Aprobar ${lang.toUpperCase()}`, callback_data: `ok|${f}|${lang}` },
        { text: 'Rechazar', callback_data: `no|${f}|${lang}` },
      ]] },
    });
    pending.set(m.message_id, { file: f, lang });
  }
  open.add(f);
  langsOf.set(f, Object.keys(d.sections).length);
}
console.log(`Sent ${drafts.length} draft(s). Waiting for your decisions in Telegram (Ctrl+C to stop).`);

// Telegram rejects answers to old taps; that must not stop the review.
const answer = (cb, text) => tg('answerCallbackQuery', { callback_query_id: cb.id, text }).catch(() => {});

let offset = 0;
while (open.size) {
  const updates = await tg('getUpdates', { offset, timeout: 30, allowed_updates: ['message', 'callback_query'] });
  for (const u of updates) {
    offset = u.update_id + 1;
    const cb = u.callback_query;
    if (cb && String(cb.message.chat.id) === chat && !pending.has(cb.message.message_id)) {
      await answer(cb, 'Mensaje antiguo, usa el último envío');
      continue;
    }
    if (cb && String(cb.message.chat.id) === chat) {
      const [action, f, lang] = cb.data.split('|');
      const p = path.join(dir('drafts'), f);
      if (!existsSync(p)) { await answer(cb, 'Ya resuelto'); continue; }
      if (action === 'ok') {
        const d = parseDraft(readFileSync(p, 'utf8'));
        mkdirSync(dir('approved'), { recursive: true });
        const base = f.replace(/\.md$/, '');
        const out = serializeDraft({ meta: { ...d.meta, status: 'approved', lang }, sections: { [lang]: d.sections[lang] } });
        writeFileSync(path.join(dir('approved'), `${base}.${lang}.md`), out);
        const png = p.replace(/\.md$/, '.png');
        if (existsSync(png)) writeFileSync(path.join(dir('approved'), `${base}.${lang}.png`), readFileSync(png));
        await answer(cb, `Aprobado (${lang.toUpperCase()})`);
        await tg('sendMessage', { chat_id: chat, text: `Aprobado ${lang.toUpperCase()}: ${f}. Queda en content/approved.` });
      } else {
        await answer(cb, 'Rechazado');
      }
      // A draft is resolved once every language has been approved or rejected.
      const set = decided.get(f) ?? new Set();
      set.add(lang);
      decided.set(f, set);
      if (set.size >= langsOf.get(f)) {
        renameSync(p, path.join(dir('drafts'), `${f}.done`));
        open.delete(f);
      }
    }
    const msg = u.message;
    if (msg?.reply_to_message && String(msg.chat.id) === chat) {
      const target = pending.get(msg.reply_to_message.message_id);
      if (!target) continue;
      const p = path.join(dir('drafts'), target.file);
      if (!existsSync(p)) continue;
      const d = parseDraft(readFileSync(p, 'utf8'));
      d.sections[target.lang] = msg.text.trim();
      writeFileSync(p, serializeDraft(d));
      await tg('sendMessage', { chat_id: chat, text: `Texto ${target.lang.toUpperCase()} actualizado. Pulsa Aprobar en el mensaje original.`, reply_to_message_id: msg.message_id });
    }
  }
}
console.log('All drafts resolved.');
