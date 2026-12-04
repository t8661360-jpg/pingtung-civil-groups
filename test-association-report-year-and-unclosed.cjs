'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const f=require('./association-finance-meeting-month.js').reportingPeriodFirst;
const y='一般協會要做115年度收支決算表，報表填哪一天到哪一天？理事會編製期限何時？';
test('explicit ROC year determines the report period, not the meeting date',()=>{const a=f(y);assert.match(a.summary,/民國115年1月1日至12月31日.*民國116年3月31日前/);assert.match(a.summary,/不是開會日或一律送件期限/);});
test('Western year is not converted into a fictitious ROC year',()=>{assert.match(f(y.replace('115年度','2026年度')).summary,/西元2026年1月1日至12月31日.*西元2027年3月31日前/);});
test('informal rewording preserves explicit year',()=>{assert.match(f('一般協會要把115年一整年的進帳和開銷報出去，不是每個月。要填哪個起訖、會計報告是年底過後幾個月內先編？').summary,/民國116年3月31日/);});
test('corrected report is interim with no completed April closing',()=>{let a=f('更正，只問一般協會今年1月到4月底的期中收支，不是去年全年決算，還沒結算。期間怎麼填？也要套年度終了後三個月嗎？');assert.match(a.summary,/不用套年度終了後三個月.*最後確實結帳的日期.*不要把所提月底直接填成已結帳/);});
test('public aid and cooperative questions are excluded',()=>{for(const q of [y.replace('一般協會','普通合作社'),y.replace('收支決算表','補助核銷年度決算表')])assert.notEqual(f(q)?.title,'按這份報表的年度填期間');});
