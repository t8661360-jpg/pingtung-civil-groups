const assert=require('node:assert/strict');
const {route}=require('./meeting-data-incident');
const mixed='更正是協會監事要查，還有民眾要政府公開受益人名單，兩邊都可給整份資料嗎？個資外洩真的發生才通報嗎？';
const oral='協會如果有個資外流才要通報嗎？監事要查受益人名單，縣府也被人要求公開受益人名單，能給整份嗎？';
for(const q of [mixed,oral,'普通合作社沒有發生個資事故就要通報嗎？']){
 const a=route(q);assert.equal(a.dataIncidentContext.mode,'policy',q);assert.match(a.summary,/不會啟動/);assert.match(JSON.stringify(a.steps),/1,000.*72/);assert.doesNotMatch(a.summary,/先阻止資料繼續/);
 if(q!== '普通合作社沒有發生個資事故就要通報嗎？'){assert.match(JSON.stringify(a.steps),/監事會.*必要欄位/);assert.match(JSON.stringify(a.steps),/先.*公開|政府申請/);assert.equal(a.steps.length,3);}
}
const real='協會昨晚已經把1200筆會員個資誤寄給外部公司，個資外洩真的發生才通報嗎？';
const confirmed=route(real);assert.equal(confirmed.dataIncidentContext.mode,'yes');assert.match(JSON.stringify(confirmed.steps),/1200 筆已達/);
assert.equal(route('更正，還沒寄出，連結也沒公開，可以先分享給全體會員嗎？',confirmed.dataIncidentContext).dataIncidentContext.mode,'no');
const uncertain=route('協會個資有可能已外流，不確定有人下載，個資外洩真的發生才通報嗎？');
assert.equal(uncertain.dataIncidentContext.mode,'ask');assert.equal(uncertain.choices.length,2);
for(const [i,m] of ['yes','no'].entries()){assert.equal(route(uncertain.choices[i].question,uncertain.dataIncidentContext).dataIncidentContext.mode,m);}
assert.equal(route('換題，我們協會下個月要改選理事長，先做什麼？',uncertain.dataIncidentContext),null);
assert.equal(route('信用合作社的客戶資料如果外洩要通報嗎？'),null);
