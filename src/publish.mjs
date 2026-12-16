// Publishes posts from content/approved to the LinkedIn company page.
// Dry-run by default. Pass --send to really post. Only files in content/approved are ever posted.
//   node src/publish.mjs          dry-run
//   node src/publish.mjs --send   publish and move files to content/published
import { readdirSync, readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnv, parseDraft, root } from './lib.mjs';
loadEnv();

const send = process.argv.includes('--send');
const dir = (d) => path.join(root, 'content', d);
const files = readdirSync(dir('approved')).filter((f) => f.endsWith('.md'));
if (!files.length) { console.log('Nothing approved to publish.'); process.exit(0); }

const API = 'https://api.linkedin.com/rest';
const headers = () => ({
  Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
  'Linkedin-Version': process.env.LINKEDIN_VERSION || '202511',
  'X-Restli-Protocol-Version': '2.0.0',
  'content-type': 'application/json',
});
// LinkedIn "little text" treats these as markup; escape them so the post renders as written.
const escapeText = (t) => t.replace(/[\\|{}@\[\]()<>#*_~]/g, (c) => (c === '#' ? c : '\\' + c));

async function uploadImage(owner, file) {
  const init = await fetch(`${API}/images?action=initializeUpload`, {
    method: 'POST', headers: headers(), body: JSON.stringify({ initializeUploadRequest: { owner } }),
  });
  if (!init.ok) throw new Error(`initializeUpload ${init.status}: ${await init.text()}`);
  const { value } = await init.json();
  const put = await fetch(value.uploadUrl, { method: 'PUT', headers: { Authorization: headers().Authorization }, body: readFileSync(file) });
  if (!put.ok) throw new Error(`image upload ${put.status}`);
  return value.image;
}

for (const f of files) {
  const d = parseDraft(readFileSync(path.join(dir('approved'), f), 'utf8'));
  const text = Object.values(d.sections)[0];
  const png = path.join(dir('approved'), f.replace(/\.md$/, '.png'));
  const hasImage = existsSync(png);
  if (!send) {
    console.log(`[dry-run] would post ${f} (${hasImage ? 'with image' : 'text only'}):\n${text}\n`);
    continue;
  }
  for (const k of ['LINKEDIN_ACCESS_TOKEN', 'LINKEDIN_ORG_ID']) if (!process.env[k]) { console.error(`${k} missing in .env`); process.exit(1); }
  const author = `urn:li:organization:${process.env.LINKEDIN_ORG_ID}`;
  const body = {
    author,
    commentary: escapeText(text),
    visibility: 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };
  if (hasImage) body.content = { media: { id: await uploadImage(author, png), altText: d.meta.image_headline || 'Showkeeper' } };
  const res = await fetch(`${API}/posts`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
  if (!res.ok) { console.error(`Post failed for ${f}: ${res.status} ${await res.text()}`); process.exit(1); }
  const urn = res.headers.get('x-restli-id');
  mkdirSync(dir('published'), { recursive: true });
  for (const ext of ['md', 'png']) {
    const from = path.join(dir('approved'), f.replace(/\.md$/, `.${ext}`));
    if (existsSync(from)) renameSync(from, path.join(dir('published'), f.replace(/\.md$/, `.${ext}`)));
  }
  appendFileSync(path.join(dir('published'), 'log.jsonl'), JSON.stringify({ file: f, urn, at: new Date().toISOString() }) + '\n');
  console.log(`Published ${f} -> ${urn}`);
}
