// 無法回答 Issue → 內部 AI 草稿（只寫留言，不改網站內容；需人工審核）
// 環境變數：GITHUB_TOKEN、REPO（owner/repo）、DRAFT_URL（Worker /draft 網址）、DRAFT_KEY（與 Worker 相同）
// 用法：node scripts/ai-draft.cjs [--max 5] [--dry]
const fs = require("fs");
const zlib = require("zlib");

const args = process.argv.slice(2);
const MAX = Number(args[args.indexOf("--max") + 1]) || 5;
const DRY = args.includes("--dry");
const { GITHUB_TOKEN, REPO, DRAFT_URL, DRAFT_KEY } = process.env;
if (!DRY && (!GITHUB_TOKEN || !REPO || !DRAFT_URL || !DRAFT_KEY)) {
  console.error("缺少環境變數：GITHUB_TOKEN / REPO / DRAFT_URL / DRAFT_KEY");
  process.exit(2);
}

const STOP = /[\s，。、？?！!：:；;「」『』（）()\[\]【】\-—…·．.]/g;
function bigrams(s) {
  const t = String(s).replace(STOP, "");
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return [...out];
}

// 核心法規整批提供（人民團體法、選罷辦法、會務輔導辦法、社會團體財務處理辦法）
// 切成每段 1500 字以內，最多 12 段（Worker 上限）；讓模型自行找條文，不靠關鍵字檢索
const CORE = /^(人民團體法|人民團體選舉罷免辦法|人民團體會務輔導辦法|社會團體財務處理辦法)$/;
function coreChunks() {
  const d = JSON.parse(zlib.gunzipSync(fs.readFileSync("data/statutes.json.gz")).toString());
  const chunks = [];
  for (const law of Object.values(d.laws || {})) {
    if (!CORE.test(law.name)) continue;
    let buf = "", from = null, last = null;
    const flush = () => { if (buf) chunks.push({ title: `${law.name}第${from}至${last}條`, text: buf }); buf = ""; from = null; };
    for (const [no, text] of Object.entries(law.articles || {})) {
      const line = `第${no}條 ${String(text)}\n`;
      if (buf.length + line.length > 1450) flush();
      if (from === null) from = no;
      buf += line; last = no;
    }
    flush();
  }
  return chunks;
}

// 只核對本次實際傳送的完整法規名稱與條號，避免同號跨法及無引文草稿誤通過。
function scopeReason(q) {
  if (/公會|商業會|商業團體|工業會|工業團體|工會|合作社|社員|農會|漁會|基金會|政黨|政治團體|宗教團體|國際性團體|選舉.*村長|參選|選村長|選鄉長|公職|捐募|勸募|報稅|免稅|國稅|扣繳|補助|勞保|健保|勞退|勞資|勞動|志工|志願服務|社區大學|長青學苑|巡守隊|代收費用|聘僱|工作人員|總幹事|法人登記|法院|不動產登記/.test(q)) return "涉及其他專法、地方規定或跨領域，核心四法不足以安全產生草稿";
  if (!/協會|社團|社會團體|人民團體/.test(q)) return "團體類型尚未確認，避免將一般社會團體規則套用其他組織";
  return "";
}
function sourceMap(statutes) {
  const map = new Map();
  for (const chunk of statutes) {
    const title = String(chunk.title).match(/^(.+?)第\s*[\d-]+至[\d-]+條$/);
    if (!title) continue;
    const law = title[1];
    const rows = [...String(chunk.text).matchAll(/^第(\d+(?:[-之]\d+)?)條[ \t]+([\s\S]*?)(?=^第\d+(?:[-之]\d+)?條[ \t]+|$(?![\s\S]))/gm)];
    for (const row of rows) map.set(law+"第"+row[1].replace("之","-")+"條",row[2].trim());
  }
  return map;
}
function checkCitations(answer, statutes) {
  const provided=sourceMap(statutes);
  const laws=[...new Set([...provided.keys()].map(k=>k.slice(0,k.lastIndexOf("第"))))].sort((a,b)=>b.length-a.length);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const qualified=laws.length?new RegExp("("+laws.map(esc).join("|")+")[】》」」]*\\s*第\\s*(\\d+(?:[-之]\\d+)?)\\s*條","g"):null;
  const unknown=[],mismatched=[],cited=[];
  for(const line of String(answer).split("\n")) {
    const every=[...line.matchAll(/第\s*(?:\d+(?:[-之]\d+)?|[一二三四五六七八九十百零〇兩]+(?:之[一二三四五六七八九十百零〇兩]+)?)\s*條/g)];
    const refs=qualified?[...line.matchAll(qualified)]:[];
    const covered=new Set();
    for(const ref of refs){
      const key=ref[1]+"第"+ref[2].replace("之","-")+"條";
      const idx=ref.index+ref[0].lastIndexOf("第");
      covered.add(idx);cited.push(key);
      if(!provided.has(key)||!provided.get(key)){unknown.push(key);continue;}
      const claim=line.replace(qualified,"").replace(/[【】《》「」]/g,"").replace(/[（(].*?[）)]/g,"").trim();
      const cg=bigrams(claim);
      const article=provided.get(key);
      if(!cg.length||cg.filter(b=>article.includes(b)).length/cg.length<0.35)mismatched.push(key);
    }
    for(const token of every)if(!covered.has(token.index))unknown.push("未明確標示法規名稱或非阿拉伯條號："+token[0]);
  }
  if(!cited.length)unknown.push("缺少可核對的完整法規名稱及條號");
  return {cited:[...new Set(cited)],unknown:[...new Set(unknown)],mismatched:[...new Set(mismatched)]};
}

async function gh(path, init = {}) {
  const r = await fetch("https://api.github.com" + path, {
    ...init,
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "ai-draft", "Content-Type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`GitHub ${r.status} ${path}`);
  return r.status === 204 ? null : r.json();
}

async function draft(question, statutes) {
  const r = await fetch(DRAFT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Draft-Key": DRAFT_KEY },
    body: JSON.stringify({ q: question, statutes }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(`draft ${r.status} ${j.error || ""}`);
  return j.answer || "";
}

(async () => {
  const issues = DRY ? [] : await gh(`/repos/${REPO}/issues?state=open&labels=${encodeURIComponent("無法回答")}&per_page=30`);
  const todo = issues.filter(i => !i.pull_request && !(i.labels || []).some(l => (l.name || l) === "AI草稿")).slice(0, MAX);
  console.log(`待處理 ${todo.length} 筆`);
  if (DRY) { console.log(coreChunks().map(c => c.title).join("\n")); return; }

  for (const issue of todo) {
    const question = issue.title.replace(/^\[無法回答\]\s*/, "").trim();
    const reason = scopeReason(question);
    if (reason) {
      await gh(`/repos/${REPO}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: "【AI 草稿｜暫緩，不採用】" + reason + "。請依該團體專法及具體情況人工覆核，原問題保持待處理。" }) });
      await gh(`/repos/${REPO}/issues/${issue.number}/labels`, { method: "POST", body: JSON.stringify({ labels: ["AI草稿"] }) });
      continue;
    }
    const statutes = coreChunks().slice(0, 12);
    if (!statutes.length) {
      await gh(`/repos/${REPO}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body: "【AI 草稿】檢索不到相關法條，無法產生草稿，請人工查證。" }) });
      continue;
    }
    let answer;
    try { answer = await draft(question, statutes); }
    catch (e) { console.error(`#${issue.number} ${e.message}`); continue; }
    const noBasis = !answer.trim() || /NO_BASIS/.test(answer);
    const refs = statutes.map(s => `- ${s.title}`).join("\n");
    const chk = checkCitations(answer, statutes);
    let body;
    if (noBasis) {
      body = "【AI 草稿】依提供的法條原文，AI 判定沒有依據，未產生答案。請人工查證。";
    } else if (chk.unknown.length || chk.mismatched.length) {
      const parts = [];
      if (chk.unknown.length) parts.push(`無法核對的法規引文：${chk.unknown.join("、")}`);
      if (chk.mismatched.length) parts.push(`條文內容與所引句子可能不對應：${chk.mismatched.join("、")}`);
      body = `【AI 草稿｜核對未通過，本草稿不採用】\n${parts.join("；")}。請人工查證。`;
    } else {
      body = `【AI 草稿｜僅供人工審核，未經核對不得上線】\n完整法規名稱與條號已核對為本次提供的資料，文字相似度僅作初篩；適用法、條文解釋及結論仍須人工核對。\n\n${answer.trim()}\n\n---\n參考的法條（檢索結果，請核對）：\n${refs}`;
    }
    await gh(`/repos/${REPO}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body }) });
    await gh(`/repos/${REPO}/issues/${issue.number}/labels`, { method: "POST", body: JSON.stringify({ labels: ["AI草稿"] }) });
    console.log(`#${issue.number} 已留言${noBasis ? "（NO_BASIS）" : ""}`);
  }
})().catch(e => { console.error(e); process.exit(1); });
