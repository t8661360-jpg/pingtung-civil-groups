const a=require('node:assert/strict'), t=require('node:test'), f=require('./association-ordinary-annual-accounts.js');
const str=r=>JSON.stringify(r);
const qs=[
['一般協會五月開大會，我不是要報整年度預算，我是問今年一到四月的收支能不能放進去，還有去年決算是不是另做？',/1月1日至12月31日.*今年1月1日至4月30日/],
['再問一般協會，不是勸募。大會5月才開，去年決算要到哪天，今年四月結帳可不可以另外給會員看，決算誰先審、先給縣府還是大會、散會後紀錄多久要報？',/1月1日至12月31日.*今年1月1日至4月30日.*監事會審核.*大會通過.*閉會後30日/],
['另問，我們一般協會的會員大會不是合作社，會議紀錄散會後多久報，監事先審去年決算嗎？',/監事會審核.*閉會後30日/]
];
qs.forEach(([q,m],i)=>t('answer all clear components '+i,()=>{const r=f(q);a.match(str(r),m);a.equal(r.choices,undefined);}));
t('earlier facts available only for correction and not a new topic',()=>{const r=f(qs[0][0]);const x=f('那補充一下，大會散會後的紀錄要多久報？',r.annualAccountsContext);a.match(str(x),/閉會後30日/);a.equal(f('另問普通合作社，社員大會決算承認了，多久向主管機關備查？',r.annualAccountsContext),null);});
t('do not hijack missing stage, organization or related reports',()=>{for(const q of ['一般協會大會已召開決算卻未通過，年報先報縣府還是補開大會？','一般協會去年決算會計報告不知道大會有沒有通過，能送件了嗎？','工業同業公會會員大會去年決算和期中帳，會議紀錄散會後多久報？','一般協會理事會的會議紀錄和去年決算什麼時候報送？'])a.notEqual(f(q)?.annualAccountsContext?.directPeriod,true);});
