/* 理解把關 2026-12-07 第64輪：
   1.「監事主席是不是一定要每次理事會都來」出選單；「監事一定要出席理事會嗎」被「理事、監事要親自出席理事會、監事會」搶答；「監事會召集人一定要來理事會嗎」被「監事會可以不設召集人嗎」搶答
      → round-fixes 新增 supAttendBoard64（只問監事要不要出席／來理事會），親自出席、召集人兩則遇到它不接，交給「監事要不要出席理事會：要看章程」
   2.「協會成立要幾個人才能申請」出選單 → normalizeQuestion 的「成立要幾個人」句型補「才能申請／立案／登記／送件」
   3.「我是農業合作社社員，也想當協會理事」被當成團體名稱查名冊（查無符合資料）→ index.html specificName 排除「也想當／還想兼／又想參加」
   4.「協會辦活動收費，收入要不要繳稅，要開發票嗎」被捐款／費用分辨那一則搶答 → event-fees-and-fundraising 遇繳稅、發票（且沒提捐款、收據）不接
   5.「公會會員退出後還要繳欠的會費嗎，可以除名嗎」被商業公會欠費處分／先分清團體搶答 → round-fixes 公會欠費、feeDeferral（一般協會）不接退會後、公會；dues-voting-status 退會後不接；answer-guard 新增 exitedDues64 */
const fs=require('fs');
const r=require('./round-fixes.js');
const ev=require('./event-fees-and-fundraising.js');
const dv=require('./association-dues-voting-status.js');
let bad=0;
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const T=q=>{const a=r.verifiedRoundAnswer(r.normalizeQuestion(q),{});return (a&&a.title)||''};

/* 1 監事出席理事會 */
for(const q of ['監事主席是不是一定要每次理事會都來','監事一定要出席理事會嗎','監事會召集人一定要來理事會嗎','常務監事每次理事會都要到嗎','監事需不需要去理事會','監事可以不來理事會嗎']){
  if(!/^監事要不要出席理事會/.test(T(q)))fail(q,'應答監事要不要出席理事會，實際「'+T(q)+'」');}
for(const q of ['理事一定要出席理事會嗎','監事一定要出席監事會嗎','理監事一定要親自出席嗎']){
  if(!/要親自出席理事會、監事會/.test(T(q)))fail(q,'對照：仍答親自出席，實際「'+T(q)+'」');}
for(const q of ['監事會可以不設召集人嗎','監事會召集人一定要設嗎']){
  if(!/監事會可以不設召集人嗎/.test(T(q)))fail(q,'對照：仍答召集人，實際「'+T(q)+'」');}

/* 2 成立要幾個人才能申請 */
for(const q of ['協會成立要幾個人才能申請','社團成立要幾個人才能立案','協會成立要幾個人才可以申請','協會成立要多少人才能登記','我們協會成立要幾個人才能送件']){
  if(r.normalizeQuestion(q)!=='成立協會要幾個發起人'&&!/發起人要30人以上/.test(T(q)))fail(q,'應正規化成「成立協會要幾個發起人」或答發起人30人，實際「'+r.normalizeQuestion(q)+'」');}

/* 3 specificName：也想當 */
{ const h=fs.readFileSync('./index.html','utf8');
  if(!/\(也\|還\|又\|另外\)\?\(想\|要\|打算\|準備\|可以\|能\)\(當\|做\|擔任\|兼\|兼任\|參加\|加入\|去當\)/.test(h))fail('index.html','specificName 缺「也想當」排除'); }

/* 4 活動收費繳稅、發票 */
for(const q of ['協會想要辦活動收費，收入要不要繳稅，要開發票嗎','協會辦活動收費要開統一發票嗎','社團辦活動收報名費要繳營業稅嗎','協會賣商品收錢要開發票嗎','協會辦活動收費要辦稅籍登記嗎']){
  if(ev.route(q))fail(q,'活動收費分辨不應接稅務、發票題，實際「'+ev.route(q).title+'」');}
for(const q of ['協會辦活動收報名費可以開捐款收據嗎']){ if(!ev.route(q))fail(q,'對照：收報名費開捐款收據仍由活動收費分辨回答'); }

/* 5 退會後欠費 */
for(const q of ['公會會員退出後還要繳欠的會費嗎，可以除名嗎','公會會員退出後還要繳欠的會費嗎','商業公會會員退會了欠的會費要追嗎','公會會員退會後欠繳會費還要不要繳','公會會員退出以後欠費可以除名嗎']){
  const t=T(q); if(/滿3個月勸告|法規沒有規定後果/.test(t))fail(q,'不應答欠費處分，實際「'+t+'」');
  const d=dv.route(q); if(d)fail(q,'dues-voting 不應接，實際「'+d.title+'」'); }
if(!/滿3個月勸告/.test(T('公會會員欠會費怎麼辦')))fail('公會會員欠會費怎麼辦','對照：仍答商業公會欠費處分');
if(!/法規沒有規定後果/.test(T('協會會員不繳會費怎麼辦')))fail('協會會員不繳會費怎麼辦','對照：仍答一般協會');
{ const g=fs.readFileSync('./answer-guard.js','utf8');
  const m=g.match(/  function exitedDues64[\s\S]*?\n  \}\n/);if(!m)throw new Error('answer-guard.js 缺 exitedDues64');
  const NFK=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'').replace(/臺/g,'台');
  const similar=()=>[];const menu2=()=>({title:'您是不是要問以下相關的問題？',guarded:true});
  const f=eval('(()=>{'+m[0]+';return exitedDues64})()');
  for(const [q,title] of [['公會會員退出後還要繳欠的會費嗎','會費怎麼收'],['公會會員退出以後欠費可以除名嗎','會員除名：須經會員大會出席三分之二以上同意'],['會員退會了以後欠的年費要繳嗎','會費怎麼收'],['退出協會後欠的會費還要繳嗎','會員不繳會費：法規沒有規定後果'],['公會會員退會後積欠會費要追討嗎','會費怎麼收']]){
    const x=f(q,{title});if(!x||!x.guarded)fail(q,'應出選單');}
  for(const [q,title] of [['會員退會後欠的會費還要繳嗎','退會或除名前欠的會費還要不要繳：法規沒有明文'],['公會會員欠會費怎麼辦','會費怎麼收'],['退會後會費可以退還嗎','會費怎麼收']])
    if(f(q,{title}))fail(q,'對照：不應攔'); }

if(bad)throw new Error('第64輪理解把關測試失敗 '+bad+' 項');
console.log('test-understanding-20261207-64 全部通過');
