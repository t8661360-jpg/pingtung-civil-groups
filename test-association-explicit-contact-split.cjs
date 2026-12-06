'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./association-own-contact-priority').explicitPrivateContactSplit;
const s='一般協會會員資料裡我本人的電話，我要更正，不是申請複本。協會多久要准駁？';
const get=r=>[r?.summary,...(r?.steps??[]).flat()].join(' ');
test('negative action is not counted as a request',()=>{
 a.match(get(f(s)),/更正本人資料：受理後 30 日/);a.doesNotMatch(get(f(s)),/查閱本人資料：受理後 15 日/);
 const r=f('我更正：目前先不請求更正，只要查閱一般協會自己蒐集的我的聯絡資料。請協會在多久內回我，能延多長？');
 a.match(get(r),/查閱本人資料：受理後 15 日/);a.doesNotMatch(get(r),/更正本人資料：受理後 30 日/);
});
test('keeps own viewing, correction, and government request separate',()=>{
 const q='一般協會甲確實持有我自己的聯絡電話，第一件只想閱覽，沒有要求更正；第二件我請另一個一般協會乙更正我在乙的地址，不要給我副本。第三件我是外部民眾，想向縣府申請它持有的乙會員大會紀錄，只要可公開部分。';
 const r=f(q);a.match(get(r),/查閱本人資料：受理後 15 日.*更正本人資料：受理後 30 日.*縣府所持會議紀錄/);
 a.match(get(r),/延 15 日.*書面通知原因.*延 30 日.*書面通知原因/);
 a.match(get(r),/無須是該協會的會員.*可以分離/);
});
test('unclear holder choice records no data and preserves two legal branches',()=>{
 const r=f('只知道是一般協會紀錄，還不清楚我要先看我自己個資，還是要申請縣府手上已備查的會議紀錄。');
 const [my,gov]=r.choices.map(x=>f(x.question,r.subjectAccessContext));
 a.match(get(my),/查閱本人資料：受理後 15 日/);a.doesNotMatch(get(my),/縣府所持會議紀錄/);
 a.match(get(gov),/縣府所持會議紀錄另向縣府申請/);a.doesNotMatch(get(gov),/查閱本人資料：受理後/);
 a.equal(f(r.choices[0].question),null);
 a.equal(f('一般協會會員資料外洩，如何通知個資當事人？'),null);
});
