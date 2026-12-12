/* 2026-12-12 全站檢查剩下的題目：
   1. 一句問兩件事、兩件都有已核對答案時，分開完整回答（監事會召集人／理事長兼任、理事兼監事／夫妻、監事會開會人數／委託）。
   2. 「縣市合併或改制之後，協會的屆次怎麼算」不再答成協會合併（內授中社字第1000705043號函在知識庫）。 */
const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{};

test('two questions in one sentence get both verified answers',()=>{
  const x=A('理事可以同時當監事嗎，夫妻可以一個當理事一個當監事嗎');
  a.match(x.title,/您問了兩件事/);a.ok(x.summary.includes('當場擇一'));a.ok(x.summary.includes('親屬可以同時當理事或監事'));
  const y=A('監事會要幾個人才能開，監事可以委託別人出席嗎');
  a.match(y.title,/您問了兩件事/);a.ok(y.summary.includes('過半數出席'));a.ok(y.summary.includes('不能委託'));
  const z=A('監事會召集人怎麼產生，可以由理事長兼任嗎');
  a.match(z.title,/您問了兩件事/);a.ok(z.summary.includes('理事與監事不能一人兼任'));a.ok(/召集人/.test(z.summary));
  a.match(String(x.questionState&&x.questionState.focus),/^cross-/);
});

test('single questions are unchanged',()=>{
  a.doesNotMatch(A('理事可以同時當監事嗎').title||'',/兩件事/);
  a.doesNotMatch(A('監事可以委託別人出席嗎').title||'',/兩件事/);
  a.doesNotMatch(A('合作社監事會要幾個人才能開，可以委託嗎').title||'',/您問了兩件事，小屏分開回答：理事會/);
});

test('county merger is not answered as an association merger',()=>{
  a.doesNotMatch(A('縣市合併或改制之後，協會的屆次和理事長連任怎麼算？').title||'',/協會合併或分立/);
  a.match(A('兩個協會可以合併嗎').title||'',/協會合併或分立/);
});
