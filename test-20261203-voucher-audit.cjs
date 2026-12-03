const test=require('node:test'),a=require('node:assert/strict');
const audit=require('./association-record-disclosure.js').financeAuditAccess;
const original='一般協會的監事要核去年帳，能不能查支付憑證、能不能直接把整份傳到群組給會員、怎麼遮不相關的銀行帳號？';
const variant='不是商業公會，是一般協會。監事要查去年帳，群組可以傳全部嗎？不相關的帳號怎麼遮，付款單據能不能看？';
const follow='那原件的帳號也要遮嗎，副本怎麼給會員群組？';
test('原問和更正換序都回答監事簿據與遮蔽',()=>{for(const q of [original,variant]){
  const r=audit(q);a.equal(r?.questionState.focus,'association-voucher-audit');a.match(r.summary,/監事會.*付款或原始憑證.*不等於.*會員群組/);
  a.match(r.steps.flat().join(' '),/銀行帳號.*整欄遮掉.*不要改動原始憑證/);a.equal(r.choices,undefined);
}});
test('追問保留明確身分，不把孤立的新問題當同案',()=>{const prior=audit(original).associationDisclosureRecordContext;
  a.equal(audit(follow,prior)?.questionState.focus,'association-voucher-audit');a.equal(audit(follow),null);
  for(const q of ['更正，我是一般會員，能看憑證嗎？','換個問題，我是合作社監事，想查去年付款憑證','商業公會的監事想查去年帳和單據','一般協會監事能兼任受薪會計並核對付款憑證嗎？','一般協會監事要查帳，昨天已經把憑證誤傳出去，怎麼處理？'])
    a.notEqual(audit(q,prior)?.questionState.focus,'association-voucher-audit',q);
});
