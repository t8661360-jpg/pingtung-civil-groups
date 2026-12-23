// 重做「邊打邊提示」的題目清單 data/suggest.json（suggest.js 用）。
// 用法：node scripts/build-suggest.mjs [已經跑好的結果.json]
//   沒有給結果檔：開本機網頁，把 scripts/site-smoke.mjs 的題目一題一題問過，記下實際出現的標題（約十五分鐘）。
//   有給結果檔（[{ q 題目, t 標題, miss 沒通過的 }]）：直接用。
// 只收：答案是對的、直接回答的、打起來短的題目。同一則答案最多留幾種問法，畫面上只會列一題。
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = require(path.join(ROOT, 'read-question.js'));
// 最常問的：排在前面（每一題都要在 CHECKS 裡，改了答案檢查才會發現）
export const TOP = `改選要準備什麼|協會多久要改選|改選完多久要報縣府|改選通知要幾天前|任期到了不改選要怎麼辦|改選要什麼時候辦|會費可以調漲嗎|會員不繳會費怎麼辦|會費可以退費嗎|會費收據要開嗎|理事長可以連任幾次|理事長辭職怎麼辦|理事長過世怎麼辦|理事長不開會怎麼辦|理事長怎麼選|理事長換人要辦什麼|理事長一任是幾年|協會怎麼解散|解散後剩下的錢怎麼辦|解散要開大會嗎|協會可以申請什麼補助|補助核銷要附什麼|補助什麼時候可以申請|申請補助要準備什麼|補助款沒用完怎麼辦|章程怎麼修改|章程範本去哪拿|章程改了多久要報縣府|修改章程要多少人同意|會址搬家要辦什麼|會址可以設在家裡嗎|怎麼成立協會|成立協會要幾個人|成立協會要多久|成立協會要多少錢|成立大會要準備什麼|成立協會要準備什麼文件|志工要保險嗎|怎麼成立志工隊|志工證怎麼申請|志工時數怎麼登記|委託書怎麼寫|一個人可以拿幾張委託書|會員大會怎麼開|會員大會通知要幾天前|會員大會要幾個人才能開|會員大會人數不夠怎麼辦|會員大會紀錄多久要報|會員大會可以用視訊開嗎|會員大會要準備什麼|理事會多久開一次|理事會通知要幾天前|理事會要幾個人才能開|理事會要準備什麼|監事可以查帳嗎|監事是做什麼的|監事會多久開一次|理事一直不來開會怎麼辦|理事辭職怎麼辦|理事可以委託別人出席嗎|怎麼加入協會|會員怎麼除名|會員想退會怎麼辦|會員名冊要寫什麼|決算什麼時候要報|預算什麼時候要編|帳冊要保存幾年|財務報表有哪些|協會要報稅嗎|協會可以開收據嗎|勸募要申請嗎|協會可以對外募款嗎|捐款收據怎麼開|捐款可以抵稅嗎|立案證書不見怎麼辦|協會怎麼申請統編|怎麼辦法人登記|協會怎麼開戶|領錢要蓋誰的章|會議紀錄怎麼寫|會議紀錄要報縣府嗎|公文怎麼寫|開會通知怎麼寫|圖記不見了怎麼辦|理事長可以領薪水嗎|總幹事是誰聘的|總幹事可以當理事嗎|選舉票怎麼做|選舉票數相同怎麼辦|選票寫錯了怎麼辦|怎麼罷免理事長|理事長不交接怎麼辦|交接要辦什麼|怎麼成立社區發展協會|社區發展協會會員資格|怎麼成立合作社|合作社多久要改選|合作社怎麼解散|怎麼成立公會|公會一定要加入嗎|公會理事長可以連任嗎|工作計畫怎麼寫|工作報告怎麼寫|年底要送什麼資料給縣府|文件要送到哪裡|可以用寄的嗎|承辦人電話幾號|理事長可以兼總幹事嗎|夫妻可以同時當理事嗎|協會可以辦旅遊嗎|辦活動要保險嗎|協會可以賣東西嗎|會員可以查帳嗎|會員資格怎麼訂|會員沒來開會可以除名嗎|新任理事長要做什麼|理事長可以請代理人嗎|理事長生病怎麼辦|協會可以改名嗎|協會名稱可以重複嗎|協會的錢可以借給別人嗎|協會可以請會計嗎|協會可以買車嗎|立案後要做什麼|協會很久沒開會怎麼辦|會員不來開會怎麼辦|臨時會員大會怎麼開|常務理事怎麼選|候補理事什麼時候遞補|理監事可以領車馬費嗎|副理事長怎麼選|名譽理事長有投票權嗎|顧問可以投票嗎|外國人可以當會員嗎|未成年可以當會員嗎|公務員可以當理事長嗎|村長可以當理事長嗎|開會可以錄音嗎|會議紀錄要保存多久|送件要親自去嗎|送件多久會收到回覆|文件可以郵寄嗎|什麼是人民團體|什麼是立案|什麼是社區發展協會|議程要寫哪些東西|提案要怎麼寫|會員有什麼權利|理事會可以決定哪些事|捐款收據要寫什麼|會員大會時間要排多久|個資要怎麼保管`.split('|');
const src = fs.readFileSync(path.join(ROOT, 'scripts/site-smoke.mjs'), 'utf8'), at = src.indexOf('const CHECKS = [');
const CHECKS = Function(src.slice(at, src.indexOf('\n];', at) + 3).replace('const CHECKS =', 'return'))();
const strip = s => String(s).replace(/[?？。!！]+$/, '').trim();
// 標題是反問、找不到、打招呼、名冊資料的不收
const BAD = /難倒|是不是要問|想先確認|分開回答|查無|名冊$|^抱歉|不是這個櫃檯|不客氣|我是小屏|^\d|^您問|的電話$|暫時無法|^承辦|公開團體名冊|^先分|^想問的是|小屏聽|哪一種|對承辦人員|^要換人做|^好的|^沒關係|請您先/;
// 口語、錯字、注音、簡體字、帶人名或數字的不收
const ODD = /[喔啊啦齁哩ㄟ欸耶咧蛤ㄅ-ㄩ]|小屏|你們?(?!好)|阮|按怎|會使|敢|QQ|謝謝|在嗎|哈囉|承辦.{0,4}誰|洪|林|陳|李|王(?!爺)|XX|ＸＸ|○/;
const SIMP = /[们这费报给吗变证书产协议选举务帐财项应该说请问么时间过还从对动场区乡镇县钱银资讯网络线电话号]/;
const RISKY = /有限公司|補教|里長選|農會|漁會|政黨|管委會|離婚|車禍|毒|賭|自殺|性騷|打人|死/;
export function choose(results) {
  const byT = new Map(), title = new Map(results.map(x => [strip(x.q), x]));
  const miss = TOP.filter(q => !title.has(q) || (title.get(q).miss || []).length || /難倒|查無/.test(title.get(q).t)); if (miss.length) throw new Error('最常問的題目沒有通過檢查：' + miss.join('、'));
  const T = new Set(TOP), add = (q, t, top) => { if (!byT.has(t)) byT.set(t, []); byT.get(t).push([q, top]); };
  for (const q of TOP) add(q, title.get(q).t, 1);
  const seen = new Set();
  for (const { q, t, miss: m } of results) {
    const s = strip(q); if (seen.has(s)) continue; seen.add(s); // 檢查清單裡有的題目出現不只一次
    if (T.has(s) || !t || (m || []).length || BAD.test(t) || s.length < 5 || s.length > 22) continue;
    if (/[，,、；;？?。!！\s「」]/.test(s) || /\d{2,}|\d人|\d個人/.test(s) || ODD.test(s) || SIMP.test(s) || RISKY.test(s)) continue;
    if (!/[嗎呢]$|怎麼|如何|什麼|哪|多久|多少|幾|誰|可以|要不要|能不能|差|辦|寫|補|嗎/.test(s)) continue;
    const r = R.read(s); if (r.fixes.length) continue;
    add(s, t, 0);
  }
  const rows = []; let id = 0;
  for (const l of byT.values()) { const top = l.filter(x => x[1]), rest = l.filter(x => !x[1]).sort((a, b) => a[0].length - b[0].length).slice(0, 5); for (const [q, x] of [...top, ...rest]) rows.push(x ? [q, id, 1] : [q, id]); id++; }
  return rows;
}
async function askAll() {
  const { chromium } = require('playwright');
  const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage(); await p.route(/workers\.dev|googleapis|gstatic|huggingface|jsdelivr/, r => r.abort());
  await p.goto('http://localhost:' + srv.address().port + '/index.html?roam=0'); await p.waitForFunction(() => typeof KB !== 'undefined' && KB.length > 0 && window.keywordQuestions && keywordQuestions().length > 0, null, { timeout: 90000 });
  const out = [];
  for (const [q, want] of CHECKS) out.push(await p.evaluate(async ([q, want]) => { const S = ms => new Promise(z => setTimeout(z, ms)), B = document.querySelector('#board'); B.innerHTML = ''; document.querySelector('#q').value = q; document.querySelector('#askform').requestSubmit(); let last = '', same = 0; const t0 = performance.now(); while (performance.now() - t0 < 9000) { await S(16); const t = (B.querySelector('.atitle') || {}).textContent || ''; if (t && t === last && !(typeof busy !== 'undefined' && busy)) same++; else same = 0; last = t; if (same >= 4) break; } return { q, t: last, miss: (Array.isArray(want) ? want : [want]).filter(w => !B.innerText.includes(w)) }; }, [q, want]));
  await b.close(); srv.close(); return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rows = choose(process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : await askAll()), s = JSON.stringify({ v: 1, rows });
  fs.writeFileSync(path.join(ROOT, 'data/suggest.json'), s); console.log('題目', rows.length, '答案', new Set(rows.map(x => x[1])).size, '大小', s.length);
}
