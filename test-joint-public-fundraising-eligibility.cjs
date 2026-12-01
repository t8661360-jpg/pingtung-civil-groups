const a=require('node:assert/strict'),{route}=require('./joint-public-fundraising-eligibility');
for(const q of ['協會跟合作社都可以對外募款嗎','協會和合作社可以辦勸募嗎','一個學會跟合作社合辦公開募款，不想把錢進協會帳戶，想用個人帳戶代收，再從補助這邊先墊；那要誰申請、什麼時候能開收、錢跟收據如何分開？','公開邀捐能不能都寫合作社及協會名義？']){
 const r=route(q);
 a.match(r?.summary||'',/只有立案不夠.*不等於已符合勸募資格/,q);
 a.match(r.steps.flat().join(' '),/二十一日前.*不是送件就能先公開收款.*捐款專戶/);
}
const first=route('協會和合作社可以辦勸募嗎');
a.match(route('更正，不是公開募款，是外面廠商自己捐，沒有邀請。',first.jointPublicFundraisingContext)?.summary||'',/只是對方主動捐/);
for(const q of ['換個問題，佳冬鄉多少學術文化團體？','不是合作社，是社區發展協會，要對外募款如何申請？','合作社自己的股金如何募集？','信用合作社和協會要不要對外募款？','基金會依法募款多久辦結？'])a.equal(route(q,first.jointPublicFundraisingContext),null,q);
console.log('Joint public fundraising eligibility and passive-donation changes passed');
