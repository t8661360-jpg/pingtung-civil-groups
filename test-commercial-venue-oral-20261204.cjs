const test=require('node:test'),a=require('node:assert/strict'),{commercialVenue:f}=require('./property-security-triage');
const numerical='商業同業公會要賣會館，全體會員代表80、實到53、40票贊成，房子是自己買的。今天能先簽嗎，還要向哪個機關報？';
test('prioritize actual sale, oral synonyms, and the correct two denominators',()=>{
 const r=f(numerical);a.match(r.summary,/至少54位.*實到53位.*出席不足.*不能依這次表決先簽約/);
 for(const q of ['商業同業公會出售自己的不動產，會員大會出席跟同意各要幾分之幾？通過後要報主管機關嗎？','我們是同業做生意的公會，自己的會館想賣，理事長能直接賣嗎，開會要到幾個、幾票才行？','不是借場地，是商業同業公會要把名下會館賣掉，先開大會還是先過戶？出席跟票數怎麼算？']){
  const z=f(q);a.match(z.steps.flat().join(' '),/全體應計會員代表三分之二以上出席.*出席代表三分之二以上同意/);a.match(z.steps.flat().join(' '),/主管機關備查/);
 }
 const p=f(numerical.replace('實到53、40票','實到54、36票'));
 a.match(p.summary,/至少36票同意.*數字上達標/);
});
test('temporary loan, omitted transaction, corrections and outside groups stay separate',()=>{
 const loan=f('換題：商業同業公會不是出售，只借名下會館一晚給友會，不變更產權。一定要用出售的門檻嗎？');a.match(loan.summary,/不能只因是會館就套用/);
 const changed=f('同一個公會，我更正，是要賣掉自己的會館，不是借。要不要開會員大會、出席幾個、幾票同意？',loan.propertySecurityContext);a.match(changed.summary,/不能只由理事長/);
 const grant=f('再補充：會館有縣府補助，大會同意就能賣嗎？',changed.propertySecurityContext);a.match(grant.steps.flat().join(' '),/原補助機關確認/);
 for(const q of ['一般協會要把會館賣掉，出席幾個？','工業同業公會出售會館要不要開大會？','商業同業公會想買會館，是否要經大會？','商業同業公會不是賣掉房地，是要改章程，表決門檻多少？','換題：協會要解散，會館出售怎麼做？'])a.equal(f(q,changed.propertySecurityContext),null);
});
