const test=require('node:test'),a=require('node:assert/strict');
const f=require('./association-special-resolution-tally').clearExpulsionTally;
test('一般協會除名：中文數字、否定退會、只改票數及三分之二進位',()=>{
 const qs=[
  '一般社會團體會員共有51位，會員大會實際到場31位，表決除名20票贊成。這個除名決議有通過嗎？',
  '普通協會五十一個會員，開大會來了三十一個，表決不讓一個人繼續當會員，只有二十票贊成。票過了嗎？',
  '不是當事人自願退會，是普通協會會員大會要除名。贊成票20，實到31，會員總數51。這票數夠嗎？',
  '我們普通協會開會員大會，會員51個有31個到，只有20票同意除名某會員，不是他自己退。能先刪名嗎？大會開完的紀錄要幾天內送縣府？'
 ];
 for(const q of qs){const r=f(q);a.match(r?.summary??'',/應到 51 人，有效出席 31 人，達到成會門檻。除名至少要 21 票同意；20 票不足/);}
 const r=f(qs[3]);const steps=JSON.stringify(r.steps);a.match(steps,/不能把仍具資格的會員先從名冊刪掉/);a.match(steps,/實際閉會後30日/);
 const e='更正，剛才同一場不是二十票，是二十一票贊成，其他人數都沒變；票數門檻到了嗎？能不能不查理由就刪名？';
 const v=f(e,r.associationSpecialTallyContext);a.match(v.summary,/21 票達到票數門檻，仍須查法定事由及合法程序/);a.match(JSON.stringify(v.steps),/不能先從名冊刪名/);
 a.equal(f(e),null);
 for(const q of ['普通協會會員要自願退會，不是請大會除名。', '普通合作社社員大會應到51人實到31人，贊成20票，要除名。', '另問公司商業同業公會是否可以除名'])a.equal(f(q,r.associationSpecialTallyContext),null);
});
