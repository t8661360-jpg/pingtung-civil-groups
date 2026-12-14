const {test}=require('node:test'),a=require('node:assert/strict');
const {statedAssociationSeats:f,statedCoopBoard:g}=require('./meeting-separate-quorum.js');
const known='一般協會章程9席理事，已有2席正式出缺，剩7人，開理事會要幾人出席？';
test('frozen #50: count charter seats, distinct from remaining and personally present',()=>{
 let r=f('協會理事只剩5人出席3人可以開會嗎');
 a.match(r?.summary??'',/在任 5 人、實到 3 人.*還要查章程/);
 r=f(known);a.match(r?.summary??'',/章程 9 席.*至少 5 位.*在任 7 人.*尚未提供.*實到/);
 r=f('一般協會章程九席理事，有二人請假，理事會只來四人，可以開會嗎？');
 a.match(r?.summary??'',/至少 5 位.*實到 4 人.*未達/);
 r=f(known.replace('剩7人','剩12人'));a.match(r?.summary??'',/矛盾/);
});
test('bare count ordinary coop board and supervisory board are not association rules',()=>{
 for(const role of ['理事','監事']){
  const r=g('合作社'+role+'9人出席4人可以開會嗎');
  a.match(r?.summary??'',/共 9 人，至少 5 人出席；實際 4 人，不能成會/);
  a.ok(r.refs.some(x=>x.source.endsWith('flno=53')));
  if(role==='監事')a.ok(r.refs.some(x=>x.source.endsWith('flno=54')));
 }
 const r=g('普通合作社理事七人出席四人可以開會嗎？');a.match(r?.summary??'',/至少 4 人.*實際 4 人.*已達出席門檻/);
});
test('no takeover of special or mixed meetings or post-arrival votes',()=>{
 for(const q of [known.replace('一般協會','商業公會'),known+'另問會員大會。',known.replace('開理事會','要選理事')])a.equal(f(q),null,q);
 for(const q of ['信用合作社理事9人出席4人可以開會嗎','合作社社務會理事9人出席4人可以開會嗎','合作社理事9人出席4人可以委託代理算成會嗎'])a.equal(g(q),null,q);
});
