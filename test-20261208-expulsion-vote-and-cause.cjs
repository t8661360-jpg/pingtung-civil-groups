const test=require('node:test'),a=require('node:assert/strict');
const f=require('./association-special-resolution-tally').clearExpulsionTally;
test('同一件除名，口語、否定與會費事由不應改變 18 票不足的結論',()=>{
 const qs=[
 '一般未辦法人登記的協會，50名會員、30人依法出席會員大會，18票同意要除名一位會員，票數夠嗎？',
 '我們普通協會沒去法院登記，名單上五十個，有來三十個，十八個點頭要把一個會員的名字劃掉，這樣有過嗎？',
 '不是要罷掉理事職務，是一般協會要把會員除名。贊成18，實到30，全部會員50，沒辦法人登記，票夠不夠？',
 '同樣沒登記法人的一般協會，會員總數50、實到30、同意18，這個人只因一次會費遲繳就能從會員名單劃掉嗎？那這場開完的會員大會紀錄要在幾天內送？'
 ];
 for(const q of qs)a.match(f(q)?.summary??'',/至少要 20 票同意；18 票不足/);
 const base=f(qs[3]); const info=JSON.stringify(base.steps);
 a.match(info,/一次會費遲繳，不能直接認定已達法定情節重大/);
 a.match(info,/實際閉會後30日/);
 const newer='只更正贊成由18票改成20票，其他一樣，去年會費晚繳一次。未辦法院登記的一般協會，會員50、出席30，請分別說票數門檻和除名理由夠不夠。';
 const changed=f(newer,base.associationSpecialTallyContext);
 a.match(changed?.summary??'',/20 票達到票數門檻，仍須查法定事由/);
 a.match(JSON.stringify(changed.steps),/一次會費遲繳，不能直接認定/);
 a.equal(f(qs[0].replace('未辦','已辦')),null);
 a.equal(f(qs[0].replace('一般未辦法人登記的協會','我們普通合作社')),null);
 a.equal(f(qs[0].replace('18票同意','還沒有核對同意票')),null);
 a.equal(f('換一題：普通協會50位會員，30人依法出席，18票要罷免理事，不是除名會員。',base.associationSpecialTallyContext),null);
});
