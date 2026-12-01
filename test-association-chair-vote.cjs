'use strict';
const assert=require('node:assert/strict');
const {chairVote:f}=require('./association-chair-vote');
for(const [q,terms] of [
 ['理事會開會，理事長可以不投票嗎，可否同數時誰決定',['平手不等於通過','第29條','已有效採用']],
 ['九名理事，理事會五人出席含主席，兩票贊成兩票反對，主席不投票時議案過了嗎？',['出席5人至少需3票同意','沒有過半']],
 ['九名理事，理事會六人出席，二票同意二票反對，主席還沒投票，能再投嗎？',['出席6人至少需4票同意','仍未達過半']],
 ['理事長已經算在同意票了，結果三票比三票，還能再投一票打破平手嗎？',['不得再因平手加投第二票']],
 ['如果是互選理事長兩個人同票，也是讓主席補投嗎？',['按選舉規定抽籤','人民團體選舉罷免辦法第15條']]
]) for(const x of terms) assert.ok(JSON.stringify(f(q)).includes(x),q+' '+x);
for(const q of ['合作社理事會四票對四票，主席可以再投嗎','協會的理事會多久一次','協會要選理事長，要用無記名投票嗎？'])assert.equal(f(q),null,q);
console.log('association chair vote tests passed');
const {tieDispatch}=require('./association-chair-vote');
const dispatchCases=["我們還不是選理事長，是先選理事。理事剩一席，最後兩人票數一樣，兩個都沒到場；主席說讓理事會後來決定，這樣可以嗎，唱票寫錯怎麼辦？","換個問題，我們不是選舉，是例行理事會同票，一半贊成一半反對，案子算過了嗎？","不是投議案，是協會理事開會互選理事長，有人選前說不想當，有人離席，票數平手怎麼辦？","協會開會碰到票數一樣，要重投還是抽籤？","合作社社員大會選理事票數相同可以抽籤嗎？","協會理事會表決規定，主席已經投了，同票還能再投嗎？"];
const longChair="更正，是理事已經當選並召開理事會互選理事長。兩人同票，一個人選前說不想當，另一個離場，先算誰實際有票、重選還是抽籤、當天可以由誰主持顧票？";
const disp=(q)=>{const ans=tieDispatch(q);return [ans.title,ans.summary,...ans.steps.flat()].join(' ')};
assert.match(disp(dispatchCases[0]),/會員大會選理監事.*先核.*主席或主持人代抽.*候補順序/);
assert.match(disp(dispatchCases[1]),/一般議案平票.*沒.*較多.*主席不能投第二票/);
assert.match(disp(dispatchCases[2]),/互選理事長同票.*離席.*書面提出/);
assert.match(disp(longChair),/互選理事長同票.*清點.*主席應即宣布散會.*誰負責監票/);
const dispatchMenu=tieDispatch(dispatchCases[3]);
assert.equal(dispatchMenu.choices.length,4);
for(const x of dispatchMenu.choices)assert.ok(tieDispatch(x.question));
assert.match(disp(dispatchMenu.choices[1].question),/會員大會一般議案平票/);
assert.equal(tieDispatch(dispatchCases[4]),null);
assert.equal(tieDispatch(dispatchCases[5]),null);
assert.equal(tieDispatch('國際公會選理事平手怎麼辦？'),null);
assert.equal(tieDispatch('同一期會員大會多久開一次？'),null);

const {chairQuorum}=require('./association-chair-vote');
const absentChair='理監事改選後第一次理事會，理事八個到四個，監事也來了三個，可以湊出席推理事長嗎？候補理事在旁聽也算嗎？';
assert.match(chairQuorum(absentChair).summary,/不能委託代投.*至少要5位.*目前4人沒有過半/);
const nonMember='我們不是要選會員代表，是新理事要推理事長。監事召集人想幫投一票，一位理事說可交委託書，候補理事也想算出席，票數一樣可給舊理事長補投嗎？';
assert.match(JSON.stringify(chairQuorum(nonMember)),/真正同票才抽籤.*不是給舊理事長多投一票/);
const mixed='協會新任理事會要互選理事長，理事共9人，只有4位理事本人出席。旁邊兩位監事也簽到，能否先投票、再到銀行換印鑑？';
assert.match(chairQuorum(mixed).summary,/至少要5位.*目前4人沒有過半/);
assert.match(JSON.stringify(chairQuorum(mixed)),/銀行印鑑等合法選出再辦/);
const context=chairQuorum(absentChair).associationChairQuorumContext;
assert.match(chairQuorum('更正一下，是一般協會，有一個缺額還沒有遞補。',context).summary,/先核對章程、在任名冊/);
assert.equal(chairQuorum('換一題，監事辭職了，候補可以遞補嗎？',context),null);
assert.doesNotMatch(chairQuorum('一般協會理事會選理事長，理事共9人，來了5位監事旁聽，理事數還沒確認，這樣到場人數夠嗎？').summary,/人數達門檻/);
for(const q of ['商業同業公會的理事會互選理事長，可以委託嗎？','合作社理事會選理事長可以委託嗎？','會員代表大會選理監事可以委託投票嗎？','一般協會理事會普通議案，主席已投又平手，還能再投嗎？','協會互選理事長同票，候選人不在場要如何抽籤？','協會只是開理監事聯席會，不是選理事長，監事可以算出席嗎？'])assert.equal(chairQuorum(q),null,q);
const chairNegatives=[
 '我們是一般協會，不是改選理事長。理事會九人到四人，有人附書面委託。可以先審帳、算決議嗎？',
 '一般協會今天理事會只審核支出，不是在選理事長；九個理事四個親自到，另一個人拿書面委託，可以表決嗎？',
 '更正，我說的是一般理事會，不是互選理事長；四人本人到，另一人有委託書，現在能表決補助嗎？',
 '一般協會理事會現在只在審帳，並非要推選理事長。理事九人有四人本人到，缺席的理事想交委託書，算不算五人？'
];
for(const q of chairNegatives)assert.match(chairQuorum(q,context).summary,/一般理事會程序.*不能委託/);
for(const i of [0,1,3])assert.match(chairQuorum(chairNegatives[i],context).summary,/9位.*至少要5位.*4位沒有過半/);
assert.match(chairQuorum(chairNegatives[2],context).summary,/先確認依法應出席/);
assert.ok(chairQuorum('不是會員代表大會，我們要互選理事長，理事會有候補列席，可以委託代投嗎？'));
