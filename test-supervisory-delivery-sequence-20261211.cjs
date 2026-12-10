const {test}=require('node:test'),a=require('node:assert/strict'),{supervisorAuditCorrection:f}=require('./association-record-disclosure.js');
const [A,B,C,D,E]= ["一般協會不是只算年度決算。每次開理事會要不要提出經費收支和工作進度？理事會是否送監事會？監事發現不當要送給誰？", "一般協會案子做多少、錢怎麼花，理事開會每次都要講嗎？監事覺得帳不對，先請理事會改還是直接叫會員大會處理，理事不理怎樣？", "我們不是合作社，是普通協會；監事會就平常收支已經把糾正意見送理事會，但理事會不處理。能提大會嗎、能自己把錢追回嗎、要不要等年底決算才看？", "更正，還沒把監事會的糾正意見送給理事會，其他不變；現在先做哪一步？", "換一題：一般協會年度決算，不是例行財務監察，會員大會以前要先給監事會看嗎？"];
const s=r=>r.steps.flat().join(' ');
test('每次審議工作及收支，白話也適用',()=>{for(const q of [A,B])a.match(s(f(q)),/每次理事會都應提出經費收支和工作執行/);});
test('未送覆蓋先前已送及未處理兩項',()=>{const first=f(C);a.match(first.summary,/已把糾正/);const c=f(D,first.associationDisclosureRecordContext);a.match(c.summary,/還沒送.*先由監事會/);a.equal(c.associationDisclosureRecordContext.given,false);a.equal(c.associationDisclosureRecordContext.stalled,false);});
test('監事個人不能依17條直接追回，新題或不同團體不攔截',()=>{a.match(s(f(C)),/沒有授權監事個人自行追回/);a.equal(f(E,f(C).associationDisclosureRecordContext),null);a.equal(f(A.replace('一般協會','普通合作社')),null);});
