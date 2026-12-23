// 網頁內建語意索引（data/semantic-index.json）裡的題目，和題庫（data/keyword-questions.json）是不是同一份。
// 一樣：結束碼 0；不一樣：結束碼 1（semantic-refresh.yml 就會重算）。
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = f => [...new Set((JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')).questions || []).map(s => String(s).trim()).filter(Boolean))];
let bank = [], index = [];
try { bank = read('data/keyword-questions.json'); index = read('data/semantic-index.json'); } catch (e) { console.log('讀不到檔案：' + e.message); process.exit(1); }
const same = bank.length === index.length && bank.every((q, i) => q === index[i]), size = fs.statSync(path.join(ROOT, 'data/semantic-index.bin')).size;
const ok = same && size === index.length * (4 + 512);
console.log(ok ? '索引和題庫一致：' + index.length + ' 題' : '索引要重算：題庫 ' + bank.length + ' 題，索引 ' + index.length + ' 題');
process.exit(ok ? 0 : 1);
