const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./property-security-triage.js');
const assertVote=(q,n)=>a.match(route(q)?.summary??'',new RegExp('至少30票。'+n+'票'));
test('清楚區別只知道出席與已知成會',()=>{
 for(const q of ['一般協會會員大會有45位有效出席，賣協會自有會館有29票同意，通過嗎？','普通協會自己那間會館要賣，有45個人算出席，點頭29張，這樣過了沒？','一般協會自己名下的會館，不是義賣品。出席算45位，投同意29位，夠不夠？'])assertVote(q,29);
 const ans=route('一般協會會員大會有45位有效出席，賣協會自有會館有30票同意，通過嗎？');
 a.match(ans.summary,/達同意票數.*仍要確認/);
});
test('同一場的兩個案與紀錄各自作答',()=>{
 const ans=route('一般協會大會有效出席45位：賣自有會館29票同意，普通活動案也是29票；假設兩案都依法列議程，兩個都過嗎？另問會議若今天尚未閉會，紀錄報備已起算嗎？');
 a.match(ans.summary,/29票不夠/);a.match(JSON.stringify(ans.steps),/至少23票；29票達到/);a.match(JSON.stringify(ans.steps),/備查未起算/);
});
test('缺出席人數或其他團體與義賣不套半套試算',()=>{
 for(const q of ['一般協會賣自有會館29票同意，通過嗎？','一般協會義賣商品有45個人到，29票同意，夠不夠？','合作社大會有45位有效出席，賣自有會館29票，通過嗎？'])a.notEqual(route(q)?.propertySecurityContext?.kind,'association-known-attendance-sale');
});

const separated=require('./property-security-triage.js').associationSeparateAgendaCounts;
test('會館45/29和例行23票各算，僅更正出售票到30',()=>{
 const a=require('node:assert/strict');
 for(const q of [
  '普通協會會員大會要賣協會自有的會館。實際合法出席45人，贊成29票，只看同意票夠嗎？',
  '協會自己的那棟會館要賣掉，會員大會算出席四十五個，贊成二十九票。這樣有過門檻嗎？',
  '不是請你看出席人數是否成會，一般協會會員大會有45位有效到場，只看出售會館29張同意是否達三分之二。'
 ])a.match(separated(q).summary,/至少30票。29票未達/);
 const r=separated('普通協會大會45人合法出席，出售自有會館29票、年度例行活動計畫23票，昨天閉會。各自票數和送會議紀錄的期限怎麼算？');
 a.match(JSON.stringify(r.steps),/至少23票同意；23票達到.*實際閉會後30日/);
 const q='更正，出售會館的同意票其實是30，不是29；45人有效到場不變，請只判斷這個提案的同意票。';
 a.equal(separated(q),null);
 a.match(separated(q,r.propertySecurityContext).summary,/30票達同意票數門檻.*其他議案的票不因此改變/);
});
test('修章投票不可用出售票；法院身分未知分列，未閉會尚未起算',()=>{
 const a=require('node:assert/strict');
 const q='一般協會會員大會45人合法出席，出售會館29票、工作計畫23票、修改章程30票；法院法人登記不確定，還沒閉會，紀錄期限是多少？各自有幾票？';
 const r=separated(q);a.match(r.summary,/29票未達/);
 a.match(JSON.stringify(r.steps),/修章獨立判斷.*題述是30票.*法院登記且以全體社員大會表決時計至少34票.*尚未起算/);
});
test('單純租用不套出售門檻；不攔截合作社或出售擔保',()=>{
 const a=require('node:assert/strict');
 a.match(separated('換題，普通協會要租別人的教室辦兩小時講座，不是賣或抵押自己會產。只是租場要照賣會館用三分之二嗎？').summary,/不用直接套/);
 a.equal(separated('合作社社員大會45人出席，出售會館29票，有過門檻嗎？'),null);
 a.equal(separated('普通協會還沒有要賣會館，不確定實際出席有沒有45人。贊成票29，夠嗎？'),null);
});

test('反對、棄權或未確認票數不能充作出售同意票',()=>{
 const a=require('node:assert/strict');
 for(const q of [
  '一般協會會員大會合法出席45人，賣自有會館反對29票，是否達同意門檻？',
  '一般協會會員大會合法出席45人，賣自有會館棄權29票，是否達同意門檻？',
  '一般協會會員大會合法出席45人，賣自有會館不知道同意29票還是31票，是否達門檻？'
 ])a.equal(separated(q),null);
});
