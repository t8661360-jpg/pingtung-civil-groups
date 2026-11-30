const a=require('node:assert/strict'), f=require('./representative-proxy-cap'),fs=require('node:fs');
const generic='會員代表可以委託別的代表出席嗎，限幾個';
const x=f(generic);a.equal(x.choices.length,4);a.match(x.summary,/半數，不是三分之一/);
const b=f('更正，是商業同業公會，會員代表大會18個人親自到，收了7份委託，這樣超過上限嗎？');
a.match(b.steps.flat().join(' '),/18 人親自出席，最多 9 人可以依法代理，7 份委託未超過/);
const i=f('先說我是工業同業公會，不是自由職業公會。親自到17人、委託9位，其中一位還想再代第二人；紀錄或票數要怎麼分開？');
a.match(i.steps.flat().join(' '),/最多 8 人可以依法代理，9 份委託超過/);
a.match(f('補充，是自由職業公會。',i.proxyCapContext).steps.flat().join(' '),/最多 5 人可以依法代理/);
for(const k of ['business','industrial','social','professional'])a.equal(f('櫃檯確認大會代理上限:'+k,x.proxyCapContext).proxyCapContext.kind,k);
a.equal(f('櫃檯確認大會代理上限:business'),null);
a.equal(f('換題，商業同業公會理事會委託幾位？',i.proxyCapContext),null);
a.equal(f('一般合作社社員大會每人可以代理幾位？',i.proxyCapContext),null);
const h=fs.readFileSync('index.html','utf8');a.match(h,/representative-proxy-cap\.js\?v=20261201-association-negation/);a.match(h,/verifiedRepresentativeProxyCap\?\.\(q,heldProxyCap\)/);
const r=require('./round-fixes.js');const covered=f.protectLegacy(r.verifiedRoundAnswer);
const g=covered(r.normalizeQuestion(generic),{});
a.match(g.summary,/半數，不是三分之一/);
a.equal(g.choices.length,4);
a.ok(g.refs.some(x=>x.title.includes('商業團體法第19條')));
const control='理事長任期還沒到，大會可以直接表決換人嗎';
a.deepEqual(covered(control,{}),r.verifiedRoundAnswer(control,{}));
a.ok(h.indexOf('round-fixes.js?')<h.indexOf('representative-proxy-cap.js?'));
const fix=f.verifiedAssociationNegation;
for(const q of [
'我說的是協會理事會，不是合作社；只有三個理事在現場，另有人寄委託書和選票，可以算進出席嗎？',
'一般社會團體，和合作社沒有關係。理事會只有兩個理事親自到，另一個人想找助理代投，怎麼算？',
'我問的是一般社會團體自己的監事會，不是信用合作社；無法出席的監事可以把委託書交給另一位監事，讓他代簽決算嗎？',
'我們是協會，不是合作社。五位現任理事只有兩人親自到，第三人讓助理把票寄來，另一位視訊，還有一人請假；可以先點人數和宣告成會嗎？'
]){const a1=fix(q);a.ok(a1,q);a.match(a1.title,/一般協會.*不得委託/);a.match(a1.steps[0][1],/不能|不列入/);}
a.match(fix('不是合作社，是一般社會團體。監事會四位實際任職監事只有兩人出席，缺席用委託書可以成會嗎？').steps.flat().join(' '),/4 位監事須至少 3 位.*未達過半/);
const noGuild=fix('本市的社團不是工業公會，會員代表大會親自出席十五人、七位書面代理，有人想拿兩份。要更換章程條文、補選監事、有些人是尚未批准會員，怎麼確認成會、表決門檻、委託文件和選票保管？');
a.match(noGuild.steps.flat().join(' '),/三分之二.*紙本/);
for(const q of ['我們是合作社，不是協會；理事會可代理嗎？','我們是工業同業公會，不是一般社會團體，有17個親自到、9張委託。','協會跟合作社都有理事會，兩邊都能委託嗎？','一般協會不是信用合作社，會費常年收據怎麼寫？'])a.equal(fix(q),null,q);
const mailed=fix('不是公司也不是信用合作社，是協會監事會；四位實際任職監事只有兩人出席，一位把表決票寄來。年度決算能先審、讓理事長先簽、等大會補追認，還要把財務表和缺席名單寄給縣府嗎？');
a.match(mailed.steps.flat().join(' '),/4 位監事須至少 3 位.*未達過半/);
