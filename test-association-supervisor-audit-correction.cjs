'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{supervisorAuditCorrection:r}=require('./association-record-disclosure');
const direct='一般協會監事會發現理事會的支出不當，應先向哪個會議糾正、理事會不處理怎麼辦？';
const oral='咱們協會的監事看出花費有問題，書面給理事會，對方已讀不理。可以帶去大會請大家審嗎？';
const correction='更正，不是會員大會自己先查帳，是協會監事會查到帳的問題；要直接報縣府還是先提出糾正給理事會？';
for(const q of [direct,oral,correction])test(q,()=>{const x=r(q);a.match(x.summary,/理事會.*(?:會員（代表）大會)/s);});
test('補問保留監事會身分，不公開個資',()=>{
 const prior=r(oral).associationDisclosureRecordContext,x=r('那，可否把完整收據、所有受補助人的電話放群組證明？',prior);
 a.match(x.summary,/沒有處理時.*審議/);
 a.match(JSON.stringify(x.steps),/不要把完整收據.*貼群組/);
 a.equal(r('換題，普通合作社監事看出預算問題，能開社員大會嗎？',prior),null);
});
test('原件與團體監查程序分開',()=>{
 const x=r('我是一般協會監事，理事會花的活動費我可以查會計憑證嗎、原件能不能拿回家、發現不當先提給誰、對方不處理找誰、可否放全份在會員群組？');
 a.match(JSON.stringify(x.steps),/不要自行把整套帶回家/);
 a.deepEqual(x.refs.map(x=>x.source.split('=').at(-1)),['17','21','22','5','20']);
});
