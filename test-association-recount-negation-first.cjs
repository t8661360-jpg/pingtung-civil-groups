const {liveAssemblyMotion:ask}=require('./association-live-quorum-recount.js');
const assert=require('node:assert/strict');
const test=require('node:test');
const input=[
 '一般協會會員大會應到100人，動議正式表決通過，依法點完有效在場50個。可以繼續嗎？',
 '一般協會開大會，一百個人應該來，清查那案正式投票過了，現場點過剩五十。這個還要開下去嗎？',
 '不是私下估。正式有效出席就是50，而且正式清查動議有通過、現場也做完了。一般協會會員大會應到100，這可以再開嗎？',
 '一般協會的大會原本100名應到，大家有把清查動議投過，正式數這時現場50人，不是私下估。下一案投票不投？實際閉會的紀錄什麼時候要報？'
];
test('affirmative completed recount stays affirmative in direct, colloquial and negated-private wording',()=>{
 for(const q of input)assert.match(ask(q).summary,/50 人.*立即宣布散會/);
 assert.match(JSON.stringify(ask(input[3]).steps),/實際閉會後30日內/);
});
test('real negative in a same-session correction overrides earlier accepted fact',()=>{
 const q='只改一件事，不是依法清查50，還沒有表決清查動議，只聽同仁估50。應到100還是同一場協會會員大會。這樣要直接說已經散會嗎？';
 assert.doesNotMatch(ask(q,ask(input[3]).associationQuorumRecount)?.title??'',/依法清點不足|依法清點達標/);
 const p=ask('一般協會會員大會100名應到，當場通過清查動議，但還沒把實到的正式清點完。原簽到60，一人私下還猜50；能否用舊60投票、能否直接散會、主席下一步做什麼？');
 assert.match(p.summary,/已通過.*還沒正式清點.*不把私下估計當成正式清查結果/);
});
