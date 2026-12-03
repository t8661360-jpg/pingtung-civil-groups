const test=require('node:test'),a=require('node:assert/strict'),{coopOrdinaryAssemblyProxy:f}=require('./meeting-proxy-by-organization.js');
const q='普通合作社前幾天有31名社員，15人在場另1人合法委託給在場社員，可不可以開一般社員大會、如果同意數8是過半嗎、同一個在場社員能再拿一張委託嗎？';
const follow='補充，剛才那張並沒有書面，實到還是15位。那今天決議可以成立嗎、晚點補交可不可以、不能開是否可以直接改通信表決、要等流會幾次、若改下星期同樣由理事會召集要幾天前書面通知？';
test('ordinary cooperative quorum and vote are separate',()=>{const r=f(q);a.match(r?.summary??'',/31 位社員至少要 16 位.*合計 16 人.*可以成會.*至少 9 票.*8 票未過半/);a.match(JSON.stringify(r.steps),/最多代理一人/);});
test('no written proxy on the same meeting no longer counts toward quorum',()=>{const a1=f(follow,f(q).meetingProxyByOrgContext);a.match(a1.summary,/15 人親到.*不足/);a.match(JSON.stringify(a1.steps),/事後補交倒算出席.*流會二次以上.*至少十日.*會前七日/s);a.equal(f(follow,null),null);});
test('ordinary attendance not used as a shortcut for special decisions or changed entities',()=>{const prior=f(q).meetingProxyByOrgContext;for(const z of [q.replace('社員大會','社員代表大會'),q.replace('普通合作社','信用合作社'),q+'另外要修章。','換題，一般協會沒有書面委託','補充，另問監事會沒有書面'])a.equal(f(z,prior),null,z);});
test('bare ballot figure is explicitly conditional in the colloquial variant',()=>{
 const r=f('普通合作社31名社員，現場15人加一張由在場社員持有的有效書面委託，社員大會是否成會、8票過嗎、同一人可拿兩張委託書嗎？');
 a.match(r?.summary??'',/16 人.*可以成會.*至少 9 票.*若你說的是同意票，8 票未過半/);
});
