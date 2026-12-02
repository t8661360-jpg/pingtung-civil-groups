const assert=require('node:assert/strict'),{route}=require('./own-data-request');
const q=["協會收到會員書面要看自己的入會紀錄、他的名字印錯，會計說不讓改因為選舉名冊已封存；要怎麼核對、誰能改，能不能把原檔刪掉？","所以他還想拿自己入會申請單的影本，並把那筆錯的改掉，受理後都要七十二小時回覆嗎？","更正，不是要看別人的名冊，我退公會了，想請公會寄我自己的個人資料副本，並刪掉以前的收據，要多久？","合作社社員請求查閱他自己的會員資料並更正錯的電話，會計說要等下一次換屆，期限怎麼算？","醫師公會會員只是想看沒有個資的匿名財報，還沒寄任何資料，理事說要在七十二小時內通報，這算個資事故嗎？","醫師公會姓陳的會員問能不能看匿名財報，不想拿其他會員電話；理事說是個資事故要在七十二小時內通報，這種單純要求算嗎？","協會的選舉名冊寄錯給外部廠商，清點一共有1200筆資料，何時通報？","普通合作社社員和債權人要查閱社員名簿與資產負債表，需要給所有住址的影本嗎？","更正，不是看我個人資料，是協會要公告財報給大家，裡面有給付清冊，怎麼處理？","換一題，職業工會會員要書面連署查帳，監事會不肯怎麼辦？","我們協會說要刪除已過期的公開連結，不是要刪本人資料，要查事故嗎？"];
const a=route(q[0]);
assert.match(a.summary,/15 日.*30 日/);
assert.match(route(q[1],a.subjectAccessContext).summary,/15 日.*30 日.*不是事故/);
assert.match(route(q[2]).steps[1][1],/保存義務/);
assert.match(route(q[3]).summary,/15 日.*30 日/);
for(const x of q.slice(4,6))assert.match(route(x).summary,/不等於已發生個資事故/);
for(const x of q.slice(6))assert.equal(route(x,a.subjectAccessContext),null,x);
assert.equal(route('協會昨日外洩了會員資料，他想要他自己的申請資料副本'),null);
const b=route('協會收到會員請求想刪去他自己的入會收據');
assert.match(b.steps[1][1],/10 年/);
console.log('own-data response clocks, narrowing and false-incident checks passed');

{
 const {route: shares}=require('./own-data-request.js');
 const incident={type:'coop',coopIncident:true};
 const original=shares('合作社的社員想確認自己去年繳了多少股金，不想退社，也不要別人的住址或資料，要填表嗎？');
 assert.match(original.summary,/認股日期.*已繳金額.*繳款日期/);
 assert.match(original.steps[2][1],/15日.*30日/);
 assert.match(shares('更正，完全沒有傳出去；不是查別人的，也不打算退社，只想核對我繳了多少股款，少一筆要怎麼辦？',null,incident).summary,/不按已外洩處理/);
 assert.match(shares('那如果收據不見了，怎麼補證明？',original.subjectAccessContext).summary,/收據不見/);
 for(const text of [
  '一般合作社監事需要查補助，已把有社員簽名及帳戶的憑證傳錯到公開群，我還想查自己的股金，應該先怎麼做？',
  '一般合作社要退社，怎麼查自己繳的股金跟領回？',
  '合作社社員要查我的股金，也要抄整本社員住址。',
  '信用合作社社員想查自己的股金。',
  '換個問題，查佳冬鄉文化團體。'
 ])assert.ok(!shares(text,original.subjectAccessContext,incident)?.subjectAccessContext?.coopShares,text);
}
