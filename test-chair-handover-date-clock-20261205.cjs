const test=require('node:test'),a=require('node:assert/strict'),{handoverDateClock:f}=require('./association-handover-refusal');
test('formal and spoken taking office are not the later bank date',()=>{
 for(const q of ['一般協會理事長3月1日就任，3月9日才更換銀行預留印鑑。立案證書、圖記和財務移交的15天是從哪天算？','我們協會新理事長3月1日正式接了，銀行的大章拖到3月9日才換。舊會章跟帳本最晚什麼時候交，等換章才開始嗎？','更正不是3月9日就任，這只有換銀行的章。協會理事長3月1日就任，交接證書和檔案的時間是從哪天算？']){
  const r=f(q);a.match(r.summary,/整屆理監事改選/);a.match(r.summary,/從3月1日/);a.doesNotMatch(r.summary,/從3月9日/);a.match(r.summary,/任期中.*不直接套/);
  a.match(JSON.stringify(r.steps),/新任監事會召集人/);
 }
});
test('only elected, not in office, or mid-term replacement',()=>{
 const r=f('一般協會還沒開理事會選理事長，也沒有人實際就任。只有會員大會改選理監事和先去銀行問印章流程，理事長接收立案證書的十五天現在開始了嗎？');
 a.match(r.summary,/尚未起算/);
 const m=f('協會任期中只換理事長，3月1日就任，銀行3月9日才換印鑑。立案證書交接從哪天起算？');
 a.match(m.summary,/不能直接把整屆改選的15日套上/);
});
test('does not take over routine banking and nonprofit type differences',()=>{
 for(const q of ['協會換銀行要先有新理事長印鑑嗎？','合作社理事主席3月1日就任，3月9日換銀行印鑑，立案證書交接從哪天算？','我們協會理事長3月1日就任，要交接的清冊有哪些？'])a.equal(f(q),null);
});
