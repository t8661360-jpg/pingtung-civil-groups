const {test}=require('node:test');const assert=require('node:assert/strict');
const r=require('./commercial-convener-meetings').route;
test('Chair or supervisor convenor wilfully missing more than two meetings affects the named office',()=>{
 for(const [q,title] of [
 ['商業同業公會的監事會召集人，無故未依規定召開監事會超過二個會次，要解除什麼職務，還是直接連監事也不是？','監事會召集人'],
 ['我們商業同業公會的常務監事負責揪開監事會，他沒理由三個會次都沒開，是不是就不能當召集人了？','監事會召集人'],
 ['理事長會次漏了三個，而且沒有理由。是商業同業公會的理事會，這個召集職務如何處理？','理事長'],
 ['商業同業公會理事長無故未依法召開理事會超過二個會次；他要解除什麼職務，理事是否也沒了？','理事長'],
 ['商業同業公會的理事長無故沒有召集理事會，前後三個會次都沒開。多久本來要開一次，是否視同辭理事長，還一定要他親自提辭職書嗎？','理事長'],
 ['更正，不是監事缺席，是商業同業公會的監事會召集人連續三個會次無故沒有召集，是否視同辭職？','監事會召集人']
 ]){const a=r(q);assert.match(a.summary,new RegExp('視同辭職，應解除'+title));assert.match(JSON.stringify(a.steps),/不等於理事或監事資格一律喪失/);}
});
test('Exactly two, uncertain justification, and terminated chair versus individual absence',()=>{
 assert.match(r('商業同業公會監事會召集人無故沒開剛好兩個會次，沒有第三次，符合施行細則第28條視同辭職嗎？').summary,/還未達細則第 28 條/);
 assert.match(r('商業同業公會的理事長三個會次未召集理事會，是否視同辭職？').summary,/未確認原因/);
 const a=r('商業同業公會召集人無故沒開監事會三個會次；同時另一位普通監事在有開會的時候連續缺席滿兩次且無公假。兩個人分別怎麼辦，有誰要改推、誰要請候補遞補？');
 assert.match(a.summary,/另行改推監事會召集人/);assert.match(JSON.stringify(a.steps),/連續缺席滿兩個會次.*候補依序遞補/);
});
test('Do not hijack other topics, voluntary resignations, or convened but failed meetings',()=>{
 for(const q of ['一般協會理事長無故三次沒召開理事會，應如何解除？','工業同業公會理事長無故三次沒召開理事會，視同辭職嗎？','商業同業公會理事長自願請辭，理事會投票門檻多少？','不是召集人沒開會。商業同業公會有一個一般監事連續缺席滿兩個會次，沒有公假，是否視同辭職？','商業同業公會監事長談何時開會員大會、如何召集？'])assert.equal(r(q),null,q);
});

test('Lawfully convened but failed quorum is not failure to convene, including in a mixed count',()=>{
 for(const q of ['商業同業公會理事長依法召集三次理事會，出席不足全流會，能不能用無故未召集的規定解除他的理事長職務？','我們商業同業公會都照規定有叫理事來，三次人湊不齊沒開成，這樣也能算會長三次都不開嗎？','同樣三次是依法召集但不到開會門檻，不是理事長沒通知。是商業同業公會的理事會，還會不會當成視同辭職？'])assert.match(r(q).summary,/不能把已依法召集/);
 assert.match(r('商業同業公會理事長兩次無故沒召集，第三場依法通知的理事會卻出席不夠流會，是否超過二次？').summary,/尚未達/);
});

test('A rejected three is never counted as an actual third meeting',()=>{
 for(const q of [
 '更正：是商業同業公會理事長兩次沒理由不召集理事會，不是三次。是不是已經失去理事長職？',
 '同樣是商業同業公會理事長沒理由沒召集理事會，但只發生兩次，不是三次。是不是已經視同辭職？'
 ])assert.match(r(q).summary,/還未達/,q);
 assert.match(r('我們是商業同業公會，阿長好幾次都沒叫大家開理事會，也沒交代理由。三次這樣，他是不是不能繼續做理事長？').summary,/視同辭職/);
});
