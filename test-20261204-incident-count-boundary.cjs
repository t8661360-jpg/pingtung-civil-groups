const {test}=require('node:test'),a=require('node:assert/strict');
const {route:r,incidentRecordThreshold:p}=require('./meeting-data-incident');
const intro='我們是屏東縣府立案的協會，名冊寄錯給別人，要怎麼辦？';
const route=q=>r(q,r(intro).dataIncidentContext);
test('apply a genuine below/at 1000 count to the first answer, not just recite rules',()=>{
 const lo=route('那查出還不到1,000筆，需要通知本人嗎？');
 a.match(lo.summary,/不到 1,000 筆.*未達.*查明後仍要適當通知/);
 a.doesNotMatch(lo.summary,/已達門檻/);
 const hi=r('我們是屏東縣府立案的協會，名冊寄錯人，只有1,000筆，要通知本人和主管機關嗎？');
 a.match(hi.summary,/確認 1,000 筆，已達門檻.*發現後 72 小時.*仍要適當通知/);
 a.match(route('更正，已確認是999筆，需要通知本人嗎？').summary,/999 筆.*未達/);
 a.match(route('補充，這回只有一千筆，真的要通知嗎？').summary,/1,000 筆，已達門檻/);
});
test('count records in this accident, not normal holdings or person headcount',()=>{
 a.deepEqual(p('平時存有5,000筆，這次確認只外洩999筆'),{tier:'below',count:999});
 a.deepEqual(p('同一批有900人，估計1,000筆，還在清點'),{tier:'unknown',count:null});
 a.deepEqual(p('同一批有900人，確認1,000筆'),{tier:'over',count:1000});
 for(const q of ['有950到1100筆','確認有1000人而不是資料筆數','有1,000筆還是不確定','有1,000筆、另外有999筆'])a.equal(p(q).tier,'unknown',q);
 a.equal(r('換題，我想看理事會決算，向誰申請？',r(intro).dataIncidentContext),null);
 const no=r('更正，還沒寄出，名冊尚未對外開放。',r(intro).dataIncidentContext);
 a.match(no.summary,/尚未寄出/);a.doesNotMatch(no.summary,/已達門檻|查明後仍要/);
});

test('a partial count below 1000 cannot close the reporting assessment',()=>{
 for(const q of [
  '不是全部只有999筆的確定案件：目前只確定999筆，轉寄範圍還在查',
  '確認為999筆，轉傳總數尚未查清',
  '先對到999筆，後面還有多少筆連外不清楚',
  '目前僅確認有八百筆'
 ]) a.deepEqual(p(q),{tier:'unknown',count:null},q);
 a.deepEqual(p('確認這次合計999筆，沒有外部轉寄'),{tier:'below',count:999});
 a.deepEqual(p('查到至少1,000筆，轉寄範圍還在查'),{tier:'over',count:null});
 const live=r(intro.replace('要怎麼辦？','目前只確定999筆，轉寄範圍還在查。要怎麼辦？'));
 a.doesNotMatch(live.summary,/999 筆.*未達/);
 a.match(JSON.stringify(live.steps),/立即清點.*不要等事情處理完/);
});
