const {test}=require('node:test');
const assert=require('node:assert/strict');
const {guardedVoluntaryExit:answer}=require('./cooperative-stock-exit.js');
const q='普通合作社自然人社員想自願離開，不是除名也不是死亡，章程沒延長預告。現在提出紙本後是立刻退還是等營業年度末、要提前多久、股金能不能今天就領？';
test('negated grounds select statutory voluntary withdrawal, not death or expulsion',()=>{
 const a=answer(q);
 assert.match(a.summary,/年度終了.*提前三個月/);
 assert.match(JSON.stringify(a.steps),/第30條.*不等於交申請當天可領/);
 assert.match(answer('我們一般合作社，我是自己要退社，沒被除名，也不是過世。多久以前要先講，股金可不可以先領？').summary,/須提前三個月/);
});
test('one case may correct member type, notice requirement, and ask about offsets',()=>{
 const prior=answer(q).coopStockContext;
 const a=answer('更正，是法人社員，章程對法人確實規定提前一年，現在提出請求，退社能不能立即、提前三個月還夠不夠、何時才生效、股金按哪時的財產算、可以直接抵合作社欠款嗎？',prior);
 assert.match(a.summary,/法人社員須提前一年提出；三個月不夠/);
 assert.match(JSON.stringify(a.steps),/第30條.*第18條/);
});
test('do not guess the charter or reuse state on a genuinely distinct issue',()=>{
 const prior=answer(q).coopStockContext;
 assert.match(answer('一般合作社的社員自己申請退社，並非被除名，何時生效、要提前多久？章程我還不知道。').summary,/章程可延長至六個月/);
 for(const control of ['換題，普通合作社社員真的過世，家人還沒入社，可以接手社股嗎？','更正，一般合作社社員不是自己退社，是被除名，表決怎麼算？','信用合作社我自己要退社，不是死亡，多久能領股金？','一般合作社社員自己退社，不是除名；另有一位死亡，誰可以領股金？'])assert.equal(answer(control,prior),null,control);
});
test('paired rejected grounds and terse first-person exit are recognized together',()=>{
 const oral='不是死掉或給人除名喔，是一般合作社的社員自己要退，章程沒有另外定。白紙黑字要早幾個月送，現在一交就能離開、領回股金嗎？';
 const a=answer(oral);
 assert.match(a.summary,/章程沒有延長，須提前三個月/);
 assert.match(JSON.stringify(a.steps),/第30條/);
 for(const control of ['一般合作社那位社員不是死掉，是被除名，怎麼處理？','一般合作社社員真的死掉，家人可不可以領？','一般合作社的社員不是死掉或給人除名喔，是自己要退錢，商品退費多久？'])assert.equal(answer(control,a.coopStockContext),null,control);
});
test('changing the member type does not carry over their former charter period',()=>{
 const prior=answer(q).coopStockContext;
 const a=answer('更正，是法人社員，退社書要提前多久提交？',prior);
 assert.match(a.summary,/章程可延長至六個月，法人社員可延長至一年/);
 assert.doesNotMatch(a.summary,/依你描述/);
});
test('separate colloquial denials support missing charter, debt, and member-type follow-up',()=>{
 const first=answer('普通合作社社員不是給人除名，也沒過世。社員本人想自己退社，不知道章程怎麼定。幾個月前要書面提出，可以先把欠合作社的錢從已繳股金扣掉嗎？');
 assert.match(first.summary,/法.?須提前三個月/);
 assert.match(JSON.stringify(first.steps),/第18條/);
 const second=answer('更正，是法人社員，但我不知道章程。請求書要提前多久，股金哪時核算？',first.coopStockContext);
 assert.match(second.summary,/法人社員可延長至一年/);
 assert.match(JSON.stringify(second.steps),/第30條/);
});
