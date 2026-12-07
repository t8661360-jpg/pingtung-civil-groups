const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-election-result-objection').route;
t('plain attending day six without in-meeting objection is not absence',()=>{
 for(const q of [
 '我是一般協會出席改選的會員，結果宣布第6天，發現當時選舉程序違反章程。我沒當場提，現在還能書面向協會異議？',
 '一般協會那場改選我有去，結果出來到現在第六天，當時沒說，現在還可以寫信給協會說投票過程不對嗎？',
 '第6天是從宣布結果算，不是從投票日算。我是一般協會會員、當天有出席、對改選程序有異議，書面該交縣府還是協會？'
 ]){const x=f(q);a.match(x.summary,/第 6 天.*仍在通常.*15 日.*書面向.*協會/,q);a.match(x.steps[1][1],/15 日內查明.*書面回覆/);}
});
t('mixed follow-up about records and actual absence have different outcomes',()=>{
 const follow=f('一般協會會員有出席改選、未當場反映，結果宣布後第六天發現選務違章。書面異議送誰、協會收件多久要書面回，逾期還不回可不能自改當選名單？');
 a.match(JSON.stringify(follow),/不能自行改寫當選名單/);
 const x=f('只更正一個條件：這場一般協會改選的會員本人並未出席，結果仍是宣布後第六天。可以和有出席的人用完全相同的第25條異議程序嗎？',follow.context);
 a.match(x.summary,/沒有出席.*不能直接套用/);
});
t('no spillover from this route to cooperative election or ordinary resolutions',()=>{
 a.equal(f('換個新題，普通合作社的現場選舉，我是有出席的社員選舉人。對主席昨天宣布的選舉結果有異議，能套沒出席的三日書面異議嗎？'),null);
 a.equal(f('一般協會理事會的普通決議程序不對，我有出席，能異議嗎？'),null);
});

t('oral first-person attendance and alleged election charter breach do not route to charter amendment',()=>{
 const q='我是一般協會這次改選有到場投票的會員，宣布結果後第六天，才發現開票過程疑似違反章程。現在還能提異議嗎？書面要交給誰？';
 for(const x of [q,'書面要交給誰？我是一般協會這次選舉有到場投票的會員，開票疑似違反章程，宣布結果後第六天還能提異議嗎？']){
  const m=f(x);a.match(m?.summary||'',/第 6 天.*15 日.*書面向.*協會/);
  a.match(JSON.stringify(m.steps),/15 日內查明.*書面回覆/);
 }
 const phone=f(q+'能只打電話嗎？');
 a.match(JSON.stringify(phone?.steps),/電話可以先詢問，不代替會後正式書面異議/);
 const absent=f('更正，這場協會改選我沒有到場投票，可以書面提出異議嗎？',phone.context);
 a.match(absent?.summary||'',/沒有出席.*不能直接套用/);
 a.equal(f('普通協會的章程修正案沒有過，我有到場投票，書面要交給誰？'),null);
});
