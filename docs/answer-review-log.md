# 答案複核測試版 進度紀錄

## 2026-12-08 第 1 次
分支 test/answer-review。**未上線、未部署、尚未接上 AI。**

做了：
- worker/unanswered-relay.js 新增 POST /review（回 ok／partial／no／skip）。需 REVIEW_ENABLED=1、ANTHROPIC_API_KEY、RATE 才呼叫；每日上限 REVIEW_DAILY（預設 100）、每 IP 每分鐘 5 次；個資遮罩。
- answer-review.js：no 改成請民眾換個問法／洽承辦；partial 加提醒；失敗、逾時、skip 維持原回覆。
- index.html 新增 meta ai-review-endpoint（空白＝停用）。
- 重點考題 docs/answer-review-questions.json（含 1 題民眾答錯回報）。

測了（模擬回應）：test-answer-review.cjs；瀏覽器 off／ok／partial／no／fail 五種流程。

沒測：AI 判斷準確度、誤擋率、實際用量與費用、KV 計數在同時多人時的精確度。

待辦：
- 讓使用者能在不影響民眾的情況下實測（Worker 只接受 github.io 來源，測試分支沒有網頁可開）。
- 接上 AI 後用考題比較誤擋與漏擋。

## 2026-12-08 第 2 次：測試開關
- 只有網址帶 ?review=1 才啟用；畫面顯示「測試模式｜AI 判斷」。meta 已填 Worker 網址。
- 送出欄位改為 question，舊版 Worker 只回 400，不會開 Issue（取代上面的部署順序限制）。
- 知道網址參數的人都能使用，靠每日上限控管用量。尚未併入 main。

## Cloudflare 設定（實測前，需使用者操作）
1. Workers & Pages → pingtung-unanswered → 先把目前程式複製備份。
2. 確認有 KV 綁定 RATE、Secret ANTHROPIC_API_KEY（不要貼到聊天）。
3. 貼上本分支 worker/unanswered-relay.js → Deploy。
4. 新增變數 REVIEW_ENABLED=1、REVIEW_DAILY=50。
順序：一定先部署 Worker，再填網頁的 meta；舊版 Worker 沒有 /review，會把呼叫當成無法回答回報而開 Issue。
