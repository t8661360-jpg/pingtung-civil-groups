const test=require('node:test'),a=require('node:assert/strict'),{cooperativeCreditorAccess:f}=require('./record-access-triage');
test('cooperative books distinguish fully paid from current creditors and current members',()=>{
const x=f('我是一般合作社的供應商，不是社員，合作社已把欠我的貨款全部清償，我還可查閱法定簿冊嗎？');
a.match(x.summary,/不能再以這筆貨款的債權人身分/);
a.match(f('我以前賣東西給合作社，帳早結清了，也沒加入當社員，現在還能去翻它的帳嗎？').summary,/不能再以/);
a.match(f('更正，其實還欠我貨款未清，我不是社員。可以查閲法定簿冊，也能要求交網銀密碼嗎？',x.coopCreditorContext).summary,/現有債權人.*網銀密碼.*不在/);
a.match(f('一般合作社的供應商，沒說款項是否清償，能要求看簿冊嗎？').summary,/還有欠你未清償的款項嗎/);
a.match(f('一般合作社的貨款都結清了，但我仍是社員，可以看法定簿冊嗎？').summary,/社員身分，不因貨款結清/);
a.equal(f('我要向縣府查合作社的債權人名冊。'),null);
a.match(f('不是信用合作社，是一般合作社。我不是社員，貨款已完全清償，還能用以前債權人的身分查閱簿冊嗎？').summary,/不能再以/);
a.match(f('信用合作社現在還欠我貨款，可以查閲法定簿冊嗎？').summary,/先查信用合作社法.*不能只因有貨款債權/);
a.equal(f('普通合作社的社員，有書面委託能代理表決嗎？'),null);
});
