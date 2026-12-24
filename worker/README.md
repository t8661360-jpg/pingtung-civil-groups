# 無法回答問題 → GitHub Issue 中繼（部署一次，約 10 分鐘）

GitHub Pages 是靜態網頁，不能放 GitHub 權杖，所以民眾的問題要經過這支 Worker 代為開 Issue。免費額度（每日 10 萬次）綽綽有餘。

## 更新方式（2026-12-24 起：推上 main 就自動換新）

兩支 Worker 都接上 Cloudflare 官方的 GitHub 連結，改好程式推上 main，約 1 分鐘後線上就是新版。

| Worker | 程式 | 更新設定 |
|---|---|---|
| `pingtung-unanswered` | `worker/unanswered-relay.js` | `worker/unanswered/wrangler.toml` |
| `pingtung-semantic` | `worker/semantic.js` | `worker/semantic/wrangler.toml` |

- 只有那支程式或它的資料夾有改才會更新，改網站其他檔案不會。
- 結果看 GitHub 提交旁的檢查「Workers Builds: …」，或 Cloudflare 後台該 Worker 的「部署」分頁。更新失敗時，線上維持原來的版本。
- 退回舊版：後台 → 該 Worker → 部署 → 選舊版復原。main 上的程式也要改回去，不然下次更新又會換上。
- **不要再到後台貼程式**，下次自動更新會蓋掉。下面各節寫的「貼上 → Deploy」是第一次建立時的做法。
- 金鑰和變數都在後台設定，更新時會保留（`keep_vars`）。新增 KV 之類的綁定，要一起寫進 `wrangler.toml`，不然更新時會被拿掉。
- 推之前先跑 `node test-20261223-worker-limits.cjs`、`node test-20261224-check-quota.cjs`。
- 能改 main 的人就等於能改這兩支程式，而 `pingtung-unanswered` 放著 Claude 金鑰：合併別人的 PR 前，先看 `worker/` 有沒有被改。

## 1. 建 GitHub 權杖
GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
- Repository access：Only select repositories → `pingtung-civil-groups`
- Permissions → Repository permissions → **Issues: Read and write**（其他都不要）
- 複製權杖（只會顯示一次）

## 2. 建 Worker
1. https://dash.cloudflare.com → Workers & Pages → Create → Create Worker → 取名 `pingtung-unanswered` → Deploy
2. 點 Edit code，把 `worker/unanswered-relay.js` 內容全部貼上 → Deploy
3. Settings → Variables and Secrets：
   - `GITHUB_TOKEN`（type: Secret）＝ 步驟 1 的權杖
   - `REPO` ＝ `t8661360-jpg/pingtung-civil-groups`
4. （選用）Settings → Bindings → KV Namespace，變數名 `RATE`，用來限流；不設也能跑。
5. 記下 Worker 網址，形如 `https://pingtung-unanswered.<你的帳號>.workers.dev`

## 3. 接到網頁
`index.html` 第 5 行左右：
```html
<meta name="unanswered-endpoint" content="https://pingtung-unanswered.<你的帳號>.workers.dev">
```
填入網址後提交推送即可。留空＝不上傳，只存在民眾手機。

## 4. 驗證
手機問一題胡亂的問題（例如「小屏你幾歲」），幾秒後 GitHub Issues 應出現 `[無法回答] …`，標籤「反饋」「無法回答」。
每週一至五 08:47 的「每日校正巡檢」排程會讀這些 Issue、查法條、開 PR 補答案。

## 隱私
- 前端送出前已把電話、身分證字號、email 遮罩為 [電話]／[身分證]／[email]。
- Worker 只接受來自 `https://t8661360-jpg.github.io` 的請求。
- 不記錄 IP 到 Issue；KV 限流只存一分鐘。
- 建議在網頁頁尾加一句：「您的提問可能用於改善本站回答品質，請勿輸入個人資料。」

## 內部 AI 草稿（不對民眾開放）
Worker 新增 `POST /draft`，依提供的法條原文產生草稿答案，目前只供內部呼叫，前端尚未接上。

設定（Cloudflare → pingtung-unanswered → Settings）：
- Bindings：新增 **Workers AI**，變數名 `AI`（已設定）
- Variables：`PROVIDER`＝`cloudflare`、`CF_MODEL`＝`@cf/meta/llama-3.3-70b-instruct-fp8-fast`（已設定；模型名稱請以 Cloudflare 目前目錄為準）
- Secrets（請自行設定，勿貼到聊天）：
  - `DRAFT_KEY`：自行產生一組隨機字串，用來保護 `/draft`
  - `GROQ_API_KEY`（選用）：若要改用 Groq，設定後把 `PROVIDER` 改為 `groq`，並可設定 `GROQ_MODEL`

測試（在自己的電腦上執行，把 KEY 換成您設定的值）：
```
curl -s -X POST https://pingtung-unanswered.t8661360.workers.dev/draft \
  -H "Content-Type: application/json" -H "X-Draft-Key: KEY" \
  -d '{"q":"理事長可以自己決定換總幹事嗎","statutes":[{"title":"人民團體法§24","text":"人民團體依其章程聘僱工作人員，辦理會務、業務。"}]}'
```
回傳 `{"ok":true,"answer":...}` 即為成功。沒有正確金鑰會回 403。

## 公開 AI 即時回覆（POST /ask）
櫃檯規則和知識庫都答不出來時，網頁會自動呼叫 `/ask`：Worker 從網站的法規資料（`data/statutes.json.gz`，公開）檢索相關條文，只用這些條文請模型整理成口語回答；程式會核對回答引用的條號都在檢索結果內、句意與條文有重疊，沒有電話或網址，核對不過就不回覆（網頁維持「難倒小屏」）。稅務相關問題不交給 AI。

- 網頁顯示時固定標示「AI 整理（僅供參考）」，並列出引用的法條原文。
- 同時把 AI 回覆當草稿留言到對應的「[無法回答]」Issue，**不會直接進知識庫**，由承辦人員審核後才補進。
- 啟用順序：① 先貼上新版 Worker 並 Deploy；② 再把 `index.html` 的 `<meta name="ai-endpoint" content="">` 填入 Worker 網址（例如 `https://pingtung-unanswered.t8661360.workers.dev`）。順序不能反，舊版 Worker 沒有 `/ask`，會把呼叫當成一般無法回答回報。
- 部署：把 `worker/unanswered-relay.js` 全部貼上 Worker 覆蓋並 Deploy。不需要新增任何密鑰；沿用既有的 `AI` 綁定、`GITHUB_TOKEN`、`REPO`、`RATE`（建議一定要綁 KV `RATE`，`/ask` 每 IP 每分鐘限 3 次）。
- 想換模型：改 `CF_MODEL`（或 `PROVIDER=groq`）。換模型前，請先用題庫實測中文法規的準確度。
- 提醒：民眾的問題會送到 Cloudflare Workers AI 處理，請依縣府規定確認；並留意 Workers AI 的用量額度。
- 緊急關閉：把 `index.html` 的 `ai-endpoint` 留空，網頁就不會呼叫 `/ask`。

## AI 理解問題（POST /understand，使用 Claude API）
小屏答不出來（難倒小屏）或不確定有沒有聽懂（把關選單）時，網頁會呼叫 `/understand`：Worker 把民眾的問題和已核對的題庫（`data/keyword-questions.json`，公開）交給 Claude，請它判斷「這句話最接近題庫裡的哪幾題」，網頁再把那幾題列成按鈕讓民眾點選。

- **AI 只挑題目，不產生答案。** Worker 會逐一核對模型回的編號，不在題庫內的一律丟棄；網頁端再核對一次。民眾點下去看到的是題庫原本已核對的答案。
- 題庫沒有相同意思的題目時回空清單，網頁維持原本的「難倒小屏」，問題照舊進待處理佇列（GitHub Issue）。
- 任何失敗（金鑰沒設、逾時、API 錯誤、超過每日上限）都回空清單，網頁不受影響。

啟用順序（順序不能反，舊版 Worker 沒有 `/understand`，會把呼叫當成無法回答回報）：
1. Claude Console（platform.claude.com）→ API Keys → 建一把專用金鑰（建議另開一個 Workspace 並設每月花費上限）。
2. Cloudflare → `pingtung-unanswered` → Settings → Variables and Secrets → 新增 **Secret** `ANTHROPIC_API_KEY`＝該金鑰（請自行貼上，勿貼到聊天或提交到倉庫）。
3. Edit code → 把 `worker/unanswered-relay.js` 全部貼上覆蓋 → Deploy。
4. 把 `index.html` 的 `<meta name="ai-understand-endpoint" content="">` 填入 Worker 網址（`https://pingtung-unanswered.t8661360.workers.dev`）後提交推送。

選用變數：
- `CLAUDE_MODEL`：預設 `claude-haiku-5-5`。
- `UNDERSTAND_DAILY`：每日呼叫上限，預設 300（需綁 KV `RATE` 才會生效；同一 IP 每分鐘限 5 次）。
- `UNDERSTAND_TOPK`：省費用模式。預設把整份題庫（約 2,500 題）交給模型並使用提示快取，理解最準但每次送出的文字較多；設成例如 `150` 時，只送字面最相近的前 150 題，費用低很多，但說法和題庫差很遠的問題可能挑不到。

測試：`node test-ai-understand.cjs`（不會真的呼叫 Claude API）。

提醒：民眾的問題（已遮罩電話、身分證字號、email）會送到 Anthropic 的 Claude API 處理，請依縣府規定確認。
緊急關閉：把 `ai-understand-endpoint` 留空，或刪除 `ANTHROPIC_API_KEY`。

## API 優先（POST /route、GET /learned）
民眾的每一個問題（完整問句；關鍵字、選單數字、櫃檯自己的確認回覆除外），網頁先呼叫 `/route`，請 Claude 先理解：

1. **站內題庫有「同一件事」的題目** → Worker 回那一題的原文，網頁沿用既有的「換句話說」機制換成標準問句，由站內已核對的答案回答（畫面仍顯示民眾原本的問法）。Claude 被要求寧可填 0（沒有同一題）也不要挑錯。
2. **沒有同一題** → 照原本流程由站內規則與知識庫回答（含已存入的 AI 整理回答）。
3. **站內答不出來（難倒小屏）** → 網頁再呼叫 `/route`（`phase=answer`）：Worker 檢索法條原文，請 Claude 擬答，並依序查核：不是 `NO_BASIS`、有逐字引文且在原文內、條號都在檢索結果內、沒有編造電話／網址、稅務不回答，再由第二次 Claude 呼叫「審稿」（答全了嗎、有沒有超出條文、有沒有把協會／合作社混用）。**全部通過**才顯示給民眾並存進知識庫（KV）；任何一關沒過，維持原本的「難倒小屏」，問題照舊進待處理佇列。
4. 查名冊、承辦人、書表、閒聊，或民眾正在補充上一題（Claude 判斷 `local`）→ 不產生法規回答。

存入的回答會標示「AI 整理（已查核）」；網頁載入時 `GET /learned` 取回併入站內知識庫，之後所有人問到都由站內答。

啟用順序（網頁會先探測 Worker，舊版 Worker 沒有 `/route` 時自動不啟用，所以順序錯了也不會誤報）：
1. 貼上新版 `worker/unanswered-relay.js` 覆蓋並 Deploy（已有 `ANTHROPIC_API_KEY`）。
2. （要存入知識庫才需要）Cloudflare → Settings → Bindings → KV Namespace，變數名 `LEARNED`（沒綁時會借用 `RATE`；兩個都沒有仍會回答，但不存入）。
3. 合併本分支，`index.html` 已填好 `ai-first-endpoint`。

選用變數：
- `UNDERSTAND_DAILY`（預設 300）：每日「理解」呼叫上限，與 `/understand` 共用；超過後網頁維持原本流程。因為每一題都先問 API，免費額度用得比以前快，請依額度調整。
- `LEARN_DAILY`（預設 100）：每日擬答＋審稿上限。每個新問題最多 2 次 Claude 呼叫。
- `LEARNED_MAX`（預設 300）：最多存入幾則；滿了就不再存，只顯示。
- `LEARN_MODEL`：擬答與審稿用的模型，預設同 `CLAUDE_MODEL`（`claude-haiku-5-5`）。

管理（內部，需 `DRAFT_KEY`）：`POST /learned-admin`，header `X-Draft-Key`：
```
{"action":"list"}                          列出已存入的回答
{"action":"delete","title":"題目全文"}      刪除一則
{"action":"clear"}                         全部清空
```
緊急關閉：把 `index.html` 的 `ai-first-endpoint` 留空，網頁就回到原本流程；或 `clear` 清空已存入的回答。

測試：`node test-ai-first.cjs`（不連網、不呼叫 Claude API）。

提醒：已存入的回答是 AI 依法條原文整理、經自動查核，但沒有經過人工審核；請定期用 `list` 抽查。

## 答案顯示前的雲端把關（pingtung-semantic 的 POST /check，免費 Workers AI）
民眾自己打字問、小屏準備直接回答時，網頁（`answer-check.js`）先把「問題＋答案標題＋摘要開頭」送到 `/check`，
由 Workers AI 的對話模型判斷答案有沒有回答到民眾問的那件事；沒有的話，從題庫最接近的幾題挑出同一件事的一題，網頁改用那一題已核對的答案，
都不是就列選單或顯示固定用語。模型只回判定和題庫原題，不產生答案文字；不使用 Claude 或其他付費 API。

- 模型：`@cf/meta/llama-3.3-70b-instruct-fp8-fast`（2026-12-14 起；原本的 `@cf/qwen/qwen3-30b-a3b-fp8` 已在 2026-11-20 被 Cloudflare 下架，呼叫會回 5028 錯誤）。線上是用 Cloudflare 變數 `CHECK_MODEL` 指定，程式內的預設值也已同步。
- 用量：Llama 3.3 70B 一次約 20 Neurons，比原本的模型貴。每天免費 10,000 Neurons 要和 `/search` 共用，所以 `CHECK_CAP` 目前在 Cloudflare 設為 420 次（約 8,400 Neurons；2026-12-14 由 300 調高，自動化瀏覽器已不再呼叫雲端，額度留給民眾）；超過就回 `ok:false`，網頁照原本答案顯示。
- 每個 IP 每分鐘限 20 次；逾時（網頁等 3.5 秒）、出錯、額度用完都照原本答案顯示。

部署（在自己的電腦，Cloudflare 後台）：
1. Workers & Pages → `pingtung-semantic` → Edit code，把 `worker/semantic.js` 全部貼上覆蓋 → Deploy。綁定（AI、SEM）和排程不用改。
2. （選用）Settings → Variables：`CHECK_MODEL`（換模型，名稱請以 Cloudflare 目前目錄為準）、`CHECK_CAP`（每天把關次數上限）。
3. 確認：開 `https://pingtung-semantic.t8661360.workers.dev/status`，回傳裡有 `"check"` 欄位就是新版（目前應顯示 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`）。
4. 量準確度：在倉庫目錄執行 `node scripts/answer-check-eval.mjs 120`（約 15 分鐘）。誤擋率 2% 以下、漏放率 25% 以下再開啟；結果存在 `verify/answer-check-eval-latest.json`。
   - 模型名稱錯誤時，會看到每題都是 fail（`why:"model"`），換 `CHECK_MODEL` 再試（例如 `@cf/meta/llama-3.1-8b-instruct-fast`）。
5. 開啟：把 `index.html` 的 `<meta name="answer-check" content="off">` 改成 `on` 後推送。開啟前可以先在網址後面加 `?chk=1` 自己試。
6. 緊急關閉：把 `answer-check` 改回 `off`，或在 Cloudflare 把 `CHECK_CAP` 設成 `0`（網頁就照原本答案顯示）。

## Claude 中繼（POST /claude，2026-12-15）

GitHub Actions 的 AI 初審（`gemini-verify.yml`，Claude 優先）透過這個路由使用本 Worker 的 `ANTHROPIC_API_KEY`，金鑰不用複製到 GitHub。

- 驗證：標頭 `X-Draft-Key` 要等於 Worker 的 `DRAFT_KEY`（與 `/draft` 相同；GitHub Secrets 已有同一組）。
- 只轉送 `model`（限 `claude-*`）、`max_tokens`（上限 32000）、`system`、`messages`、`output_config`，回應與狀態碼原樣傳回。
- 部署：Cloudflare → `pingtung-unanswered` → Edit code，把 `worker/unanswered-relay.js` 全部貼上覆蓋 → Deploy。不需要新增密鑰。
- 線上版（12/15 查）和倉庫版只差註解與 `/learned-admin` 路由，程式邏輯相同，直接用倉庫版覆蓋即可。


## 政府網站備援（2026-12-17）
使用者指示：「先讓 API 去理解問題，如果站內沒有答案，去尋找網路答案，再去回復民眾」。

流程：`/route` 先由 Claude 理解 → 站內題庫有同一題就用站內答案 → 站內答不出來時（`phase=answer`）先用法條原文擬答並查核 → **法條這一關沒有結果或沒通過查核，再請 Claude 用 Web search 工具搜尋政府網站**後回答。

- 只搜尋 `gov.tw`（含所有子網域，例如縣府、法務部、衛福部）；回答一定要附上至少一個 gov.tw 來源，否則不顯示。
- 回答裡的電話只允許縣府總機 08-7320415；稅務問題不搜尋。
- 網路答案**不存進知識庫**（沒有逐條核對法規原文），畫面標示「小屏在政府網站查到的資料（AI 整理，僅供參考）」並列出來源連結。
- 都查不到，維持原本「難倒小屏」，問題照舊進待處理佇列。
- 問句有日期、年度、人數、金額，而 Claude 挑的站內題目沒有這些條件時，網頁不換句（避免「115年12月開大會，決算怎麼填」被換成「財務報表怎麼填」）。

啟用（在自己的電腦）：
1. Claude Console（platform.claude.com）→ Settings → Privacy／Web search：確認組織已開啟 **Web search**（每 1,000 次搜尋約 10 美元，另計 token）。
2. Cloudflare → `pingtung-unanswered` → Edit code，把 `worker/unanswered-relay.js` 全部貼上覆蓋 → Deploy。金鑰沿用既有的 `ANTHROPIC_API_KEY`，不用新增。
3. 選用變數：`WEB_SEARCH=off` 關閉；`WEB_DAILY` 每日上限（預設 100 次）；`WEB_MAX_USES` 每題最多搜尋幾次（預設 3）；`WEB_MODEL` 指定模型。

沒做第 1、2 步之前，網頁照舊運作，只是不會查網路。

## Claude 把關（POST /check，2026-12-17）
使用者指示：「恢復由 Claude API 先檢視及理解所有問題及把關，再查詢站內有無答案，如果沒有再由 Claude API 去查詢及整理答案提供給民眾」。

民眾問一題的完整流程：
1. **理解**：`/route`，Claude 先理解問題、判斷站內題庫有沒有同一題（問句有日期、年度等條件而題目沒有時，不換句）。
2. **站內回答**：照理解結果用站內已核對的答案。
3. **把關**：答案顯示前送 `/check`，由 Claude 判斷有沒有對到民眾的問題；不對題就換成題庫同一件事的題目，沒有就列出最接近的題目。Claude 沒回應（未設定、逾時 9 秒、額度用完、出錯）才改用語意 Worker 的 `/check`（Workers AI）。
4. **站內答不出來**：`/route phase=answer`，Claude 先用法條原文擬答並查核；沒有結果再用 Web search 查 gov.tw 後整理回答。

`/check` 的變數：`CHECK_DAILY`（每日上限，預設 500）、`CHECK_MODEL`（預設同 `CLAUDE_MODEL`）。每 IP 每分鐘 20 次。
啟用：把 `worker/unanswered-relay.js` 貼上覆蓋 `pingtung-unanswered` 並 Deploy（金鑰沿用 `ANTHROPIC_API_KEY`）。沒更新 Worker 之前，網頁會自動改用語意 Worker 的把關，不會出錯。
