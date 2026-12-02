const assert=require('node:assert/strict');
const {charterAmendmentVoteCheck:route}=require('./association-charter-counted-consent.js');
const q=["我們協會有法院法人登記，會員大會投票和群組留言能相加算修章通過嗎？","我們是已辦好法院法人登記的協會，大會現場投票有過半，其他人在群組留言贊成，可以加在一起算改章程嗎？章程通過之後還要先送縣府嗎？另外這次是理事會通知，不是會員大會通知，有影響嗎？","我們是已登記的社團法人，不是要改地址，只想改會員資格、修改章程。當天大會的表決差一票，缺席的人事後補簽可以湊嗎？","我們是已辦妥法院法人登記的社團法人，章程要修正，現場投票和 LINE 已讀回覆能一起算嗎？","更正，沒有向法院辦法人登記，只有縣府立案，修改章程可以把大會投票加書面連署嗎？","已辦法院法人登記的協會，只有改選理事長，不是要修章，大會投票可以事後補簽湊票嗎？","已辦法院法人登記的協會，會員代表大會修章，開會票數和書面同意能相加嗎？","一般合作社理事有人辭職，候補遞補後理事仍不足章程名額一半，是理事會還是社員大會補人？","法人成立，想問修章：60位會員，30位出席、20位同意，這樣有通過嗎？","佳冬有多少文化類團體？"];
for(const x of q.slice(0,4)){const a=route(x);assert.match(a?.summary??'',/不能混算/);assert.match(JSON.stringify(a.steps),/四分之三.*三分之二/);assert.equal(a.choices,undefined);}
assert.match(JSON.stringify(route(q[1]).steps),/由理事會決定發出/);
for(const x of q.slice(5,8))assert.equal(route(x),null,x);
assert.match(route('我們沒有向法院辦法人登記，只有縣府立案，修章可把大會投票跟書面連署一起算嗎？').summary,/只有主管機關立案/);
const missing=route('修章的會員大會投票跟群組贊成可以混算嗎？');
assert.equal(missing.choices.length,2);
assert.match(JSON.stringify(route(missing.choices[0].question).steps),/三分之二/);
assert.match(JSON.stringify(route(missing.choices[1].question).steps),/四分之三/);
assert.match(route('補充，法院法人登記已辦好，修章差一票，會後群組按讚能不能算進會員大會票數？').summary,/不能混算/);
assert.match(route("協會已在法院登記，這次要改章程的會員資格。沒到場的人投群組同意能不能跟大會票加起來？改好要先送縣府還是先去法院？有人只收到理事會通知。").summary,/不能混算/);
console.log('registered charter votes and group responses are separate');
