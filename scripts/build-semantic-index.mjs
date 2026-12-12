// 產生網頁內建語意模型用的題庫向量索引（data/semantic-index.json + data/semantic-index.bin）。
// 題庫 data/keyword-questions.json 有改時重跑；沒重跑也不會壞，網頁會在背景補算新題目（最多 300 題）。
// 用法：npm install --no-save onnxruntime-node && node scripts/build-semantic-index.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'x.js'));
const here = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const BS = require(path.join(here, 'browser-semantic.js'));
const ort = require('onnxruntime-node');
const MODEL = path.join(here, 'models/bge-small-zh-v1.5');
const bank = JSON.parse(fs.readFileSync(path.join(here, 'data/keyword-questions.json'), 'utf8'));
const qs = [...new Set((bank.questions || []).map(s => String(s).trim()).filter(Boolean))];
const vocab = BS.vocabFrom(fs.readFileSync(path.join(MODEL, 'vocab.txt'), 'utf8'));
const session = await ort.InferenceSession.create(path.join(MODEL, 'model_quantized.onnx'));
const DIM = 512, N = qs.length;
const buf = new ArrayBuffer(N * 4 + N * DIM), scale = new Float32Array(buf, 0, N), vec = new Int8Array(buf, N * 4, N * DIM);
for (let i = 0; i < N; i++) {
  const v = await BS.embedWith(ort, session, vocab, qs[i]);
  let m = 0; for (const x of v) m = Math.max(m, Math.abs(x));
  const k = m ? 127 / m : 1; scale[i] = 1 / k;
  for (let d = 0; d < DIM; d++) vec[i * DIM + d] = Math.round(v[d] * k);
  if (i % 500 === 0) console.log(i, '/', N);
}
fs.writeFileSync(path.join(here, 'data/semantic-index.bin'), Buffer.from(buf));
fs.writeFileSync(path.join(here, 'data/semantic-index.json'), JSON.stringify({ model: 'BAAI/bge-small-zh-v1.5 (Xenova onnx, model_quantized)', dim: DIM, bankUpdatedAt: bank.updatedAt || '', questions: qs }));
console.log('done', N);
