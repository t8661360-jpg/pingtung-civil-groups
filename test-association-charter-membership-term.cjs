'use strict';
const a=require('node:assert/strict');
const {route}=require('./association-charter-membership-term');
const first=route('協會章程不准會員退會，理事會又想把他除名，這兩件事都可以由理事會決定嗎？');
a.match(first.steps[0][1],/結社自由包含不參與.*保留送達/);
a.match(first.steps[1][1],/危害團體情節重大.*過半數出席.*三分之二/);
a.match(first.steps[2][1],/事務年度終.*預告期間不得超過6個月/);
a.match(route('協會理事會可先把會員除名嗎？章程又說不准退會。').steps[0][0],/^除名/);
const next=route('協會修改理事長任期已經過大會，但忘了報縣府；這一屆能直接適用新任期嗎？');
a.match(next.steps[0][1],/30日內報主管機關核備.*沒有報送不等於當然無效/);
a.match(next.steps[1][1],/不是|不能把任期長度和連任/);
const [newTerm,later]=next.choices.map(c=>route(c.question));
a.match(newTerm.summary,/同次改選產生的新一屆/);
a.match(later.summary,/次屆適用/);
a.ok(!newTerm.choices&&!later.choices);
a.equal(route('合作社章程不准社員退會，理事會又要除名，可以嗎？'),null);
a.equal(route('協會修章延長任期已完成核備，本屆可用嗎？'),null);
a.equal(route('協會理事會想除名，會費和退會費怎麼算？'),null);

;{
 const eq=require('node:assert/strict');
 const parse=require('./association-charter-membership-term').route;
 const focus='court-member-withdrawal-notice';
 for(const q of [
  '已在法院完成社團法人登記，章程要求社員退社預告七個月。這個期間合法嗎？',
  '不是等事務年度終了，章程是寫提前七個月告知才能退，我們法院登記成社團法人了，七個月可以嗎？',
  '法院登記的社團法人，想退會。章程規定提前7個月告知，合不合規、通知交誰、總會要投票嗎？'
 ]){
  const a=parse(q);eq.equal(a?.questionState?.focus,focus);eq.match(a.summary,/7個月超過/);eq.match(JSON.stringify(a.steps),/留副本、收件或送達證明/);
 }
 const exit=require('./association-membership-exit-sequence');
 eq.equal(exit('法院登記的社團法人，想退會。章程規定提前7個月告知，合不合規、通知交誰、總會要投票嗎？'),null);
 const a=parse('已在法院完成社團法人登記，章程要求社員退社預告六個月。光看這個期間有沒有超過法定上限？');
 eq.equal(a?.questionState?.focus,focus);eq.match(a.summary,/6個月沒有超過/);
 for(const q of [
  '一般協會未在法院辦理社團法人登記，章程要求退會提前七個月可以嗎？',
  '普通合作社章程要求社員退社提前六個月可以嗎？',
  '法院登記的社團法人章程要求退社提前六個半月，可以嗎？',
  '法院登記的社團法人章程退社預告是六個月還是七個月？',
  '準備向法院登記成社團法人，現在章程要求退社預告六個月，可以嗎？',
  '法院登記的社團法人章程要求退社提前6個月1天，可以嗎？',
  '法院登記的社團法人章程事務年度終了可以退社嗎？'
 ])eq.notEqual(parse(q)?.questionState?.focus,focus);
}
