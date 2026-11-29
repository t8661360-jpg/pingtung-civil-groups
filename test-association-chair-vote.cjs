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
