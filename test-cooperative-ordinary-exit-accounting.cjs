const test=require('node:test'),a=require('node:assert/strict'),{ordinaryExitWithAccounting:f}=require('./cooperative-exit-chair-share-timing.js');
test('explicitly negated co-op dissolution does not hide an ordinary individual exit',()=>{
 for(const q of [
  '普通合作社想退社，不是合作社要解散。社員自願退出，要幾個月前送書面、是不是一送就生效、已繳股金可拿來抵欠款嗎？',
  '換一個，不是協會，是普通合作社社員下個年度想自願退出。要提前多久申請、申請日算出社嗎、沒生效還可不可以投票、股金何時才清算、可否直接拿股金抵欠合作社的錢？'
 ]){
  const r=f(q);a.ok(r,q);a.match(r.summary,/不是一送申請就退社.*三個月前.*不能直接抵欠款/);
  a.match(JSON.stringify(r.steps),/六個月.*一年.*第30條.*年度終了.*第18條/);
 }
});
test('ordinary stock calculation remains distinct from voting qualification',()=>{
 const r=f('一般合作社要繼續營業，是社員自己要退出。退社生效日原則、書面期限、章程可不可以拉長、股金按哪時的財產算、退社前還能去社員大會投票嗎？');
 a.ok(r);a.match(JSON.stringify(r.steps),/資格才可投票.*年度終了/);
});
test('genuine dissolution and special institutions stay out of the new route',()=>{
 for(const q of [
 '普通合作社確定已決議解散，有些社員原本自願退社、欲領股金，清算人何時可清償債務？',
 '普通合作社社員不是全社解散，但我們後來已依法清算，社員自願退社、提前書面與退股怎麼辦？',
 '不是普通合作社，是信用合作社。自願退社，要幾個月前書面、股金能抵債嗎？',
 '一般協會會員自願退出，書面申請和會費怎麼退？'
 ])a.equal(f(q),null,q);
});
