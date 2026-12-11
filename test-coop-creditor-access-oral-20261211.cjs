const test=require('node:test'),a=require('node:assert/strict'),{coopCreditorAccess:r}=require('./record-access-triage');
test('oral creditor not member can view',()=>a.match(r('一般合作社欠我一筆已認的款，我不是裡頭的人，想翻上年度資產負債表跟財物清單，會因為不是社員不給看嗎？').summary,/即使不是社員/));
test('no both roles, no statutory right',()=>a.match(r('更正，我不是債權人，也不是社員，只是路過聽到這間普通合作社，還能依社員與債權人的查閱權找他看資產負債表嗎？').summary,/不能/));
test('scope and penalty do not open private numbers',()=>{const x=r('一般合作社確定欠我款，我不是社員，要查資產負債表與財產目錄。理事拒絕我，是否可查、可否要求整套會員電話公開、拒看有什麼後果？');a.match(JSON.stringify(x.steps),/不把別人的電話/);a.match(JSON.stringify(x.steps),/4千元至2萬元/);});
test('credit union, unrelated, uncertain and credit denial not auto-permitted',()=>{a.equal(r('信用合作社欠我一筆已認的款，我想翻資產負債表'),null);a.equal(r('普通合作社怎麼填資產負債表？'),null);a.match(r('合作社可能有欠我已確認債權，想查資產負債表').summary,/先請/);});
