const test=require('node:test'), assert=require('node:assert/strict');
const route=require('./association-dual-meeting-requests');
const dual='普通協會：甲是過半數理事書面請求臨時理事會，理事長昨天實收，幾天內開完、超過可否由主管機關指定？乙是監事會發函要求臨時會員大會，今天寄出尚未確認實收，何時才算、具備後是幾天？丙大會上週確實散會，紀錄何時報主管機關？';
test('confirmed receipt and unknown receipt retain independent close-of-assembly date',()=>{
 const a=route(dual);
 assert.deepEqual(a.dualMeetingRequestsContext.dates,[true,null]);
 assert.match(a.steps[0][1],/確認已收件.*15 日內開會完畢/);
 assert.match(a.steps[1][1],/30 日內開完.*不能用寄出日/);
 assert.match(a.steps.at(-1)[1],/實際閉會後.*30 日內報團體主管機關/);
 const b=route('只更正乙今天下午已確實收件，甲和丙不變，請把乙的開完期限與丙報備期限分開。',a.dualMeetingRequestsContext);
 assert.deepEqual(b.dualMeetingRequestsContext.dates,[true,true]);
 assert.match(b.steps.at(-1)[1],/實際閉會後/);
 const picked=route(a.choices[0].question,a.dualMeetingRequestsContext);
 assert.deepEqual(picked.dualMeetingRequestsContext.dates,[true,true]);assert.match(picked.steps.at(-1)[1],/30 日內報團體主管機關/);
});
test('a non-majority on the board side does not disqualify the other valid request',()=>{
 const a=route('一般社會團體有兩件：監事會正式發函請開臨時會員大會，理事長已經收到；半數以上但不到過半數的理事提了臨時理事會，第二封還沒確認收件。請先答第一件的期限和起算、第二件能不能照算、不同會議應否分開。');
 assert.match(a.steps[0][1],/未過半不符合/);assert.match(a.steps[1][1],/確認已收件.*30 日/);
 assert.equal(a.choices,undefined);
});
test('scope a single existing formal assembly petition by its actual receipt',()=>{
 const a=route('普通協會監事會正式函請開臨時會員大會，理事長今天確認已收到。幾天內一定要開完？');
 assert.match(a.summary,/已實際收到.*30 日內.*開完/);
 const c=route('協會監事會開完會正式發公文，叫理事長加開會員大會。理事長確定收到這封了，多久內要把大會開完？');
 assert.match(c.summary,/收到.*30 日內/);
 assert.equal(route('普通協會個別監事個人要求開臨時會員大會，是不是30日內開完？'),null);
 assert.equal(route('商業同業公會監事會正式函請開臨時會員大會，要幾天內一定要開完？'),null);
});
