'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {route,announcedLate,associationPaperCustody:f}=require('./election-objection-preservation');
const open='一般協會章程規定紙本通訊選舉，理事會開票前44天審定名冊，30天前依名冊寄紙本票。現在法院爭訟未結，任期已滿且改選完，能銷毀嗎？參加者提出異議的期限是什麼，正式宣布日期不知道。';
const all=q=>JSON.stringify(q);
test('開票前與結果正式宣布後不可共用日期',()=>{
 for(const q of [open,'一般協會開票前44天也有選務異議，正式公布結果那天不知。','結果第十八天才會公布','距公告網站18天但根本還沒正式宣布結果','宣布結果超過15天了嗎','如果正式宣布結果第18天']){
  a.equal(announcedLate(q),false,q);
 }
 for(const q of ['協會選舉正式宣布結果後第十六天','一般協會，距正式宣布結果已經第18天','結果已正式公布逾15日'])a.equal(announcedLate(q),true,q);
 a.doesNotMatch(all(route(open)),/你說結果已宣布超過/);
});
test('兩個通訊期限、全票雙簽、爭訟保存及更正能合答',()=>{
 const x=f(open);a.match(x.summary,/不能自行銷毀/);
 a.match(all(x),/開票前44天審定名冊，不足45天.*開票前30天寄票，符合30天.*全部紙本選票.*主席與監票員共同驗簽.*還不能說15日已過/);
 const y=f('只更正名冊在開票前45天審定，爭訟還沒結。',x.paperCustodyContext);
 a.match(all(y),/不能自行銷毀.*開票前45天審定名冊，符合45天.*開票前30天寄票/);
 const z=f('只更正已確認沒有爭訟、任期已屆滿且下一屆確實改選完，紙本選票可以銷毀嗎？',y.paperCustodyContext);
 a.match(z.summary,/可由團體依規定自行銷毀/);
 a.equal(f('換新題：一般合作社社員大會何時通知？',z.paperCustodyContext),null);
});
test('臨界日期不從另一子問題移植，問缺項不猜',()=>{
 const x=f('一般協會章程載紙本通訊選舉，開票前30天已寄紙票，不確定名冊在第44還是45天審定。選票已封且任期滿並改選，不確定有無爭訟。');
 a.match(x.summary,/先保持封存/);
 a.match(all(x),/確認實際提前幾天.*開票前30天寄票/);
 const y=f('一般協會紙本通訊改選，審名冊開票前44日、寄票日期未知，官司還沒完，能銷毀嗎？章程規定紙本通訊。');
 a.match(all(y),/不足45天/);a.doesNotMatch(all(y),/開票前44天寄票/);
});
