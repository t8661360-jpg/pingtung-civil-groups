// 離線實測：用 AI「改寫民眾問句」後，櫃檯（既有已核對答案）答對率是否提高。
// 不接正式網站、不送民眾真實提問；題目只用 scripts/site-smoke.mjs 內固定、已核實的測試問句。
// 2026-12-15 起：Claude 優先，Gemini 只當備援（順序與呼叫上限在 scripts/ai-provider.cjs）。
// 需要 GitHub Actions secret：ANTHROPIC_API_KEY（由使用者自行設定）；GEMINI_API_KEY 只在備援時用到。
import { chromium } from 'playwright';
import fs from 'node:fs';
import aiProvider from './ai-provider.cjs';

const BASE = (process.env.BASE_URL || 'http://localhost:8765/').replace(/\/?$/, '/');
const N = Number(process.env.N || 40);
const GAP = Number(process.env.GAP_MS || 6500); // Gemini 備援時，控制每分鐘請求數

// 1. 讀取固定測試題
const src = fs.readFileSync('scripts/site-smoke.mjs', 'utf8');
const block = src.slice(src.indexOf('const CHECKS = ['), src.indexOf('\n];', src.indexOf('const CHECKS = [')) + 3);
const CHECKS = Function(block.replace('const CHECKS =', 'return'))();
// 固定亂數抽樣，讓每次結果可比較
let seed = Number(process.env.SEED || new Date().toISOString().slice(0, 10).replace(/-/g, '')); // 每天換一批題目
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pool = CHECKS.filter(([q, w]) => q.length >= 5 && w.length >= 2);
const sample = [];
while (sample.length < Math.min(N, pool.length)) { const i = Math.floor(rnd() * pool.length); sample.push(pool.splice(i, 1)[0]); }

// 2. 呼叫 AI：Claude 優先；MODEL 是舊參數（Gemini 模型），只在備援時當作要先試的模型
const aiEnv = { ...process.env };
if (!aiEnv.GEMINI_MODEL && aiEnv.MODEL) aiEnv.GEMINI_MODEL = aiEnv.MODEL;
const ai = aiProvider.createAI({ env: aiEnv, geminiGapMs: GAP });
const used = new Set();
let stop = '';
async function gen(system, user, temperature) {
  if (stop) return null;
  try {
    const r = await ai.ask({ system, user, temperature, maxTokens: 2048, geminiMaxTokens: 2048 });
    const line = r.text.split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
    if (line) { used.add(r.model); return line; }
    console.log('  （空白回覆）');
  } catch (e) { console.log('  （' + e.message + '）'); if (e.fatal) stop = e.message; }
  return null;
}
const PARA = '你在幫忙測試一個政府服務櫃檯。請把使用者給的問題，改用一般民眾很口語、跟原句用詞明顯不同的說法再問一次，意思必須完全相同。原句提到的對象（例如協會、合作社、社區發展協會、理事長）要保留同一種對象，但可以換成口語說法。只輸出一句問題，不要回答，不要加任何說明。';
const REWRITE = '你是屏東縣政府社會處人民團體數位櫃檯的前置助手，只負責「把民眾的問題改寫成清楚、標準的一句問題」，交給後端已核對過的答案庫查詢。業務範圍：一般協會（社會團體）、職業團體、社區發展協會、合作社的籌組、立案、會議、改選、任期、會員、財務、解散等。規則：1. 保留原意，不新增事實、不回答問題。2. 口語詞改成常用正式說法，例如「會長」→「理事長」、「社團」→「協會」。3. 沒寫主體但用詞明顯屬於合作社（股息、社股、社員、結餘分配）時補上「合作社」；屬於社區發展協會時補上「社區發展協會」；其他情況不要自行猜主體。4. 問「可不可以」就保留「可以…嗎」的問法。只輸出改寫後的一句問題。';

// 3. 在本機網站上詢問
async function makeAsker(browser) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto(BASE + '?eval=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(4000);
  return async q => {
    await page.fill('#q', q); await page.click('#askform button[type=submit]');
    await page.waitForTimeout(1800);
    const text = await page.innerText('#board');
    const title = (await page.$eval('#board .atitle', e => e.innerText).catch(() => '')) || '';
    return { text, title };
  };
}

console.log('AI 順序：', ai.order.join(' → '), '｜題數：', sample.length);
const browser = await chromium.launch();
const ask = await makeAsker(browser);
// 期望值可能是多個關鍵字（陣列），要全部出現才算答對（和 site-smoke 的判斷一致）
const hit = (text, want) => (Array.isArray(want) ? want : [want]).every(w => text.includes(w));
const rows = [];
const T0 = Date.now(), BUDGET = Number(process.env.TIME_MIN || 45) * 60000;
let skips = 0;
for (const [q, want] of sample) {
  if (Date.now() - T0 > BUDGET) { console.log('已達時間上限，先停在這裡'); break; }
  if (stop) { console.log('已停止：' + stop); break; }
  if (skips >= 3) { console.log('連續 3 題拿不到 AI 回覆，可能額度已用完，先停在這裡'); break; }
  const para = await gen(PARA, q, 0.9);
  const rq = await gen(REWRITE, q, 0);
  const rp = para ? await gen(REWRITE, para, 0) : null;
  if (!para || !rq || !rp) { skips++; console.log('略過（AI 沒有回覆）：', q); continue; }
  skips = 0;
  const a1 = await ask(q), a2 = await ask(para), a3 = await ask(rq), a4 = await ask(rp);
  const row = { q, want, para, rq, rp, orig: hit(a1.text, want), paraRaw: hit(a2.text, want), origRew: hit(a3.text, want), paraRew: hit(a4.text, want), tParaRaw: a2.title, tParaRew: a4.title };
  rows.push(row);
  console.log(`${row.orig ? '○' : '×'}${row.origRew ? '○' : '×'}｜${row.paraRaw ? '○' : '×'}${row.paraRew ? '○' : '×'}｜${q} → 口語「${para}」→ 改寫「${rp}」`);
}
await browser.close();
const model = [...used].join(', ') || '沒有取得回覆';
const pct = k => `${rows.filter(r => r[k]).length}/${rows.length}`;
const summary = [
  `# AI 改寫問句實測（Claude 優先；${model}）`,
  '',
  `- ${ai.summary()}`,
  '',
  '| 情境 | 答對 |', '|---|---|',
  `| 原題直接問 | ${pct('orig')} |`,
  `| 原題經 AI 改寫後問 | ${pct('origRew')} |`,
  `| 換成口語說法直接問 | ${pct('paraRaw')} |`,
  `| 口語說法經 AI 改寫後問 | ${pct('paraRew')} |`,
  '',
  '## 口語題：改寫前後有差異的題目', '',
  '| 原題 | 口語說法 | AI 改寫 | 改寫前 | 改寫後 |', '|---|---|---|---|---|',
  ...rows.filter(r => r.paraRaw !== r.paraRew || !r.paraRew).map(r => `| ${r.q} | ${r.para} | ${r.rp} | ${r.paraRaw ? '○' : '×'} ${r.tParaRaw} | ${r.paraRew ? '○' : '×'} ${r.tParaRew} |`),
  '',
  '## 原題被改寫弄壞的題目', '',
  ...rows.filter(r => r.orig && !r.origRew).map(r => `- ${r.q} → ${r.rq}`)
].join('\n');
fs.writeFileSync('llm-eval-result.md', summary);
fs.writeFileSync('llm-eval-result.json', JSON.stringify({ model, rows }, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
console.log(summary);
if (stop) process.exitCode = 1;
