const {test}=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:f}=require('./local-commercial-guild-enrolment');
test('縣商業會向團體會員收25%、四分之一或兩成半均超過20%',()=>{
 const qs=[
  '屏東縣商業會章程把公會這類團體會員的常年會費訂成該公會自己常年會費的25%，是否合法？',
  '商業會要跟我們公會收會費，要收我們自己會費的四分之一。是縣商業會跟同業公會收，不是叫店家繳，這樣行嗎？',
  '不是會員公司自己加入公會的會費。我是問縣商會對公會團體會員：它要扣公會常年會費兩成半，最高可以收到多少？'
 ];
 for(const q of qs)a.match(f(q)?.summary??'',/不能收 25%.*20%/);
});
test('直接公司上限另算；團體比例更正至二成不改公司金額',()=>{
 const r=f('同一個縣商會最低團體會員實際繳八千，直接入會的公司要繳九千，每個公會團體會員還要提25%。這兩條都可以嗎？');
 a.match(r?.summary??'',/不能收 25%.*9000 元高於 8000 元/);
 const c=f('更正，公會團體會員比率改成二成，直接公司金額和最低額不變。現在還有哪個不行？',r.localGuildContext);
 a.match(c?.summary??'',/20% 在 10% 到 20% 之內.*9000 元高於 8000 元，不可以/);
 a.equal(f('只更正團體會員的比例，從25%改為20%。',null),null);
 const x=f('另問：商業同業公會向公司收會費，章程怎麼按資本額及營業額分級？',c.localGuildContext);
 a.equal(x,null);
 const y=f('同一句兩件：公會本身應不應加入縣商業會、縣商業會可以訂成公會自己的常年會費的25%嗎？');
 a.equal(y?.localGuildContext?.scope==='county-article59-explicit-ratio',false);
});
