// 屏東數位櫃檯：雲端語意理解（Cloudflare Workers AI，不使用 Claude 或其他外部 AI）
// 只做一件事：把民眾的問句，對到題庫（data/keyword-questions.json）裡「意思最接近」的標準問句。
// 不產生答案；答案一律是網站題庫已核對的內容。
//
// 公開路由
//   GET  /status              ：索引是否建好、題庫版本、題數
//   GET  /search?q=問句       ：回傳最接近的 5 題與相似度（網頁和自動測試都用這個）
//   POST /search {q}          ：同上
//   GET  /build?part=N        ：建立第 N 段索引（每段 500 題）。題庫版本沒變、該段已建好就直接略過，所以重複呼叫不會多花額度
// 綁定（Settings → Bindings）
//   AI  ：Workers AI
//   SEM ：KV Namespace（存索引）
// 用量：bge-m3 每 100 萬字詞約 1,075 Neurons；建一次索引約 100 Neurons，每個問題不到 1 Neuron，免費額度每天 10,000 Neurons。

const MODEL = "@cf/baai/bge-m3";
const BANK_URL = "https://t8661360-jpg.github.io/pingtung-civil-groups/data/keyword-questions.json";
const ORIGIN = "https://t8661360-jpg.github.io";
const PART = 500, BATCH = 50, DIM = 1024;

let IDX = null, IDX_AT = 0; // { ver, qs:[], vec:Int8Array, scale:Float32Array }
const hits = new Map(); // 每個 isolate 內的簡單限流

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": o === ORIGIN ? ORIGIN : "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
  };
}
const json = (req, o, status = 200) => new Response(JSON.stringify(o), { status, headers: cors(req) });

async function loadBank() {
  const r = await fetch(BANK_URL, { cf: { cacheTtl: 300 } });
  if (!r.ok) throw new Error("bank " + r.status);
  const j = await r.json();
  const qs = [...new Set((j.questions || []).map(s => String(s).trim()).filter(Boolean))];
  return { ver: String(j.updatedAt || "") + ":" + qs.length, qs };
}

async function embed(env, texts) {
  const out = await env.AI.run(MODEL, { text: texts });
  const data = out && (out.data || out.result?.data);
  if (!Array.isArray(data) || data.length !== texts.length) throw new Error("embed shape");
  return data;
}
function norm(v) {
  let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1;
  return v.map(x => x / s);
}

// ===== 建索引（分段） =====
async function build(req, env) {
  const url = new URL(req.url);
  const part = parseInt(url.searchParams.get("part") || "0", 10);
  const bank = await loadBank();
  const parts = Math.ceil(bank.qs.length / PART);
  if (!(part >= 0 && part < parts)) return json(req, { ok: false, why: "part", parts }, 400);
  const meta = await env.SEM.get("meta", "json");
  if (meta && meta.ver === bank.ver && (meta.done || []).includes(part)) return json(req, { ok: true, skipped: true, part, parts });
  const slice = bank.qs.slice(part * PART, (part + 1) * PART);
  const vec = new Int8Array(slice.length * DIM), scale = new Float32Array(slice.length);
  for (let i = 0; i < slice.length; i += BATCH) {
    const e = await embed(env, slice.slice(i, i + BATCH));
    e.forEach((v0, j) => {
      const v = norm(v0); let m = 0; for (const x of v) m = Math.max(m, Math.abs(x));
      const k = i + j, sc = m ? 127 / m : 1; scale[k] = 1 / sc;
      for (let d = 0; d < DIM; d++) vec[k * DIM + d] = Math.round(v[d] * sc);
    });
  }
  await env.SEM.put(`p:${bank.ver}:${part}`, vec.buffer);
  await env.SEM.put(`s:${bank.ver}:${part}`, scale.buffer);
  const done = meta && meta.ver === bank.ver ? [...new Set([...(meta.done || []), part])] : [part];
  await env.SEM.put("meta", JSON.stringify({ ver: bank.ver, parts, done, n: bank.qs.length, at: new Date().toISOString() }));
  await env.SEM.put(`q:${bank.ver}`, JSON.stringify(bank.qs));
  IDX = null;
  return json(req, { ok: true, part, parts, done: done.length });
}

// ===== 載入索引 =====
async function loadIndex(env) {
  if (IDX && Date.now() - IDX_AT < 10 * 60 * 1000) return IDX;
  const meta = await env.SEM.get("meta", "json");
  if (!meta || (meta.done || []).length < meta.parts) return null;
  const qs = await env.SEM.get(`q:${meta.ver}`, "json");
  const vec = new Int8Array(qs.length * DIM), scale = new Float32Array(qs.length);
  for (let p = 0; p < meta.parts; p++) {
    const [v, s] = await Promise.all([env.SEM.get(`p:${meta.ver}:${p}`, "arrayBuffer"), env.SEM.get(`s:${meta.ver}:${p}`, "arrayBuffer")]);
    if (!v || !s) return null;
    vec.set(new Int8Array(v), p * PART * DIM); scale.set(new Float32Array(s), p * PART);
  }
  IDX = { ver: meta.ver, qs, vec, scale }; IDX_AT = Date.now();
  return IDX;
}

// ===== 查詢 =====
async function search(req, env) {
  let q = "";
  if (req.method === "POST") { try { q = String((await req.json()).q || ""); } catch (e) {} }
  else q = new URL(req.url).searchParams.get("q") || "";
  q = q.replace(/\s+/g, " ").trim().slice(0, 150);
  if (q.length < 2) return json(req, { ok: false, why: "empty" }, 400);
  const ip = req.headers.get("CF-Connecting-IP") || "";
  const mk = ip + ":" + Math.floor(Date.now() / 60000), n = (hits.get(mk) || 0) + 1;
  hits.set(mk, n); if (hits.size > 5000) hits.clear();
  if (n > 30) return json(req, { ok: false, why: "slow" }, 429);
  const idx = await loadIndex(env);
  if (!idx) return json(req, { ok: false, why: "no-index" }, 503);
  const [v0] = await embed(env, [q]);
  const v = norm(v0), qv = new Float32Array(v);
  const N = idx.qs.length, top = [];
  for (let i = 0; i < N; i++) {
    let s = 0; const o = i * DIM;
    for (let d = 0; d < DIM; d++) s += qv[d] * idx.vec[o + d];
    s *= idx.scale[i];
    if (top.length < 5 || s > top[top.length - 1].s) {
      top.push({ q: idx.qs[i], s }); top.sort((a, b) => b.s - a.s); if (top.length > 5) top.pop();
    }
  }
  return json(req, { ok: true, ver: idx.ver, top: top.map(t => ({ q: t.q, s: Math.round(t.s * 1000) / 1000 })) });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const o = req.headers.get("Origin");
    if (o && o !== ORIGIN) return new Response("forbidden", { status: 403 });
    const p = new URL(req.url).pathname;
    try {
      if (!env.AI || !env.SEM) return json(req, { ok: false, why: "binding" }, 500);
      if (p === "/search") return await search(req, env);
      if (p === "/build") return await build(req, env);
      if (p === "/status" || p === "/") {
        const meta = await env.SEM.get("meta", "json");
        return json(req, { ok: true, model: MODEL, meta });
      }
      return json(req, { ok: false, why: "route" }, 404);
    } catch (e) {
      return json(req, { ok: false, why: "error", msg: String(e && e.message || e).slice(0, 200) }, 500);
    }
  },
};
