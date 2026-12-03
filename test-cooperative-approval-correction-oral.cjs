const {test}=require('node:test'),a=require('node:assert/strict');
const {coopClosing:f}=require('./annual-finance-filing.js');
const original='合作社年度決算原說大會沒過，更正是社員大會已經承認，主任說監事還沒簽，現在報核怎麼算？';
test('the resident corrects the approval, not the signature',()=>{const r=f(original);a.match(r.summary,/大會已正式承認.*承認後一個月.*不從監事簽署日算/);a.match(r.steps.flat().join(' '),/不把漏簽直接當成決議必然有效或無效/);});
test('past unconfirmed decision then valid approval phrased colloquially',()=>{const r=f('一般合作社的年度決算，原本有人說社員大會還沒有承認，那是昨天會議前；社員大會後來表決通過了，現在監事漏一個沒簽，何時書面報主管機關？');a.match(r.summary,/承認後一個月/);});
test('reverse correction does not declare approval',()=>{const r=f('更正，不是說決算已經過了。普通合作社社員大會還沒承認，監事都簽了，縣府資料可以填年度決算已完成嗎？');a.match(r.summary,/還沒承認決算/);});
test('pending supervisory signature is not a decision by the assembly',()=>{const r=f('一般合作社決算，社員大會尚未承認，雖然是監事會正式通過了，哪天報備？');a.match(r.summary,/還沒承認決算/);});
test('hypothetical does not assert current approval',()=>{const r=f('一般合作社決算，如果社員大會已經承認，監事沒簽如何報備？');a.doesNotMatch(r.summary,/依你提供的情況，社員大會已正式承認/);});
test('independent commercial guild and credit cooperative stay out',()=>{a.equal(f(original.replace('合作社','信用合作社')),null);a.equal(f(original.replace('合作社','商業公會')),null);});
