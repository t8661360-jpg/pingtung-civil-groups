const {test}=require('node:test'),a=require('node:assert/strict'),{priorityAnswer:p}=require('./closeout-priority-answers.js');
const out=q=>p(q)?.category==='業務分流｜洽權責機關'?p(q):null;
test('公司登記事項與人民團體法人登記分開',()=>{
 a.match(out('公司變更登記要找誰')?.summary,/本國公司登記.*公司種類、所在地/);
 a.match(out('公司要怎麼辦解散登記')?.summary,/解散登記與後續清算不同.*要看解散原因/);
 a.equal(out('公司行號可以加入協會當會員要登記嗎'),null);
});
test('勞退與勞保老年給付分開轉介，不錯置年齡',()=>{
 a.match(out('勞工退休金怎麼請領')?.summary,/個人專戶和勞保老年給付不同/);
 a.match(out('勞保老年給付怎麼算')?.summary,/不能用同一公式.*不能只用一個年齡/);
 a.equal(out('勞保老年給付跟勞退新制怎麼一起領？'),null);
 a.equal(out('協會要幫受聘的總幹事提繳勞退嗎？'),null);
});
test('翻譯代辦與公文程序分開',()=>{
 a.match(out('幫我把會議紀錄翻成英文')?.title,/不代為翻譯/);
 a.match(out('幫我把會議紀錄翻成英文')?.summary,/勿把含會員個資/);
 a.equal(out('協會的會議紀錄要附中文翻譯嗎，要送縣府報備嗎？'),null);
});
test('立委的服務處聯絡資料不當作縣府電話',()=>{
 const r=out('我想查立委服務處的電話');
 a.match(r?.summary,/公.*資料.*國會辦公室與選區服務處/);
 a.match(r.refs[0].source,/\.ly\.gov\.tw/);
});
test('發票領獎和民宿員工投保直接給權責官方來源',()=>{
 const i=out('統一發票中獎怎麼領'),l=out('民宿要保勞保嗎');
 a.match(i?.refs[0].source,/etax\.nat\.gov\.tw/);
 a.match(i?.summary,/載具.*可能不同/);
 a.match(l?.summary,/普通勞保、就業保險和職災保險.*不能.*未滿五人/);
 a.match(l.refs[0].source,/bli\.gov\.tw/);
 a.equal(out('民宿遊客的公共意外責任險要投保嗎？'),null);
});
test('公共路燈、水溝清疏、不法棄置與惡臭分流',()=>{
 a.match(out('社區的路燈壞了找誰')?.summary,/燈桿編號.*鄉鎮市公所/);
 a.match(out('社區的水溝堵住了找誰')?.title,/排水溝堵塞.*公所/);
 a.match(out('我們社區的水溝很臭要陳情')?.summary,/環保機關.*只是.*堵塞.*公所/);
 a.match(out('社區巷口有人亂丟垃圾要檢舉')?.summary,/所在地環保或清潔單位/);
 a.equal(out('協會會址的水溝堵住應該找誰？'),null);
});
test('裸詞地政士提供官方業務選項，不攔地政士公會',()=>{
 a.match(out('地政士')?.summary,/縣市政府地政主管.*地政事務所/);
 a.equal(out('屏東縣地政士公會會員大會要幾個人？'),null);
});
test('舊檢查 #17 的泛問不把會員大會套用 15 日',()=>{
 const r=p('理事長不開會怎麼辦');
 a.match(r?.summary,/臨時理事會.*十五日.*臨時會員.*三十日/);
 a.match(r.steps[0][1],/不是等滿十五天再/);
 a.match(r.steps[2][1],/不是會員或幹部看到逾期就自行開會/);
 for(const q of ['理事長不召開會員大會怎麼辦','商業公會理事長不開會怎麼辦','合作社理事長不開會怎麼辦']) a.notEqual(p(q)?.category,r.category);
});
