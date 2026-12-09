'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./association-finance-record-retention').strictDisposal;
const unsure='老帳本和統計表都11年了，沒有講團體是一般協會或商業公會，也不知道有沒有特殊永久保存規定。現在可以丟嗎？';
test('unknown classification prevents destruction; safe options do not grant an exception',()=>{const x=r(unsure);a.match(x.summary,/先不要銷毀/);a.equal(x.choices.length,2);for(const z of x.choices)a.match(r(z.question)?.summary??'',/仍先保留/);});
test('known association decision closure and actual date',()=>{const x=r('一般社會團體那本年度帳簿是2016年決算程序於2017年3月31日辦完，今天2026年12月9日；沒未結事項、非永久。滿十年沒、幾日才到、可先銷嗎？');a.match(x?.summary??'',/未滿十年.*2027-03-31/);});
test('cross organization does not treat permanently retained statements as temporary',()=>{const x=r('甲一般協會的會計憑證決算完9年11月、乙商業公會的臨時性會計憑證已6年，乙資產負債表也同年。兩邊能不能丟、各從何時算、乙要經誰點驗、丟之前可否把整本有個資掃描貼群組？');a.match(JSON.stringify(x.steps),/未達十年.*五年.*資產負債表永久.*監事會點驗.*不貼群組/);});
test('correction names only the association files; no carry into unrelated searches',()=>{const prior={both:true};a.match(r('更正，甲第一份普通憑證變成年度決算程序完畢只有9年11月，第二份帳務仍未結，乙不變；先處理哪份，哪份不能銷？',prior)?.summary??'',/兩份都先留.*乙/);for(const q of ['換題，一般協會要開理事會，幾天前通知？','商業公會有哪些調查統計的法定任務？','一般合作社舊收據11年是否可銷毀？'])a.equal(r(q,prior),null);});
