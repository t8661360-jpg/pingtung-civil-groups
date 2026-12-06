const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./chair-candid-questions.js').commercialProxyHeadcount;
const all=x=>[x?.summary,...(x?.steps||[]).flat()].join(' ');
test('known guild assembly recognizes full nouns, written spoken counts and corrected count',()=>{
 const prompts=[
 '商業同業公會會員大會有13位會員代表親自出席，送來7張分別由不同合格代表各收一張的書面委託。請問能算幾份？第七位受託人本人還算出席嗎？',
 '我們做同業的商業公會開會員大會，十三個人是自己來的，七張代人投的紙都合規，收的人不是同一個。最後報到那張還能算？那位他本人的簽到也不算了嗎？',
 '不是七個人親到，而是七張合法書面委託；商業同業公會會員代表大會實到本人十三個，一人一張。到底幾份有效、後到的受託代表本人要不要扣？'
 ];
 for(const q of prompts)a.match(all(f(q)),/親自出席 13 人.*最多認列 6 份.*19 人.*不扣受託代表本人/);
 const correction='只更正：是同一個商業同業公會會員大會，本人有十四個，不是十三個。七張還是原本各自合格且每人一張，第七份可不可以算？';
 a.equal(f(correction),null);
 a.match(all(f(correction,f(prompts[2]).commercialProxyHeadcountContext)),/親自出席 14 人.*最多認列 7 份.*21 人/);
});
test('board’s one proxy must not replace seven valid papers of a separately named assembly',()=>{
 const q='商業同業公會的會員大會親到13位、7張分別合格代理，另外那場理事會有理事拿一張委託，兩件事分開答：大會能算幾張、理事能請人代出席嗎？';
 a.match(all(f(q)),/最多認列 6 份.*19 人.*理事、監事應本人出席.*代簽、代投或算出席/);
});
test('guild half rule is not transferred to social organizations, nor applied across commerce subjects',()=>{
 const x=f('換新題：一般社會團體而非商業同業公會，會員大會親到13位與合格代理7位，一人最多代一位，適用商業團體法的半數嗎？',{scope:'commercial-assembly-proxy',submitted:7});
 a.match(x.summary,/不適用.*人民團體法第42條/);
 a.doesNotMatch(x.summary,/代理最多 6 份/);
 a.equal(f('我有商業同業公會和縣商業會兩邊的會員大會，各有13位本人到、7份委託，可算幾個？'),null);
});
test('if only the number present is missing, ask for this rather than re-asking organization',()=>{
 const x=f('商業同業公會大會收到6份有效書面委託，每人一張。還沒說本人出席幾人。請回答上限怎麼算，再只問缺哪個數字，不必問我們公會類型。');
 a.match(x.summary,/還缺.*親自出席的人數/);
});
