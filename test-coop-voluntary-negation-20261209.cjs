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
