// 屏東數位櫃檯：雲端語意理解（Cloudflare Workers AI，不使用 Claude 或其他外部 AI）第 2 版
// 只負責「聽懂問題、找出題庫裡最接近的題目和相關法條」，不產生答案；答案一律是網站已核對的內容。
//
// 公開路由
//   GET  /status                 ：兩份索引（題庫、法條）目前的版本與重建進度
//   GET|POST /search?q=問句      ：題庫最接近的 10 題（s：向量相似度；r：精排分數），
//                                  最相關的 3 條法條（statutes），以及民眾點選學到的對應（learned）
//   POST /click {q,pick}         ：民眾在選單點了哪一題（只收題庫裡有的題目；含個資的問句不收）
//   GET  /learned                ：被 2 個以上不同民眾點過的「問法 → 題目」，給每日巡檢補成新說法
//   GET  /build?kind=q|s         ：手動推進一段索引重建（平常由排程每 5 分鐘自動推進，不必呼叫）
//   POST /check {q,t,s}          ：答案顯示前的把關（第 3 版，2026-12-13）。q＝民眾問題，t、s＝網頁準備顯示的答案標題和摘要。
//                                  請 Workers AI 的對話模型判斷「這個答案有沒有回答到民眾問的那件事」；沒有的話，
//                                  從題庫最接近的幾題挑出和民眾問題是同一件事的一題。只回判定和題庫原題，不產生任何答案文字。
//                                  回傳 {ok, verdict:"ok"|"swap"|"none", pick, top}；額度用完、逾時或模型出錯回 ok:false，網頁照原本答案顯示。
// 綁定（Settings → Bindings）：AI＝Workers AI，SEM＝KV Namespace
// 排程（Settings → Triggers → Cron）：*/5 * * * *
// 用量：bge-m3 與 bge-reranker-base 都很便宜；每天免費 10,000 Neurons 足夠數萬次查詢。
//       /check 用對話模型，一次約 20 Neurons（Llama 3.3 70B），每天上限預設 1,200 次（變數 CHECK_CAP 可改，線上設 420），超過就回 ok:false。
// 選用變數（Settings → Variables）：CHECK_MODEL（預設 @cf/meta/llama-3.3-70b-instruct-fp8-fast；原本的 qwen3-30b-a3b-fp8 已於 2026-11-20 下架）、CHECK_CAP（每天把關次數上限，預設 1200）

const EMB = "@cf/baai/bge-m3", RR = "@cf/baai/bge-reranker-base";
const SITE = "https://t8661360-jpg.github.io/pingtung-civil-groups/";
const ORIGIN = "https://t8661360-jpg.github.io";
const PART = 500, BATCH = 50, DIM = 1024;
const KINDS = {
  q: { url: SITE + "data/keyword-questions.json", list: j => j.questions || [], ver: (j, n) => String(j.updatedAt || "") + ":" + n },
  s: { url: SITE + "data/statute-hints.json", list: j => (j.items || []).map(x => x.k + "｜" + x.t), ver: (j, n) => String(j.updatedAt || "") + ":" + n },
};
const IDX = { q: null, s: null }, IDX_AT = { q: 0, s: 0 };
const hits = new Map();

function cors() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json; charset=utf-8" };
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: cors() });
const PII = /09\d{2}[-\s]?\d{3}[-\s]?\d{3}|0\d{1,2}[-\s]?\d{6,8}|[A-Z][12]\d{8}|\d{10,}|@[\w.-]+\.\w+/i;
const clean = s => String(s || "").replace(/\s+/g, " ").trim().slice(0, 150);
const normQ = s => clean(s).normalize("NFKC").replace(/[\s，,。？?！!、；;：:「」『』（）()]/g, "");
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join(""); }

async function loadBank(kind) {
  const K = KINDS[kind];
  const r = await fetch(K.url + "?t=" + Math.floor(Date.now() / 300000), { cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error(kind + " bank " + r.status);
  const j = await r.json();
  const qs = [...new Set(K.list(j).map(s => String(s).trim()).filter(Boolean))];
  return { ver: K.ver(j, qs.length), qs };
}
async function embed(env, texts) {
  const out = await env.AI.run(EMB, { text: texts });
  const data = out && (out.data || (out.result && out.result.data));
  if (!Array.isArray(data) || data.length !== texts.length) throw new Error("embed shape");
  return data;
}
function norm(v) { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; return v.map(x => x / s); }

// ===== 索引重建：新版本在背景分段建好後才換上，建的期間繼續用舊版 =====
async function buildStep(env, kind, maxParts) {
  const bank = await loadBank(kind);
  const act = await env.SEM.get(kind + ":meta", "json");
  if (act && act.ver === bank.ver) return { kind, ok: true, current: true, ver: bank.ver };
  const parts = Math.ceil(bank.qs.length / PART);
  let nx = await env.SEM.get(kind + ":next", "json");
  if (!nx || nx.ver !== bank.ver) { nx = { ver: bank.ver, parts, done: [], n: bank.qs.length }; await env.SEM.put(kind + ":q:" + bank.ver, JSON.stringify(bank.qs)); }
  let built = 0;
  for (let p = 0; p < parts && built < maxParts; p++) {
    if (nx.done.includes(p)) continue;
    const slice = bank.qs.slice(p * PART, (p + 1) * PART);
    const vec = new Int8Array(slice.length * DIM), scale = new Float32Array(slice.length);
    for (let i = 0; i < slice.length; i += BATCH) {
      const e = await embed(env, slice.slice(i, i + BATCH));
      e.forEach((v0, j) => {
        const v = norm(v0); let m = 0; for (const x of v) m = Math.max(m, Math.abs(x));
        const k = i + j, sc = m ? 127 / m : 1; scale[k] = 1 / sc;
        for (let d = 0; d < DIM; d++) vec[k * DIM + d] = Math.round(v[d] * sc);
      });
    }
    await env.SEM.put(`${kind}:p:${bank.ver}:${p}`, vec.buffer);
    await env.SEM.put(`${kind}:s:${bank.ver}:${p}`, scale.buffer);
    nx.done.push(p); built++;
    await env.SEM.put(kind + ":next", JSON.stringify(nx));
  }
  if (nx.done.length >= nx.parts) {
    await env.SEM.put(kind + ":meta", JSON.stringify({ ver: nx.ver, parts: nx.parts, n: nx.n, at: new Date().toISOString() }));
    await env.SEM.delete(kind + ":next");
    if (act && act.ver !== nx.ver) { // 舊版資料清掉，避免 KV 越存越多
      for (let p = 0; p < (act.parts || 0); p++) { await env.SEM.delete(`${kind}:p:${act.ver}:${p}`); await env.SEM.delete(`${kind}:s:${act.ver}:${p}`); }
      await env.SEM.delete(kind + ":q:" + act.ver);
    }
    IDX[kind] = null;
    return { kind, ok: true, swapped: true, ver: nx.ver };
  }
  return { kind, ok: true, building: nx.done.length + "/" + nx.parts, ver: nx.ver };
}

async function loadIndex(env, kind) {
  if (IDX[kind] && Date.now() - IDX_AT[kind] < 10 * 60 * 1000) return IDX[kind];
  let meta = await env.SEM.get(kind + ":meta", "json"), pre = kind + ":";
  if (!meta && kind === "q") { meta = await env.SEM.get("meta", "json"); pre = ""; } // 第 1 版留下的索引，新版建好前先用
  if (!meta) return null;
  const qs = await env.SEM.get(pre + "q:" + meta.ver, "json");
  if (!qs) return null;
  const vec = new Int8Array(qs.length * DIM), scale = new Float32Array(qs.length);
  for (let p = 0; p < meta.parts; p++) {
    const [v, s] = await Promise.all([env.SEM.get(`${pre}p:${meta.ver}:${p}`, "arrayBuffer"), env.SEM.get(`${pre}s:${meta.ver}:${p}`, "arrayBuffer")]);
    if (!v || !s) return null;
    vec.set(new Int8Array(v), p * PART * DIM); scale.set(new Float32Array(s), p * PART);
  }
  IDX[kind] = { ver: meta.ver, qs, vec, scale }; IDX_AT[kind] = Date.now();
  return IDX[kind];
}
function topK(idx, qv, k) {
  const N = idx.qs.length, top = [];
  for (let i = 0; i < N; i++) {
    let s = 0; const o = i * DIM;
    for (let d = 0; d < DIM; d++) s += qv[d] * idx.vec[o + d];
    s *= idx.scale[i];
    if (top.length < k || s > top[top.length - 1].s) { top.push({ i, s }); top.sort((a, b) => b.s - a.s); if (top.length > k) top.pop(); }
  }
  return top.map(t => ({ q: idx.qs[t.i], s: Math.round(t.s * 1000) / 1000 }));
}
async function rerank(env, q, items) {
  try {
    const out = await env.AI.run(RR, { query: q, contexts: items.map(t => ({ text: t.q })), top_k: items.length });
    const arr = (out && (out.response || (out.result && out.result.response))) || [];
    for (const x of arr) if (items[x.id]) items[x.id].r = Math.round(Number(x.score) * 1000) / 1000;
  } catch (e) {}
  return items;
}

// ===== 民眾點選學習 =====
async function learnedFor(env, q) {
  const e = await env.SEM.get("L:" + await sha(normQ(q)), "json");
  if (!e || !e.picks) return null;
  const ranked = Object.entries(e.picks).map(([k, v]) => ({ q: k, n: (v || []).length })).sort((a, b) => b.n - a.n);
  const best = ranked[0]; if (!best || best.n < 3) return null;
  if (ranked[1] && ranked[1].n * 2 > best.n) return null; // 大家點的不一致，不採用
  return best;
}
async function click(req, env) {
  let b = {}; try { b = JSON.parse(await req.text()); } catch (e) {}
  const q = clean(b.q), pick = clean(b.pick);
  if (q.length < 4 || !pick || PII.test(q)) return json({ ok: false }, 400);
  const idx = await loadIndex(env, "q");
  if (!idx || !idx.qs.includes(pick)) return json({ ok: false, why: "pick" }, 400);
  const ip = await sha("pt-click:" + (req.headers.get("CF-Connecting-IP") || ""));
  const key = "L:" + await sha(normQ(q));
  const e = (await env.SEM.get(key, "json")) || { q, picks: {}, at: "" };
  const list = e.picks[pick] || (e.picks[pick] = []);
  if (!list.includes(ip)) { if (list.length < 20) list.push(ip); e.at = new Date().toISOString().slice(0, 10); await env.SEM.put(key, JSON.stringify(e), { expirationTtl: 60 * 60 * 24 * 180 }); }
  return json({ ok: true });
}
async function learnedList(env) {
  const out = [];
  let cursor;
  do {
    const r = await env.SEM.list({ prefix: "L:", cursor, limit: 1000 });
    for (const k of r.keys) {
      const e = await env.SEM.get(k.name, "json");
      if (!e) continue;
      for (const [pick, ips] of Object.entries(e.picks || {})) if ((ips || []).length >= 2) out.push({ q: e.q, pick, n: ips.length, at: e.at });
      if (out.length > 300) break;
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && out.length <= 300);
  return json({ ok: true, items: out.sort((a, b) => b.n - a.n) });
}

async function search(req, env) {
  let q = "";
  if (req.method === "POST") { try { q = String(JSON.parse(await req.text()).q || ""); } catch (e) {} }
  else q = new URL(req.url).searchParams.get("q") || "";
  q = clean(q);
  if (q.length < 2) return json({ ok: false, why: "empty" }, 400);
  const ip = req.headers.get("CF-Connecting-IP") || "";
  const mk = ip + ":" + Math.floor(Date.now() / 60000), n = (hits.get(mk) || 0) + 1;
  hits.set(mk, n); if (hits.size > 5000) hits.clear();
  if (n > 30) return json({ ok: false, why: "slow" }, 429);
  const [idx, sidx] = await Promise.all([loadIndex(env, "q"), loadIndex(env, "s").catch(() => null)]);
  if (!idx) return json({ ok: false, why: "no-index" }, 503);
  const [v0] = await embed(env, [q]);
  const qv = new Float32Array(norm(v0));
  const top = await rerank(env, q, topK(idx, qv, 10));
  const statutes = sidx ? topK(sidx, qv, 3).map(t => { const [k, x] = t.q.split("｜"); return { k, t: x, s: t.s }; }) : [];
  const learned = PII.test(q) ? null : await learnedFor(env, q).catch(() => null);
  return json({ ok: true, ver: idx.ver, top, statutes, learned: learned && idx.qs.includes(learned.q) ? learned : null });
}

// ===== 答案顯示前的把關（POST /check）=====
const CHECK_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const usage = { day: "", n: 0, base: 0, at: 0 };
async function useQuota(env) {
  const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); // 台灣時間換日
  const c = Number(env.CHECK_CAP), cap = env.CHECK_CAP !== undefined && env.CHECK_CAP !== "" && Number.isFinite(c) ? c : 1200; // 設成 0＝暫停把關
  if (usage.day !== day) { usage.day = day; usage.n = 0; usage.at = 0; usage.base = 0; try { usage.base = Number(await env.SEM.get("chk:" + day)) || 0; } catch (e) {} }
  if (usage.base + usage.n >= cap) return false;
  usage.n++;
  // KV 每天免費寫入 1,000 次，所以每 10 次才記一次（多台機器同時跑時只是大約的數字）
  if (usage.n - usage.at >= 10) {
    const add = usage.n - usage.at; usage.at = usage.n;
    try { // KV 當天寫滿時 put 會丟出錯誤：只是少記一次，核對照常進行（2026-12-23）
      const kv = Number(await env.SEM.get("chk:" + day)) || 0;
      // 今天的總數＝「別台機器記的＋這次新增」和「自己記得的」取大的（2026-12-24 改；原本算錯，總數停在 10，每日上限沒有作用）
      usage.base = Math.max(kv + add, usage.base + usage.n) - usage.n;
      await env.SEM.put("chk:" + day, String(usage.base + usage.n), { expirationTtl: 3 * 86400 });
    } catch (e) {}
  }
  return true;
}
function checkPrompt(q, t, s, cands) {
  const list = cands.length ? cands.map((c, i) => (i + 1) + ". " + c.q).join("\n") : "（沒有）";
  return [
    { role: "system", content: "你是屏東縣政府人民團體諮詢櫃檯的審核員。你只判斷「答案有沒有回答到民眾問的那件事」，不判斷法律內容對不對，也不自己回答問題。主語、事件、要問的重點（例如：可不可以、要幾個人、期限、程序）都要對上才算有回答；只是有相同的詞（例如都有「理事會」）但講的是另一件事，就算沒有回答。只輸出一行 JSON，不要說明。" },
    { role: "user", content: "民眾問題：" + q + "\n\n網頁準備顯示的答案\n標題：" + t + "\n內容開頭：" + (s || "（無）") +
      "\n\n題庫裡意思接近的標準問題：\n" + list +
      "\n\n判斷方式：\n- 答案有回答到民眾問的那件事：輸出 {\"ok\":true}\n- 沒有回答到：從標準問題挑一題「和民眾問題是同一件事」的，輸出 {\"ok\":false,\"pick\":編號}；都不是同一件事就輸出 {\"ok\":false,\"pick\":0}\n/no_think" },
  ];
}
function parseVerdict(out, n) {
  let r = out && (out.response !== undefined ? out.response : out.result && out.result.response);
  if (r === undefined && out && out.choices && out.choices[0]) r = out.choices[0].message && out.choices[0].message.content;
  if (r && typeof r === "object") return r;
  const txt = String(r || "").replace(/<think>[\s\S]*?<\/think>/g, "");
  const m = txt.match(/\{[^{}]*\}/);
  if (!m) return null;
  try { const v = JSON.parse(m[0]); return v && typeof v.ok === "boolean" ? v : null; } catch (e) { return null; }
}
async function check(req, env) {
  let b = {}; try { b = JSON.parse(await req.text()); } catch (e) {}
  const q = clean(b.q), t = clean(b.t).slice(0, 80), s = String(b.s || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (q.length < 4 || !t) return json({ ok: false, why: "empty" }, 400);
  const ip = req.headers.get("CF-Connecting-IP") || "";
  const mk = "c:" + ip + ":" + Math.floor(Date.now() / 60000), n = (hits.get(mk) || 0) + 1;
  hits.set(mk, n); if (hits.size > 5000) hits.clear();
  if (n > 20) return json({ ok: false, why: "slow" }, 429);
  const idx = await loadIndex(env, "q");
  if (!idx) return json({ ok: false, why: "no-index" }, 503);
  const [v0] = await embed(env, [q]);
  const top = await rerank(env, q, topK(idx, new Float32Array(norm(v0)), 8));
  const cands = top.filter(x => x.s >= 0.75 && (typeof x.r !== "number" || x.r >= 0.3)).slice(0, 5);
  if (!(await useQuota(env))) return json({ ok: false, why: "cap", top });
  const t0 = Date.now(), model = env.CHECK_MODEL || CHECK_MODEL;
  let v = null;
  try { v = parseVerdict(await env.AI.run(model, { messages: checkPrompt(q, t, s, cands), max_tokens: 200, temperature: 0 }), cands.length); }
  catch (e) { return json({ ok: false, why: "model", msg: String(e && e.message || e).slice(0, 120), top }); }
  if (!v) return json({ ok: false, why: "parse", top });
  const ms = Date.now() - t0;
  if (v.ok) return json({ ok: true, verdict: "ok", ms, top });
  const k = Number(v.pick);
  const pick = Number.isInteger(k) && k >= 1 && k <= cands.length ? cands[k - 1].q : "";
  return json({ ok: true, verdict: pick ? "swap" : "none", pick, ms, top });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors() });
    const o = req.headers.get("Origin");
    if (o && o !== ORIGIN) return new Response("forbidden", { status: 403 });
    const url = new URL(req.url), p = url.pathname;
    try {
      if (!env.AI || !env.SEM) return json({ ok: false, why: "binding" }, 500);
      if (p === "/search") return await search(req, env);
      if (p === "/click" && req.method === "POST") return await click(req, env);
      if (p === "/check" && req.method === "POST") return await check(req, env);
      if (p === "/learned") return await learnedList(env);
      if (p === "/build") { const k = url.searchParams.get("kind") === "s" ? "s" : "q"; return json(await buildStep(env, k, 1)); }
      if (p === "/status" || p === "/") {
        const g = k => env.SEM.get(k, "json");
        const [qm, qn, sm, sn] = await Promise.all([g("q:meta"), g("q:next"), g("s:meta"), g("s:next")]);
        return json({ ok: true, model: EMB, rerank: RR, check: env.CHECK_MODEL || CHECK_MODEL, questions: { active: qm, building: qn }, statutes: { active: sm, building: sn } });
      }
      return json({ ok: false, why: "route" }, 404);
    } catch (e) {
      return json({ ok: false, why: "error", msg: String(e && e.message || e).slice(0, 200) }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    // 每 5 分鐘：題庫或法條有新版本時，推進一段索引重建（每次最多 2 段，避免單次執行太久）
    for (const k of ["q", "s"]) { try { const r = await buildStep(env, k, 2); if (!r.current) return; } catch (e) {} }
  },
};
