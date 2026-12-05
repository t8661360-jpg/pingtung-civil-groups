const a=require('node:assert/strict'),{commercialAnnualRoster:r}=require('./chair-candid-questions'),g='屏東商業同業公會';
for(const s of [g+'召開年度會員大會前，會籍總清查在何時，名冊何時報主管機關？','我們屏東的商業同業公會下次要開年度大會，會員和代表的名單先哪天清點、什麼時候要交縣府？',g+'，不是問理事改選報備，我問年度會員大會之前會籍何時總清查，更新的名冊要何時送主管機關？'])a.match(r(s).summary,/一個月前辦會籍總清查.*十五日前.*名冊報團體主管機關備查/);
const x=r(g+'召開年度會員大會，會籍總清查、問公司是否改派、公司聲明、名冊報縣府、普通大會通知，分別何時做？');
const p=JSON.stringify(x.steps);for(const word of ['一個月前書面詢問','二十日前','逾期不聲明視為續派','十五日前通知','不能代替發開會通知'])a.ok(p.includes(word),word);
for(const s of [g+'會員大會前，通知會員是否改派及會員書面聲明，各要多久前？','一般協會理事會前何時審定會員大會名冊？',g+'非緊急的臨時大會，而不是年度會籍總清查，普通通知之前要幾天？',g+'年度會員大會前會籍總清查，可公開有姓名的名冊嗎？'])a.equal(r(s),null);
