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
// 綁定（Settings → Bindings）：AI＝Workers AI，SEM＝KV Namespace
// 排程（Settings → Triggers → Cron）：*/5 * * * *
// 用量：bge-m3 與 bge-reranker-base 都很便宜；每天免費 10,000 Neurons 足夠數萬次查詢。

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
      if (p === "/learned") return await learnedList(env);
      if (p === "/build") { const k = url.searchParams.get("kind") === "s" ? "s" : "q"; return json(await buildStep(env, k, 1)); }
      if (p === "/status" || p === "/") {
        const g = k => env.SEM.get(k, "json");
        const [qm, qn, sm, sn] = await Promise.all([g("q:meta"), g("q:next"), g("s:meta"), g("s:next")]);
        return json({ ok: true, model: EMB, rerank: RR, questions: { active: qm, building: qn }, statutes: { active: sm, building: sn } });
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
