# bge-small-zh-v1.5（網頁內建語意模型）

- 原始模型：[BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5)，北京智源人工智能研究院，**MIT 授權**，免費。
- ONNX 版本：[Xenova/bge-small-zh-v1.5](https://huggingface.co/Xenova/bge-small-zh-v1.5)（commit 75c43b06），取 `onnx/model_quantized.onnx`（8 位元量化，約 24MB）。
- `vocab.txt`：由同一份 `tokenizer.json` 的詞表依編號順序匯出（21128 個詞）。分詞規則寫在 `browser-semantic.js`，已逐題比對題庫 4891 題與官方分詞器結果完全相同，向量與 transformers.js 官方 pipeline 相同（cos = 1.000000）。
- 用法：取 [CLS] 位置的向量再正規化，題庫向量事先算好放在 `data/semantic-index.bin`（`node scripts/build-semantic-index.mjs` 產生）。
- 執行引擎：`vendor/ort/` 是 onnxruntime-web 1.22.0-dev.20250409（MIT，Microsoft），只用 wasm 版本（不含 WebGPU，較小）。
