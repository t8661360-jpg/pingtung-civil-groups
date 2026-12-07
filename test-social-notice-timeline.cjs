const {test}=require('node:test');
const assert=require('node:assert/strict');
const {socialNoticeTimeline}=require('./association-notice-dispatch-delivery.js');
const answer=(q,c)=>{const a=socialNoticeTimeline(q,c);assert.ok(a,q);return a};
const section=(a,n)=>a.steps.find(x=>x[0]===n)?.[1]??'';
const mix='同一個普通協會兩場不同：不緊急的會員大會十五天前按章程寄出、十四天前收到；緊急事故臨時理事會一天前寄出但沒確認送達。各自能不能認定通知期間到了？';
test('普通通知依發出日；不僅因晚收而逾期，有效與否另核',()=>{
 for(const q of ['一般協會的會員大會不是緊急會，十五天前已按章程用掛號寄給大家，十四天前才收到，會不會因為晚收到就違規？','我們是社會團體，大會不是急著開，照會裡訂好的方式十五日前發出開會通知，晚一天信才拿到，十五天是算寄的還是收的？']){
  const a=answer(q),s=section(a,'會員（代表）大會');assert.match(s,/15 日發出.+符合一般期限.+不能僅因較晚收到/);
  assert.match(a.summary,/不逕認定會議或決議有效、無效/);
  assert.ok(a.refs.some(r=>r.source.includes('gazette2.nat.gov.tw')));
 }
});
test('確認前不要把緊急寄出當成送達，僅更新被更正的場次',()=>{
 const a=answer(mix),p=a.socialNoticeTimelineContext;
 assert.match(section(a,'理事會'),/光寄出不夠.+不能確認/);
 const b=answer('只更正緊急臨時理事會：開會前一天確定送達，會員大會那邊沒改。各自怎麼判斷？',p);
 assert.deepEqual(b.socialNoticeTimelineContext.states.assembly,p.states.assembly);
 assert.match(section(b,'理事會'),/可用緊急通知例外/);
 const c=answer('只更正理事會：是否有緊急事故還沒核實，其他不變。',b.socialNoticeTimelineContext);
 assert.match(section(c,'理事會'),/先確認是否確有緊急事故/);
 assert.equal(socialNoticeTimeline('新題：普通合作社社員大會何時通知？',b.socialNoticeTimelineContext),null);
});
test('非緊急七日，送達日期不能反推出是否及時發出',()=>{
 const a=answer('一般協會不緊急的理事會通知只提前六天送到；會員大會通知提前十五天有送到。分開回答夠不夠。');
 assert.match(section(a,'理事會'),/請確認實際何時發出/);
 assert.match(section(a,'會員（代表）大會'),/已送達.+並未晚於一般期限/);
});
test('四種會議與已閉會紀錄完全分列',()=>{
 const a=answer('同一普通協會請分十件：大會非緊急提前十五日寄出十四日收到，理事會非緊急七日前寄出六日收到，監事會非急只提前六天寄，臨時聯席會確因緊急事故前一日先寄但還沒確認實際送達；各四場規則及結果，加上晚一天收到是否直接無效，以及上月已閉會會員大會會議紀錄多久送。');
 assert.match(section(a,'理事會'),/7 日發出.+符合一般期限/);
 assert.match(section(a,'監事會'),/6 日才發出.+未達一般 7 日/);
 assert.match(section(a,'理監事聯席會'),/不能確認會前一日已送達/);
 assert.match(section(a,'已閉會的會員（代表）大會紀錄'),/實際閉會起 30 日/);
});
test('不攔截不同團體、改選、退信、收件公文、書面連署',()=>{
 for(const q of ['縣商業會理事會和會員大會是不是都提前十五天寄出通知、幾天送達？','一般協會更正章程要求理事會開會公文何時送達？','一般協會會員大會15天前寄出通知，用電子信箱退信，可以不補寄嗎？','理事過半書面連署送達理事長後15天要開會嗎？','一般協會理事會送達日跟補助決算期限是否相同？','一般協會15天前寄出會員大會改選通知，若沒收到大會可以選舉嗎？'])assert.equal(socialNoticeTimeline(q),null,q);
});
test('明確換新題清空舊案，不略過新題的虛擬資產登記分流',()=>{
 const v=require('./virtual-asset-registration.js');
 const a=v('換新題：我們是提供虛擬資產託管的業者，專門替別人保管比特幣。縣商業會可以取代要加入的公會嗎？',{scope:'virtual-asset-registration',states:{乙:'software'}});
 assert.match(a.steps[0][1],/金管會.+全國性.+不能取代/);
 assert.deepEqual(a.virtualAssetRegistrationContext.states,{'你問的業務':'service'});
 assert.equal(v('換題：普通公司不涉虛擬資產，屏東已經有對應公會，要入會嗎？',a.virtualAssetRegistrationContext),null);
 assert.equal(v('換題：',a.virtualAssetRegistrationContext),null);
});
test('明確否定某會議類型先讓原有的更正路由處理',()=>{
 assert.equal(socialNoticeTimeline('一般協會，不是會員大會，是理事會通知。提前七日寄出、六日收到合格嗎？'),null);
});

test('更正句首非緊急、只有寄出時，不帶用前輪的送達或一日例外',()=>{
 const first=answer('換題：普通協會臨時會員大會是因緊急事故而召集，通知確實開會前一日送達，而不是寄出還沒到。可以適用例外嗎？').socialNoticeTimelineContext;
 for(const q of [
  '更正，這不是緊急事故，還是一般協會的臨時會員大會，只有開會前一日把通知寄出。是不是臨時就可一日通知？',
  '補充，沒有緊急事故，我們會員大會只有開會前一天把開會單寄出。這樣可以嗎？',
  '更正，臨時會員大會不緊急，只是開會前一天寄出通知。可以嗎？'
 ]){
  const next=answer(q,first);
  assert.match(section(next,'會員（代表）大會'),/會前 1 日才發出，未達一般 15 日通知期/);
  assert.equal(next.socialNoticeTimelineContext.states.assembly.received,null);
  assert.equal(next.socialNoticeTimelineContext.states.assembly.confirmed,false);
 }
});
