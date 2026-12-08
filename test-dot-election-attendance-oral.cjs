const assert=require('node:assert/strict');
const {route}=require('./association-election-result-objection.js');
const explicit=route('一般協會選完理監事，出席會員在公告後要向誰、多久內書面提出開票異議？');
assert.match(explicit.summary,/書面向辦理選舉的協會/);
const oral=route('我有到普通協會換理監事那場，唱票和章程講的不一樣，結果貼出來了，向哪邊反映、期限怎麼算？');
assert.match(oral.summary,/書面向辦理選舉的協會/);
for(const q of ['更正，我那場沒有出席，還能照剛才的選務程序嗎？','更正：我是普通協會會員，但選舉那天沒出席，仍能依同一條向協會送書面異議嗎？']){
 const r=route(q,oral.context);
 assert.match(r.summary,/沒有出席.*不能直接套用/);
 assert.match(JSON.stringify(r.steps),/收.{0,4}依第25條提出的異議書後 15 日/);
}
const unknown=route('普通協會選舉有開票異議，公告後可書面提出嗎？');
assert.equal(unknown.context.attendance,null);
assert.match(route('櫃檯確認協會選務出席:absent',unknown.context).summary,/沒有出席/);
assert.equal(route('換題：普通合作社選完，出席者何時可提出開票異議？',oral.context),null);
assert.equal(route('普通協會章程要公開嗎？',oral.context),null);
const at=route('普通協會改選我本人到場，宣布後才發現計票違反章程，書面交誰？');
assert.equal(at.context.attendance,'present');
assert.equal(route('更正，我那場沒有出席，還能照剛才的選務程序嗎？協會若收到合格異議，幾天回覆？',at.context).context.attendance,'absent');
