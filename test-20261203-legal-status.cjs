const a=require('node:assert/strict'),test=require('node:test'),{route}=require('./association-legal-property.js');
test('filed association not registered in court: answer status before registration instructions',()=>{
 for(const q of ['一般協會縣府已核准立案，但沒去法院登記，可以自稱社團法人嗎，還是要再辦一次？','我們是一般協會，只有縣府的立案證明，還沒到法院，能不能在契約上寫是社團法人？還是先辦什麼？']){
  const r=route(q);a.match(r.summary,/不可以先把一般協會寫成.*縣府核准立案不等於法院法人登記/);
  a.match(r.steps.flat().join(' '),/三十日內/);
 }
});
test('specific guild statute does not assume general association registration',()=>{
 const r=route('我們商業同業公會拿到縣府立案了，還沒有法院的證書，銀行說要我們找法院先辦社團法人，商業公會是不是本來就有法人資格？');
 a.match(r.summary,/依法成立的商業同業公會本身是法人/);
 a.match(r.steps.flat().join(' '),/若確有既存法院登記/);
});
test('explicit correction to association; missing certificate is not proof no registration',()=>{
 const r=route('其實剛才講錯，我不是商業公會，是一般協會。我找不到法院登記證書，只知道縣府曾經立案，有沒有方法先查，能不能先寫法人？');
 a.match(r.summary,/不能判定有沒有法人登記/);
 a.equal(route('換新題：我只是要問一般協會統一編號到哪裡申請，不是在辦法院法人登記。'),null);
});
