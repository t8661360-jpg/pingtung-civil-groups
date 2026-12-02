const a=require('node:assert/strict'),{charterAmendmentVoteCheck:r}=require('./association-charter-counted-consent');const q=["一般協會理事會投票三比三，主席說自己多投一票改成四比三。議案只是借會址不是修章，能記通過嗎？","更正，不是借會址，是會員大會改章程，出席三分之二同意但協會已經辦社團法人。主席說不用重算，這樣能報備嗎？","更正，我們不是要搬地址，是已辦法院法人登記後這次會員大會修章，四十位有三十位出席、二十位同意。還有會費調整及修章報備，都能送嗎？","已經在法院辦法人登記的協會，會員大會改章程，全體40人、出席30位、23票同意，可以報了嗎？","還沒辦法院法人登記、只有縣府立案的協會，會員大會要變更章程，四十位中三十位到場、二十人贊成，通過了嗎？","已辦法院法人登記的社團法人，會員大會修章，全體40人、20位出席、20位同意，可以嗎？","我們協會有法院法人登記，會員大會改章程，120人中有90人出席、91票同意，如何報？","普通合作社會員大會改章程，40位有30位出席20位同意，可以報嗎？","已辦法院法人登記的社團法人，會員代表大會修章，出席三分之二同意可嗎？","已辦法院法人登記的協會，沒有開會員大會，想用書面同意25人改章程。","更正，不是要改章程，只搬會址，已經是社團法人，會員大會出席三分之二同意。"];
for(const i of [0,7,8,9,10])a.equal(r(q[i]),null,q[i]);
a.match(r(q[1]).summary,/不能把修章報成已通過/);
const x=r(q[2]);a.match(x.summary,/30 人出席，至少 23 人同意，你提供 20 人/);a.match(x.steps.flat().join(' '),/會費和修章分開看/);a.match(x.steps.flat().join(' '),/獨立/);
a.match(r(q[3]).summary,/同意比例達門檻/);a.match(r(q[4]).summary,/同意比例達門檻/);a.match(r(q[4]).steps.flat().join(' '),/人民團體法第27條/);a.match(r(q[5]).summary,/沒有達標/);a.match(r(q[6]).summary,/不相容/);
console.log('Charter vote, legal status, Chinese numbers and exclusions pass');

const c1=r('法院已登記的社團法人，會員大會全體92人、出席53人、同意39人修改章程，這票數夠嗎？');
a.match(c1.summary,/53 人出席，至少 40 人同意/);a.equal(c1.charterVoteContext.total,92);
const c2=r('我們只有縣府立案，沒有法院法人登記；全會95人到57人，37人贊成改章並搬到同路另一個門牌。縣府收到文件，銀行跟稅籍是不是可以先改？');
a.match(c2.summary,/57 人出席，至少 38 人同意/);a.match(c2.steps.flat().join(' '),/收文號不等於核備/);
const c3=r('更正：沒有法院法人登記，只有縣府立案。',c1.charterVoteContext);
a.match(c3.summary,/同意比例達門檻/);a.match(c3.steps.flat().join(' '),/人民團體法第27條/);
a.equal(r('換一題：協會資料可以向縣府申請嗎？',c1.charterVoteContext),null);
a.equal(r('不清楚有沒有法院法人登記，會員大會總共95人，57人出席，37票同意改章程。'),null,'avoid assuming what kind of group if not stated');
a.equal(r('只有縣府立案的協會正準備改會址。沒有要改章程。會員大會出席57人，37票同意。'),null);

a.match(r('已在法院登記的社團法人，總共96人、到57人、42人贊成改章程，縣府收文之後銀行可以先換印鑑嗎？').summary,/57 人出席，至少 43 人同意/);
a.match(r('我們已在法院辦了法人登記、個人會員114人，會員大會68人出席，50人贊成改章程，還差幾票？').summary,/至少 51 人同意/);
const unsaid=r('我們社團有沒有法院法人登記還沒查到，會員大會68人出席，50人贊成改章程。');
a.equal(unsaid.choices.length,3);
a.match(unsaid.steps.flat().join(' '),/至少 46 人同意.*至少 51 人同意/);
a.match(r(unsaid.choices[0].question).summary,/同意比例達門檻/);
a.match(r(unsaid.choices[1].question).summary,/不能把修章報成已通過/);
a.match(r(unsaid.choices[2].question).summary,/不直接用全體會員大會的門檻換算/);
a.equal(c1.guarded,undefined,'checked local result should not be sent to AI routing');

const suffix='會員大會全體50人，30人出席，20人同意修章，這樣有過嗎？';
const current=r('我們不是只有縣府立案，已在法院登記成社團法人。'+suffix);
a.equal(current.charterVoteContext.status,'member');a.match(current.summary,/至少 23 人同意/);
a.match(r('已在法院登記成社團法人，不是只有縣府立案。'+suffix).summary,/至少 23 人同意/);
a.match(r('之前不確定有沒有法院法人登記，剛查過，已完成法院法人登記。'+suffix).summary,/至少 23 人同意/);
const filedOnly=r('只有縣府立案的一般協會。'+suffix);
a.match(r('更正：我們不是只有縣府立案，已完成法院法人登記。',filedOnly.charterVoteContext).summary,/至少 23 人同意/);
a.match(r('更正：不是30人出席，是27人出席。',current.charterVoteContext).summary,/27 人出席，至少 21 人同意/);
a.match(r('已辦法院法人登記，會員大會全體50人，原本以為30人出席，翻簽到簿才知道是27人出席，20人同意修章，可以報嗎？').summary,/27 人出席，至少 21 人同意/);
a.match(r('法院已登記的社團法人，會員大會總共87個人，49個人到會，36個人同意修章，能辦嗎？').summary,/49 人出席，至少 37 人同意/);
a.match(r('只有縣府立案的一般協會，會員大會總共84位、55位到、37位同意改章，要搬到新門牌；收到縣府文件就能改印鑑嗎？').summary,/55 人出席，至少 37 人同意/);
