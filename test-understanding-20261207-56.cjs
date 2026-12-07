/* 理解把關 2026-12-07 第56輪：
   1.「好幾年都沒有開會也沒有活動，縣府會把我們撤銷，是真的嗎」被會議紀錄查核模組搶答（沒提紀錄）
      → association-meeting-record-audit.js：沒提紀錄、問撤銷／廢止／解散／會怎樣時不接，交給規則層（人民團體法第58條）
   2.「會員委託別人出席，一個人可以帶幾張委託書，委託的人也算出席人數嗎」只答出席人數
      → answer-guard compound：「也」後面有自己的主題（算出席人數）不是承接問法；問「幾張／幾位／幾次」答案沒有對應數字不算涵蓋
   3.「協會要請專職人員，薪水可以用政府補助來付嗎，還有要報縣府嗎」只答聘僱程序（兩半都沒答）
      → answer-guard understandingGuard56：背景＋兩個問題，前半去掉背景答得出來就改答前半、後半明講沒把握；兩半都答不出來就明講
   4.「幫我寫一份協會的年度工作計畫」配到「年度計畫什麼時候交」：第4輪使用者決定「已有答案的照原本回答」，本輪不改，列待確認 */
const vm=require('vm'),fs=require('fs');
const r=require('./round-fixes.js');
const audit=require('./association-meeting-record-audit.js');
let bad=0;
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const win={};const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,console};
win.window=win;vm.createContext(ctx);
try{vm.runInContext(fs.readFileSync('./answer-arbiter.js','utf8'),ctx)}catch(e){}
vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);

/* 1 好幾年沒開會會不會被撤銷：不是會議紀錄查核 */
for(const q of ['我們協會已經好幾年都沒有開會也沒有活動了，最近有人說縣府會把我們撤銷，是真的嗎','協會好幾年沒運作了，縣府會不會撤銷我們','我們協會三年都沒開會，會不會被廢止','協會很久沒開會了 會被解散嗎','協會一直沒開會，會被註銷立案嗎','我們協會好幾年沒開會，縣府會不會處分']){
  const x=audit(q);if(x&&x.title)fail(q,'不應由會議紀錄查核模組回答：'+x.title);
  const a=A(q);if(!a||!/(警告|限期改善)/.test(a.title+a.summary))fail(q,'規則層應談先警告、限期改善，實際「'+(a&&a.title)+'」');}
{ const q='我們協會好幾年沒開理事會，縣府要我們補會議紀錄，怎麼辦';const x=audit(q);if(!x||!x.title)fail(q,'對照：有提會議紀錄仍由查核模組回答'); }

/* 2 委託出席：幾張委託書＋算不算出席人數，兩半都要答 */
for(const q of ['會員委託別人出席，一個人可以帶幾張委託書，委託的人也算出席人數嗎','委託出席算出席人數嗎，一個人可以代理幾個人','受委託的人也算出席嗎，他可以代理幾位','會員委託出席，受託人可以拿幾張委託書，委託的人也算出席人數嗎','會員委託別人來開大會，受託人可以拿幾張委託書，委託出席的人也算出席人數嗎']){
  const a=A(q);let g=a;try{g=win.__compound(q,a)||a}catch(e){}
  const t=g.title+g.summary;if(!(/代理一人|最多只能代理|一人為限/.test(t)&&/簽到/.test(t)))fail(q,'應同時答代理一人為限與簽到算人數，實際「'+g.title+'」');}
{ const q='監事會也可以嗎';const a=A('理事會可以委託出席嗎');let g=null;try{g=win.__compound('理事會可以委託出席嗎，監事會也可以嗎',a)}catch(e){} if(g&&/兩件事/.test(g.title))fail(q,'對照：承接問法不應拆成兩件事'); }

/* 3 背景＋兩個問題：前半答得出來改答前半、後半明講沒把握 */
for(const q of ['協會要請專職人員，薪水可以用政府補助來付嗎，還有要報縣府嗎','協會要請專職會計，薪水可以用政府補助來付嗎，要報縣府嗎','我們協會要聘一位助理，薪水可以用政府補助付嗎，要不要報縣府','協會想請專職人員，薪資能不能用政府補助支付，還要報縣府嗎','協會打算請工作人員，薪水可以用政府補助來發嗎，要跟縣府報備嗎']){
  const a=A(q);let g=null;try{g=win.__understandingGuard56(q,a)}catch(e){fail(q,'guard56 錯誤 '+e.message);continue}
  const fin=g||a;const t=fin.title+fin.summary;
  if(!/工作津貼|不能拿縣府這項補助/.test(t)||!(/沒有把握|兩件事/.test(t)||/^補助可以付人事費/.test(fin.title)))fail(q,'應先答補助不能付固定薪水、後半明講沒把握，實際「'+fin.title+'」');}
for(const q of ['協會要請專職人員，要理事會通過嗎','協會可以請專職工作人員嗎']){ const a=A(q);const g=win.__understandingGuard56(q,a);if(g)fail(q,'對照：單一問題不應被 guard56 改動'); }

/* 4 代寫文件：已有對題答案的照原本回答（第4輪使用者決定），本輪不改；只確認沒有答案時仍導到書表下載 */
{ const g=win.__ghostwrite4('幫我寫一份協會的年度工作計畫',{title:'抱歉，這個問題難倒小屏了',summary:'x',unanswered:true});if(!g||!/沒辦法代寫/.test(g.title))fail('幫我寫一份協會的年度工作計畫','沒有答案時應導到書表下載'); }

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261207-56 失敗 '+bad)}
console.log('test-understanding-20261207-56 全部通過');
