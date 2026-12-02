const a=require('node:assert/strict');
const {proxyRoute:p}=require('./meeting-proxy-by-organization');
const txt=r=>[r.summary,...r.steps.flat()].join('\n');
const general=p('商業同業公會的會員代表可以委託別人出席嗎，跟協會一樣嗎？');
a.match(txt(general),/第42條沒有商業同業公會的整場一半/);
a.match(txt(general),/不是該公會依法派定的會員代表/);
const oral=p('我們做生意的同業公會，法定會員代表臨時不來，想讓他公司同事拿單子去，大會有23個人親自到，手上有12份。誰可以代，最多幾份？');
a.match(txt(oral),/這 12 份最多計 11 份/);
const neg=p('更正，不是商業同業公會，只問一般協會大會，10個親到各拿一張書面委託，有人說最多5份，真的是這樣嗎？');
a.match(txt(neg),/這 10 份最多計 10 份/);
a.equal(neg.steps.length,1);
const mix=p('一般協會跟商業同業公會各有50位應到，兩個都23人親到、12張書面委託。想在兩場都改章，請各說能算幾個代理、能不能成會、至少多少票、同一人拿兩張怎麼算？');
a.match(mix.steps[0][1],/34 人.*23 票/);
a.match(mix.steps[1][1],/35 人.*24 票/);
a.match(txt(mix),/同一人拿兩份不能都算/);
a.match(txt(p('只問一般協會理事會，並非會員大會，不是公會；9位有5位親到，其中有人想代沒到的人按表決鍵，可以嗎？')),/不能代沒到的人表決/);
const amb=p('公會大會可以委託出席嗎？有幾個名額可以代理？');
a.equal(amb.choices.length,3);
const holds=['一般協會', '商業同業公會', '職業團體'];
for(const [i,k] of ['association','commerce','profession'].entries()){
 const r=p('櫃檯確認大會代理:'+k,amb.meetingProxyByOrgContext);
 a.match(txt(r),new RegExp(holds[i]));a.equal(r.choices,undefined);
 if(k==='profession')a.match(txt(p('那如果23個人親自到，有12張書面委託，最多能算幾張？',r.meetingProxyByOrgContext)),/最多計 7 份/);
}
a.doesNotMatch(txt(p('一般協會跟商業同業公會各有50位應到，協會23人親到、商業同業公會30人親到，各拿12張書面委託，兩個要改章、如何表決？')),/若實際有效出席 \d/);
for(const q of ['協會會員原本委託人家投票，自己後來趕到但對方已投票，還能再拿一張嗎？','那另問普通合作社，不是協會，社員大會可以請外人代出席嗎？','協會的章程沒寫改會址，會員大會可不可以先開在別處？','我們是職業工會，開大會可以出委託書嗎？'])a.equal(p(q,mix.meetingProxyByOrgContext),null,q);
console.log('委託代理分流、數字、索引、接續及反例通過');
const guestCases=["商業同業公會的會員代表大會開會，非會員代表的公司員工可以列席發言嗎？","公司派我跟著去商業公會的會員代表大會，我沒被指派成代表，但董事叫我代他投票，也想把我們公司的情況說明一下，要怎麼辦？","公司有派其他人當商業同業公會會員代表，我是該公司員工，只想坐一旁聽、被問到再說明，沒有要代理投票。要問誰？","不是工會，是商業同業公會。我是公司員工不是會員代表，會前可否請秘書處安排座位、上台說明、留在會場、還能投票嗎？"];
for(const q of guestCases){
 const r=p(q);a.equal(r?.questionState?.focus,'cross-commercial-guild-guest',q);
 a.match(txt(r),/章程.*未被派為會員代表.*不能代投/s);
 a.match(txt(r),/原代表喪失原資格/);
}
const guestCtx=p(guestCases[0]).meetingProxyByOrgContext;
a.equal(p('那如果我只想說明一下公司的提案、不代投，先跟誰登記？',guestCtx)?.questionState?.focus,'cross-commercial-guild-guest');
for(const q of ["更正，已正式派定為商業同業公會的會員代表，原代表還能拿選票嗎？","商業同業公會，代表本人不能到會員大會，可書面委託同公會另一位代表嗎？有23個親到，12張委託。","工業同業公會開會員代表大會，非會員代表的公司員工能列席講話嗎？","換題，佳冬鄉有多少學術文化團體？","商業同業公會的候補監事可以列席監事會嗎？"])a.notEqual(p(q,guestCtx)?.questionState?.focus,'cross-commercial-guild-guest',q);
{
 const v=["商業同業公會原代表已正式改派，當天他拿了選票但沒投，新代表已到，簽到和投票算誰？","更正，已正式派定為商業同業公會的會員代表，原代表還能拿選票嗎？","商業同業公會，公司只說想換會員代表，還沒正式派定。舊代表領了票還沒投，哪一位能投？","我們商業同業公會更換代表，原代表領了一張還沒投。新的人來了，但不知道文件有沒有完成。先算誰？","那原代表已把不記名票投下去了。可以拿出來重投嗎？","我們不是工會，是商業同業公會。公司決定改派，但沒有正式派定；原代表沒法到，可以寫一張委託書給同公會另一位代表嗎？","工業同業公會的原代表已更換，領票還沒投，應到要算誰？","不是商業同業公會，是一般協會。原會員沒有領票，新會員已到，誰能投？","商業同業公會的會員代表很多，三百多人，是不是可以分區開預備會議？","商業同業公會會員代表從23人親到、12張有效委託，最多幾張？"];
 for(const [i,state] of [[0,'confirmed'],[1,'confirmed'],[2,'pending'],[3,'unknown'],[5,'pending']]){
  const a0=p(v[i]);a.equal(a0?.questionState?.focus,'cross-commercial-guild-seat',v[i]);
  a.equal(a0.meetingProxyByOrgContext.state,state,v[i]);
 }
 const r0=p(v[3]);a.equal(r0.choices.length,2);
 const chosen=p(r0.choices[0].question,r0.meetingProxyByOrgContext);
 a.equal(chosen.meetingProxyByOrgContext.stage,'unvoted');
 a.match(txt(chosen),/避免同席拿兩張/);
 a.match(txt(p(v[4],chosen.meetingProxyByOrgContext)),/不自行抽票或重投/);
 a.equal(p(r0.choices[1].question,r0.meetingProxyByOrgContext).meetingProxyByOrgContext.state,'pending');
 for(const q of v.slice(6))a.notEqual(p(q,chosen.meetingProxyByOrgContext)?.questionState?.focus,'cross-commercial-guild-seat');
}
a.equal(p('另問，改口是商業同業公會，不是職業工會。原代表已被正式改派，辦理當天他拿了選票但沒投，新代表已到，是不是只能其中一人投？').meetingProxyByOrgContext.state,'confirmed');
