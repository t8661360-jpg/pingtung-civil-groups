const test=require('node:test'),assert=require('node:assert/strict'),{countyCommerce}=require('./local-commercial-guild-enrolment.js');
const original='本公司在屏東登記、有相符的屏東縣商業同業公會且已加入。還能以公司本身當屏東縣商業會的個別會員，再用老闆當大會代表嗎？';
test('county commerce association and local business guild have different members and delegates',()=>{
 const o=countyCommerce(original);
 assert.match(o.summary,/不因此成為縣商業會的個別會員/);
 assert.match(o.steps[0][1],/負擔經費的比例.*章程.*每家限一位.*負責人或經理人/);
 assert.match(o.steps[1][1],/公司或行號本身加入同業公會.*指派會員代表/);
 assert.deepEqual(o.refs.map(r=>+r.source.split('flno=')[1]),[55,60,12,15]);
 const p=countyCommerce('自己那個行業的縣內公會已經加了，老闆還能單獨掛在屏東縣商業會當會員、跑去代表公司投票嗎？');
 assert.equal(p.localGuildContext.status,'present');
 const reordered=countyCommerce('屏東縣商業會的大會，公司自己派一位嗎？我們在縣內有登記，而且已是相符商業同業公會的會員。');
 assert.equal(reordered.localGuildContext.status,'present');
});
test('correction to no local guild; independent national group, unknown membership fact, and change of subject',()=>{
 const o=countyCommerce(original);
 const r=countyCommerce('更正，公司依法登記在屏東，但是這種行業確認沒有縣內商業同業公會可加入。現在能加入縣商業會嗎？如果可以，派幾位代表、要由誰去？',o.localGuildContext);
 assert.equal(r.localGuildContext.status,'none');assert.match(r.summary,/可按縣商業會的公司、行號會員類別/);
 const n=countyCommerce('換一題，問全國商業總會，不是縣商業會。本縣公司或行號可以按第55條直接成為全國商業總會會員嗎？',r.localGuildContext);
 assert.match(n.summary,/不能拿縣商業會的第55條/);assert.match(n.refs[0].source,/flno=58/);
 assert.equal(countyCommerce('屏東縣商業會怎麼加入、誰能代表？我不確定有沒有相符的商業同業公會。')?.localGuildContext.status,null);
 assert.equal(countyCommerce('換一題，合作社的代理問題？',r.localGuildContext),null);
 assert.equal(countyCommerce('縣商業會賣自有會館，決議門檻怎麼算？',r.localGuildContext),null);
});
test('distinguish legal registration from the existence of an applicable guild',()=>{
 for(const q of [
  '屏東縣有一家已登記且開始營業的行號，縣內沒有該業別的商業同業公會，請問可以直接加入屏東縣商業會嗎？',
  '我們在屏東開店，這一行在縣內沒有自己的公會，是不是可以直接入縣商業會？',
  '我們不是要加入一般協會。想問縣商業會；本業在屏東縣沒有商業同業公會，我們已登記開業，這樣能直接加嗎？',
  '依商業團體法，縣商業會的會員是否包括所在地沒有同業公會的行號？',
  '我們這一行沒在屏東組自己的公會，店也有登記開起來了，縣商業會要我們直接入，這是對的嗎？',
 ]) {
  const a=countyCommerce(q);assert.equal(a?.localGuildContext.status,'none',q);
  assert.match(a.summary,/可按縣商業會的公司、行號會員類別/);
 }
 const a=countyCommerce('我們行號在屏東有登記且已開業，本業在縣內沒有同業公會。如果可以直接加入縣商業會，可以派兩個代表嗎，還是只有負責人或經理人其中一位？');
 assert.equal(a?.localGuildContext.status,'none');
 assert.match(a.steps[0][1],/每家限一位，由負責人或經理人充任/);
 const c=countyCommerce('更正：我們這個業別在屏東縣有本業的商業同業公會，其他條件一樣。還能跳過它，直接以行號身分入縣商業會嗎？',a.localGuildContext);
 assert.equal(c?.localGuildContext.status,'present');
 const d=countyCommerce('縣商業會的會員是公司行號還是同業公會？');
 assert.equal(d?.localGuildContext.status,null);
 assert.match(d.summary,/無相應縣內同業公會/);
 assert.equal(countyCommerce('縣商業會的團體名錄或通訊錄去哪找？'),null);
});
test('natural ellipsis and affirmed half of a corrected premise',()=>{
 const no='不是說屏東有本業公會，而是這一行在縣內沒有同業公會。我們公司已登記開業，可以直接入縣商業會？';
 const yes='不是說屏東沒有本業的商業同業公會，而是屏東已有相符商業同業公會。公司還能直接加入縣商業會？';
 assert.equal(countyCommerce(no)?.localGuildContext.status,'none');
 assert.equal(countyCommerce(yes)?.localGuildContext.status,'present');
 assert.equal(countyCommerce('我們這一行在屏東沒自己的公會，店開起來了，縣商業會可以直接入嗎？')?.localGuildContext.status,'none');
});
