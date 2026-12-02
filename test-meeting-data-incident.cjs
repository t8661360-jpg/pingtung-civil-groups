const assert=require('node:assert/strict'),{route}=require('./meeting-data-incident');
const q=["我們協會誤把整份會員名單寄給沒有委任的廠商，裡面有電話和住址。現在要先請他刪除、通知會員，還是做通報？","更正，沒有寄出去，只是理事會要求開放雲端連結給會員查閱選舉名冊，其中夾有簽名、身分證和繳費。哪些欄可以看、誰可下載、連結要怎麼關、要不要登記查閱？","換題：普通合作社和我們協會都是接到主管機關正式公文要查資料，但合作社同時有債權人要求抄名簿。該給哪個範圍、留什麼交付紀錄、可不可以用同一個公開連結？","不是主管機關索取，是一般協會失手把全體會員住址、手機、捐款及未繳會費放到公開連結，理事不願下架、委任的會計師還在下載，媒體問、成員要更正和刪除、縣府查帳。先阻斷什麼、留證範圍、查明後怎麼通知、誰能要求查閱、會計師能不能留、報主管機關還是報警、公開澄清、後續如何存檔？","補充：清點確認1000筆，還在查誰打開，應該從確認的時間算還是發現？","更正，確定有800筆，不是1000筆，還需要通知會員嗎？",{"q":"協會的會員名單在雲端，我不確定是否公開給外人，該通報嗎？","choose":"已經外流／誤寄"},{"q":"協會的會員名單在雲端，我不確定是否公開給外人，該通報嗎？","choose":"尚未送出／仍在規劃"},"換題：一般協會會員住址變更要通知承辦嗎？","協會捐款要改用途，正式勸募已拿到許可，理事會決議就好嗎？","普通合作社社員大會決議買器材，已當場提異議，要找誰？","合作社和協會的簽到簿依法查閱跟網站公告有什麼差別？"];
const p=[];
for(const i of [0,1,3,4,5]){p[i]=route(q[i],p[i-1]?.dataIncidentContext);assert(p[i],q[i]);}
assert.match(p[0].summary,/阻止資料繼續流出去/);
assert.match(p[0].steps[0][1],/查明後/);
assert.match(p[1].summary,/確實尚未寄出/);
assert.match(p[1].steps[0][1],/聯絡電話及地址.*身分證影本/);
assert.match(p[3].steps[2][1],/會計師.*不能沿用公開連結/);
assert.match(p[4].steps[1][1],/1,000 筆以上.*發現起 72 小時.*1000 筆已達/);
assert.match(p[5].steps[1][1],/800 筆.*未達.*仍要查明/);
const u=route(q[6].q);assert.equal(u.choices.length,2);
assert.match(route(u.choices[0].question,u.dataIncidentContext).summary,/阻止資料繼續流出去/);
assert.match(route(u.choices[1].question,u.dataIncidentContext).summary,/確實尚未寄出/);
for(const i of [2,8,9,10,11]) assert.equal(route(q[i],p[3].dataIncidentContext),null,q[i]);
assert.match(route('更正，不是1000筆，實際有800筆要通知嗎？',p[3].dataIncidentContext).steps[1][1],/800 筆.*未達/);
assert.doesNotMatch(route('一般協會的個資可能外洩800到1200筆，該通知嗎？').steps[1][1],/您提供的/);
assert.match(route('協會會員資料已誤傳出去，不是1000筆，確認只有800筆，還要通知嗎？').steps[1][1],/800 筆.*未達/);
console.log('incident timing, notice versus report, pending sharing and controls passed');
{
 const p=require('./meeting-data-incident').route;
 const qs=["我們剛才說名冊傳錯，更正，其實只把通知轉給外人，電話名冊還在草稿。要不要打給所有會員通報外洩？","協會把開會通知寄錯收件人了，但通知只有時間地點，會員電話名冊還沒寄。是否應當通報所有會員？","我們協會的簽到表還沒送，但誤發了含電話的通知附件給非會員。要分別處理哪兩件？","我們是協會，剛查出寄錯的只有寫日期和會址的通知，原電話名冊確定未寄。但群組有個名冊連結、只允許承辦登入，無人點閱。要叫人不要轉、改權限、發更正、通報或保存什麼？","這是協會的名冊連結，把網址貼到外部群組，但不確定外部帳號能不能打開。怎麼辦？","更正，原本以為只寄會議通知，名冊還在草稿，但我們另外把含全員電話的通知附件轉給外人。這要怎麼辦？","更正，只有電話草稿沒送，已發的只有日期和地點，這樣還算資料外流嗎？","協會確認真的誤寄會員名冊到陌生人信箱，約1500筆，怎麼處理？","只是請問依個資法要真的發生外流才通報嗎？我們團體並未寄任何資料。","會員大會通知已發但日期寫錯，名冊沒有提到，怎樣更正會議日期？"];
 for(const i of [0,1,3,6]){
  const v=p(qs[i]); require('node:assert/strict').match(v?.title||'',/不等於名冊外洩/);
 }
 for(const i of [2,5]){
  const v=p(qs[i]); require('node:assert/strict').match(v?.title||'',/有個資的附件已外傳/);
 }
 const check=p(qs[4]);
 require('node:assert/strict').equal(check?.choices?.length,2);
 require('node:assert/strict').equal(p('櫃檯確認名冊事故:no',check.dataIncidentContext).dataIncidentContext.mode,'no');
 require('node:assert/strict').equal(p('櫃檯確認名冊事故:yes',check.dataIncidentContext).dataIncidentContext.mode,'yes');
 require('node:assert/strict').equal(p(qs[7]).dataIncidentContext.mode,'yes');
 require('node:assert/strict').equal(p(qs[9]),null);
 require('node:assert/strict').notEqual(p('我們協會簽到表還沒送，若另外把含會員電話的通知附件傳給外人，會有問題嗎？')?.questionState.focus,'cross-meeting-notice-privacy');
}
