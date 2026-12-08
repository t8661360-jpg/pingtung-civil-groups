const {test}=require('node:test'),a=require('node:assert/strict'),{localMembershipActors:f}=require('./commercial-chamber-join.js');
test('spoken group question clarifies legal group before applying penalty pathway',()=>{
 const r=f('屏東的同行公會本身欠縣商會那個會籍，不是底下公司。縣商會找誰通知、過了三個月是對公會開公司罰單嗎？');
 a.match(r.summary,/如果.*第63條第2項.*請問/);
});
test('separates unopen business, guild and two jurisdictions; correction keeps scope',()=>{
 const r=f('屏東一個公司登記但還沒對外做生意，打算入相符同業公會；另一件是公會自己的縣商會會籍。誰加誰，公司的1個月現在算了嗎？');
 a.match(r.summary,/還沒開始.*實際開業後/);
 const c=f('分屏東和高雄答：屏東縣商業同業公會本身沒加入縣商會，誰報主管、三個月後按哪個程序、能不能直接罰公司那種錢？另有在高雄已開業的公司有相符公會，哪個團體要加，從哪一天算一個月？');
 a.match(c.summary,/高雄所在地/);
 a.match(f('更正只改高雄公司，是辦好登記但暫未開門做生意，其他不變。不重講屏東那段，只回答高雄的起算。',c.localActorContext).summary,/尚未起算/);
});
test('new topic with no matched guild is a direct business membership where definite',()=>{
 const r=f('換題，屏東公司已經開業但在本縣找不到相符的同業公會，新的案例，不是公會本身。縣商業會可以直接收公司嗎？');
 a.match(r.summary,/第55條第2款直接加入/);
 a.equal(f('非屏東縣公司的分公司，不確定有沒有同行商業同業公會，要直接加入嗎？'),null);
});
