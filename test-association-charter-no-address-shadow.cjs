const a=require('node:assert/strict'),{charterAmendmentVoteCheck:r}=require('./association-charter-counted-consent');const q=["一般協會理事會投票三比三，主席說自己多投一票改成四比三。議案只是借會址不是修章，能記通過嗎？","更正，不是借會址，是會員大會改章程，出席三分之二同意但協會已經辦社團法人。主席說不用重算，這樣能報備嗎？","更正，我們不是要搬地址，是已辦法院法人登記後這次會員大會修章，四十位有三十位出席、二十位同意。還有會費調整及修章報備，都能送嗎？","已經在法院辦法人登記的協會，會員大會改章程，全體40人、出席30位、23票同意，可以報了嗎？","還沒辦法院法人登記、只有縣府立案的協會，會員大會要變更章程，四十位中三十位到場、二十人贊成，通過了嗎？","已辦法院法人登記的社團法人，會員大會修章，全體40人、20位出席、20位同意，可以嗎？","我們協會有法院法人登記，會員大會改章程，120人中有90人出席、91票同意，如何報？","普通合作社會員大會改章程，40位有30位出席20位同意，可以報嗎？","已辦法院法人登記的社團法人，會員代表大會修章，出席三分之二同意可嗎？","已辦法院法人登記的協會，沒有開會員大會，想用書面同意25人改章程。","更正，不是要改章程，只搬會址，已經是社團法人，會員大會出席三分之二同意。"];
for(const i of [0,7,8,9,10])a.equal(r(q[i]),null,q[i]);
a.match(r(q[1]).summary,/不能把修章報成已通過/);
const x=r(q[2]);a.match(x.summary,/30 人出席，至少 23 人同意，你提供 20 人/);a.match(x.steps.flat().join(' '),/會費和修章分開看/);a.match(x.steps.flat().join(' '),/獨立/);
a.match(r(q[3]).summary,/同意比例達門檻/);a.match(r(q[4]).summary,/同意比例達門檻/);a.match(r(q[4]).steps.flat().join(' '),/人民團體法第27條/);a.match(r(q[5]).summary,/沒有達標/);a.match(r(q[6]).summary,/不相容/);
console.log('Charter vote, legal status, Chinese numbers and exclusions pass');
