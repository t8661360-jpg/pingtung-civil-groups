const test=require('node:test'),a=require('node:assert/strict'),route=require('./association-address-steps.js');
test('registered association distinguishes county filing from changed court certificate',()=>{
 for (const q of [
  '協會以前有去地院辦成社團法人，最近換辦公室公文縣府也收妥了，地院那個舊門牌要不要跟著改？',
  '更正，我們不是只有縣府立案而已，法院的法人登記證書早就有了。現在報完縣府，地院登的正式會址還沒換，需要申請變更嗎？',
  '法院已登記的協會正式搬家，縣府已備查，但法院資料仍是舊址；除了是不是要另辦法院變更，同時想問縣府那份備查能不能直接當法院已改完、可以用哪張證明確認法院也改好了？']){
  const r=route(q);a.match(r.summary,/要另辦/);a.match(r.summary,/縣府備查不等於/);a.match(JSON.stringify(r.steps),/換發法人登記證書/);a.equal(r.choices,undefined);
 }
});
test('explicit no and genuine unknown must not collapse to same branch',()=>{
 const no=route('另問，一般協會正式會址有搬、縣府已備查，但這家確定只有縣府立案，從沒向法院辦法人登記。也得另外去法院改地址嗎？');
 a.match(no.summary,/不用到法院/);
 const q='另一個一般協會已報縣府正式遷址，但是我不清楚有沒有法院法人登記，要怎麼判斷需不需要另報法院？';
 const u=route(q);a.equal(u.choices.length,2);
 a.match(route(u.choices[0].question,u.associationAddressContext).summary,/要另辦/);
 a.match(route(u.choices[1].question,u.associationAddressContext).summary,/不用到法院/);
 a.equal(route(u.choices[0].question),null);
 a.equal(route('換新題，我們是信用合作社搬辦公室，縣府已備查，法院地址還是舊的。'),null);
});
