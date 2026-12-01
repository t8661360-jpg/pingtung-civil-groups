const assert=require('node:assert/strict');
const answer=require('./association-chair-filing.js');
for(const q of ['新當選的理事長要送哪些資料？','選出新理事長要報什麼資料','選完理事長要報備什麼','協會補選理事長要交哪些文件？']){
 const a=answer(q); assert.match(a?.title??'',/30日內報異動.*理事會互選紀錄/,q);
 assert.match(a.summary,/如果這次也召開了改選理監事的會員大會/);
 assert.match(a.summary,/簡歷冊或名冊有異動/);
 assert(a.actions.some(x=>x.sub==='改選'));
 assert(a.statutes.some(x=>x.title==='人民團體法第54條'));
}
for(const q of ['理事長當選證明書怎麼拿','協會理監事改選後要報哪些資料','合作社選出新理事長要報什麼資料','職業公會新任理事長要報什麼資料','新任理事長要送法院哪些資料','新任理事長要交接哪些文件']){
 assert.equal(answer(q),null,q);
}
console.log('association-chair-filing ok');
{
  const check=require('node:assert/strict');
  const f=require('./association-chair-filing.js').electionFilingCorrection;
  const cases=[
  "一般協會改選理監事的簡歷冊被要求補章戳，公告的人選沒問題。這代表要重選，還是只在函上日期以前補？",
  "不是只有補件，縣府說有一名理事當選前尚未入會，想問需要保留何種選票和紀錄，以及可不可以從原候補名單拿一位直接補正？",
  "一般協會會員大會選出新理事，通知簡歷冊欠職員簽字、上面沒說不予核備，也沒有爭議，要先補件還是重選？補正截止怎麼看？",
  "一般協會選任職員簡歷冊送縣府後收到補正，通知上說缺簽到影本，不是投票違法，是否應再開會改選，30日從哪時算？",
  "一般協會重新改選完，剛收的是選任職員資料補件通知，欠一頁，不是選舉有違法。能等回函後才補大會紀錄嗎？",
  "換個問題，商業同業公會理監事改選新人在等補件，原候補要不要出席？",
  "一般協會收到縣府正式駁回不予核備的函，有救濟教示，問何時提訴願，不是缺件通知。",
  "新題，合作社理監事改選，資料送出後缺簽到影本，是否重選？",
  "一般協會只問改選理監事要提早多久通知，沒有問報件。",
  "我們一般協會提報章程修改，缺章戳，如何補件，你不用答理監事當選。",
  "一般協會現任會員想現場查閱決議，不要任何人的地址或名冊。",
  "我是一般協會，縣府已正式以選舉違法撤銷理監事決議，還在想能否就任。",
  "一般協會想知道新理事長當選後報哪些資料、要附哪些文件？"
];
  let context;
  const got=cases.map(q=>{const r=f(q,context);context=r?.administrativeReliefContext;return r});
  for(const i of [0,2,3,4]){
    check.match(got[i]?.title,/不當然重選/);
    check.match(got[i].steps[1][1],/名冊發生異動.*三十日.*實際閉會起三十日/);
  }
  check.match(got[1]?.summary,/不要自行刪改原當選公告.*封存/);
  check.match(got[1].steps[1][1],/宣布之日起十五日.*收受後十五日/);
  for(const r of got.slice(5))check.equal(r,null);
  check.equal(f(cases[1],null),null);
}
