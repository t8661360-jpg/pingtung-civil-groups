const a=require('node:assert/strict');
const {reassignment:route,rememberCommercialRepresentative:remember}=require('./professional-guild-meeting-rules');
for(const q of [
 '不是合作社，是商業同業公會，會議通知已送出，代表被改派、新代表也可能不來、舊代表已簽委託，會議要改期還是補通知，出席和票怎麼記？',
 '如果已改派呢？商業公會的通知發給舊代表，舊代表也想代投。',
 '商業同業公會，新的公司代表已派任，但舊的不願交東西、還要代投，通知送過舊人，要通知哪位、能用舊的勾選單、可否算出席？',
 '會員大會要算誰出席，舊代表可以代投？我們是商業同業公會，會員公司換了代表，舊代表已辭任。'
]){
 const v=route(q);
 a.match(v?.summary||'',/喪失.*不能.*出席/,q);
 a.match(v.steps.flat().join(' '),/十五日前通知/);
}
const p=remember('商業同業公會，公司沒改派，僅會員代表請假，能委託嗎？');
const yes=route('更正，不是請假，是已經正式改派，原來的代理表還有效嗎？',p);
a.match(yes?.title||'',/不能沿用/);
a.match(route('如果正式改派還沒完成，只是打算換人呢？',yes.commercialRepresentativeContext)?.summary||'',/不能先用新人/);
for(const q of ['工業同業公會已改派代表，舊委託可以用嗎？','信用合作社已改派代表，出席算誰？','換個問題，萬丹鄉有多少同業公會？','一般協會改派代表，會費誰繳？','商業公會的員工不是會員代表，能替代表投票嗎？'])a.equal(route(q,p),null,q);
console.log('Commercial association: effective reassignment, proxy, correction and negative controls passed');
a.equal(route('換題，商業同業公會理事長兼任一間會員公司的代表，已離職，派新代表但他沒當理事，理事長位子、候補、補選與通知怎麼辦？'),null);
