'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./community-visit-privacy');
const a=route('換題，社區協會要做訪視：長者姓名、住址、聯絡電話、病史、用藥、是否獨居和照片想放共用群組，讓退休志工、尚未訓練的新人和外包廠商都看得到，然後要保險。哪些資訊可以留、要不要同意、如何限制存取，不做服務還要保留嗎？');
const docs=x=>x.steps.flat().join('');
assert.match(a.title,/不要整批貼/);
for(const re of [/第6條/,/書面同意/,/退休.{0,9}撤權/,/委託結束要依規返還/,/投保與訪視名單分開/,/第11條刪除或停止/])assert.match(docs(a),re);
const b=route('我們協會安排志工到宅關懷，想在群組讓所有人看到受訪者姓名、地址和用藥；問了同意就可以嗎？');
assert.match(b.title,/不要整批貼/);
assert.match(docs(b),/確認合法依據/);
const c=route('補充，不是打算公開，是昨晚已經把訪視資料貼群組，離隊志工還在裡面，怎麼處理？要全刪嗎？',b.visitPrivacyContext);
assert.match(c.title,/已分享/);
assert.match(docs(c),/停止轉傳/);
assert.match(docs(c),/不要在未結案或有爭議時隨意刪改/);
const e=route('更正，新人不是廠商，是志工，退出的志工還能把舊的訪視名冊留著嗎？',c.visitPrivacyContext);
assert.match(e.title,/離隊志工不應/);
assert.doesNotMatch(docs(e),/契約訂明用途/);
assert.match(docs(e),/志工離隊.{0,13}撤權/);
const f=route('等一下，我們是社區協會做送餐，廠商只負責把餐送到戶，他要看這份個案名單全套嗎，服務結束可以留嗎？');
assert.match(docs(f),/契約訂明用途/);
assert.match(docs(f),/服務終止後先核留存依據/);
for(const q of ['換題，社區共餐志工服務要保什麼意外險？','協會選舉會員名冊有姓名和聯絡電話，可以貼上網嗎？','我們協會領補助需要上傳原始成果照片和簽到簿嗎？','醫院可以把病歷公開給外包小組嗎？','協會要辦會員大會，志工服務如何記錄？']){
 assert.equal(route(q,c.visitPrivacyContext),null,q);
}
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/community-visit-privacy\.js\?v=20261201-visit-privacy/);
console.log('社區訪視個資：角色、健康資料、保險與留存分流通過');
