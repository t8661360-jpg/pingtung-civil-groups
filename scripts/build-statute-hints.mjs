// 產生 data/statute-hints.json：雲端語意索引用的「逐條法規白話說明」清單（法規名第N條＋一句重點）。
// 來源只用 data/knowledge.json.gz 裡已收錄的逐條法規白話導讀；已廢止或尚未施行的法規不收。
import fs from 'node:fs';
import zlib from 'node:zlib';
const d = JSON.parse(zlib.gunzipSync(fs.readFileSync('data/knowledge.json.gz')).toString());
const rows = Array.isArray(d) ? d : (Object.values(d).find(Array.isArray) || []);
const st = JSON.parse(zlib.gunzipSync(fs.readFileSync('data/statutes.json.gz')).toString()).laws || {};
const items = [], seen = new Set();
for (const r of rows) {
  if (r.cat !== '逐條法規白話導讀') continue;
  const m = String(r.title || '').replace(/^【[^】]*】/, '').match(/^(.+?)第\s*(\d+(?:-\d+)?)\s*條/);
  const code = String(r.source || '').match(/pcode=([A-Z0-9]+)/)?.[1];
  if (!m || !code) continue;
  const law = st[code];
  if (!law || law.abolished || /廢止/.test(String(law.status || ''))) continue;
  let t = String(r.text || '').replace(/^\[[^\]]*\]\s*/, '').replace(/^(?:\s*【[^】]*】)+/, '').replace(/【現行法規位置[^】]*】/g, '').split(/辦理提醒[:：]/)[0].replace(/\s+/g, ' ').trim();
  if (t.length < 8 || /本條已刪除|條文已刪除/.test(t)) continue;
  const k = m[1].trim() + '第' + m[2] + '條';
  if (seen.has(k)) continue; seen.add(k);
  if (t.length > 120) t = t.slice(0, 118) + '…';
  items.push({ k, c: code, t });
}
let old = null; try { old = JSON.parse(fs.readFileSync('data/statute-hints.json', 'utf8')); } catch (e) {}
const same = old && JSON.stringify(old.items) === JSON.stringify(items);
fs.writeFileSync('data/statute-hints.json', JSON.stringify({ updatedAt: same ? old.updatedAt : new Date().toISOString().slice(0, 16), items }));
console.log('法條', items.length);
