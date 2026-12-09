const {test}=require('node:test'),a=require('node:assert/strict');
const {commercialBoardDeparture:f}=require('./meeting-proxy-by-organization.js');
test('commercial director ordinary vote uses actual attendance, not the opening or proxy count',()=>{
 for(const q of [
 '商業同業公會理事會在任九位，一開始六位，表決前兩位離席剩四位，有三票同意且有一份委託書。可以通過嗎？',
 '咱商業同業公會理事會九個，投票時只剩四個，三個說好，沒到的找人代可以嗎？',
 '三票、四位本人在場、全體9，商業同業公會不是開會員大會，是理事會；能用代理湊嗎？',
 ])a.match(f(q)?.summary??'',/應到 9 人，至少 5 人.*表決時 4 位本人在場.*未達出席門檻/);
});
test('same board corrected to five valid people, unknown actual is not guessed',()=>{
 const r=f('商業同業公會理事會9位，有4位到且一張委託，縣商業會是另一場，分別要會後幾天送紀錄、誰收？');
 a.match(r?.summary??'',/未達出席門檻/);a.match(r.steps[1][1],/15日.*兩|15日.*目的事業主管機關.*41條/);
 a.match(f('更正，只問原商業同業公會同一場理事會，應到9，有5位本人始終在場，3票同意，沒有委託。',r.meetingProxyByOrgContext)?.summary??'',/表決時 5 位.*至少 3 票.*達門檻/);
 a.match(f('商業同業公會理事會應到9位，表決前兩位離席，三票贊成。')?.summary??'',/只補表決當時實際在場人數/);
 for(const q of ['一般協會理事會9位，4位到，3票同意。','某商業同業公會會員代表大會應到60，30人到且代理16，可以嗎？','商業同業公會理事會9席，5位在場，3票要罷免理事。','另問合作社社員大會，理事9位。'])a.equal(f(q,r.meetingProxyByOrgContext),null);
});
