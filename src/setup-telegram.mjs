// Finds your chat id after you send any message to the bot, and saves it in .env.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnv, tg, root } from './lib.mjs';
loadEnv();
const updates = await tg('getUpdates');
const msg = updates.map((u) => u.message).filter(Boolean).pop();
if (!msg) { console.error('No messages yet. Send any message to the bot, then run this again.'); process.exit(1); }
const f = path.join(root, '.env');
let env = readFileSync(f, 'utf8');
env = /^TELEGRAM_CHAT_ID=.*$/m.test(env) ? env.replace(/^TELEGRAM_CHAT_ID=.*$/m, `TELEGRAM_CHAT_ID=${msg.chat.id}`) : env + `\nTELEGRAM_CHAT_ID=${msg.chat.id}\n`;
writeFileSync(f, env);
await tg('sendMessage', { chat_id: msg.chat.id, text: 'Listo, este chat queda vinculado para revisar los posts de Showkeeper.' });
console.log('Saved TELEGRAM_CHAT_ID to .env');
