# AI 初審（verify/）

待確認的題目先交給 AI 初審，程式自動核對（條文存在、引文逐字、結論的數字在所引條文內），再逐條對 `data/statutes.json.gz` 原文核對，正確才上線。AI 的說法只當線索，不能當依據。

## 呼叫順序：Claude 優先，Gemini 只當備援

2026-12-15 使用者指示：減少 Gemini API 的呼叫，以 Claude API 為優先。順序與上限都寫在 `scripts/ai-provider.cjs`，初審（`scripts/gpt-verify.cjs`）和兩支手動實測（`scripts/judge-eval.mjs`、`scripts/llm-rewrite-eval.mjs`）共用同一份。

- Claude 先問；有回覆就不會呼叫 Gemini。預設模型 `claude-haiku-5-5`。
- Gemini 只在「Claude 已設定好，但這一題取不到回覆」（過載、逾時、額度或花費上限已到）時才問，每題最多 3 次、每次執行最多 12 次；Gemini 回報今日額度用完，這次執行就不再呼叫它。
- Claude 還沒設定好（沒有金鑰也沒有中繼、金鑰無效、Worker 還沒更新、模型名稱打錯）時，預設**不會**改用 Gemini，直接停下來並說明原因。

## 怎麼跑

GitHub → Actions →「AI 初審（Claude 優先）」→ Run workflow（檔名沿用 `gemini-verify.yml`，舊的巡檢指示用這個檔名觸發也會走新順序）。

| 欄位 | 說明 |
|---|---|
| queue | 題目檔，例如 `verify/queue-r230.json`（格式同 `verify/queue.json`） |
| fallback | `auto`（預設，見上）／`no`（只用 Claude）／`always`（Claude 沒設定好也用 Gemini，仍受次數上限限制） |
| claude_model | 留空用 `claude-haiku-5-5` |
| model | 備援的 Gemini 模型，留空自動 |

結果在工作記錄的 `REPORT_JSON_BEGIN`／`REPORT_JSON_END` 之間，每題有 `provider`（誰回覆的）；摘要會列出 Claude 與 Gemini 各回覆幾題、各呼叫幾次。

本機測試（不連網）：`node test-ai-provider.cjs`；用預先存好的回覆重跑核對：`GPT_MOCK=verify/replies-r1.json node scripts/gpt-verify.cjs verify/queue.json`。

## 金鑰

Claude 金鑰放在 Cloudflare Worker「pingtung-unanswered」（原本小屏理解問題就是用它）。GitHub 不另外放 Claude 金鑰，改呼叫 Worker 的 `/claude` 中繼路由，驗證用 GitHub 已有的 `DRAFT_KEY`。中繼只接受 `claude-*` 模型、`max_tokens` 上限 32000，民眾的瀏覽器呼叫不到。

- 也可以在 GitHub Secrets 另設 `ANTHROPIC_API_KEY`，有設就直接呼叫、不經 Worker。
- `GEMINI_API_KEY`：選用（備援）。想完全不用 Gemini，把這個 Secret 刪掉即可。
- 金鑰由使用者自己設定，不要貼到聊天、Issue 或提交到倉庫；程式只讀環境變數，不會印出金鑰。
