const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
const text=q=>{const a=route(q);assert.ok(a,q);return JSON.stringify(a)};
const cases=[["A","屏東的商業同業公會可以不加商會嗎？如果不加會怎樣？"],["B","我們講的是公會本身，不是會員公司。公會不進商會，是商會自己開罰、縣府處理，還是有通知期限？哪一條？"],["C","同一縣，甲是同業公會自己不加商會，乙是公司不入相符的同業公會。都已符合入會條件，分別要加誰、各誰通知、各有哪些期限、能不能直接用公司罰則罰甲？"],["D","換題，甲是屏東一家已開業的合法登記公司，當地確認沒有這一行的同業公會，乙是縣內的商業同業公會。甲乙各要加誰、甲多久、乙不加經誰通知及限期多久、甲是否可被直接罰、若只改甲尚未開業時起算會不會改？"]];
for (const [id,q] of cases.slice(0,2)) test('商會口語單題 '+id,()=>{
 const a=text(q);
 assert.match(a,/第63條第2項/);
 assert.match(a,/報請主管機關/);
 assert.match(a,/三個月/);
});
test('商會混合題維持兩個主體',()=>{
 const a=text(cases[2][1]);
 assert.match(a,/一個月內加入所在地的相符同業公會/);
 assert.match(a,/公會本身加入縣/);
 assert.match(a,/第63條第1項/);
 assert.match(a,/第63條第2項/);
});
test('反序主體與假設狀態分開',()=>{
 const a=text(cases[3][1]);
 assert.match(a,/甲既已依法登記並實際開業/);
 assert.match(a,/甲的一個月尚未起算/);
 assert.match(a,/乙是縣內商業同業公會/);
});
test('不把查名錄或工會帶進這條規則',()=>{
 for(const q of ['屏東商業同業公會想問商會的電話','我們是工會，要不要加商會？','商會是什麼？'])
  assert.equal(route(q),null,q);
});

test('別的商會與不確定有無公會保持各自分支',()=>{
 assert.match(text('屏東的商業同業公會可以加入日本商會嗎？'),/商會的正式全名/);
 assert.doesNotMatch(text('屏東的商業同業公會可以加入日本商會嗎？'),/第63條/);
 const a=text('這家公司不確定縣內有沒有同業公會，要加入哪個團體？');
 assert.match(a,/有相符的商業同業公會，就加入該公會/);
 assert.match(a,/確實沒有，才直接加入/);
});

const localActor=require('./commercial-chamber-join.js').localMembershipActors;
test('公會本身和白話掛進縣商會，不以否定的公司當主詞',()=>{
 for(const q of [
  '屏東縣的商業同業公會本身應不應加入屏東縣商業會？我不是問公司是否入會。',
  '我問的單位是屏東縣同業公會這個團體，公會要掛進縣商會嗎？不是問那些開店的會員。',
  '把角色倒過來問：不是店家要加公會，縣商會收不收屏東那個商業同業公會本身？公會拖著不加，是縣商會報還是套到每家店每月罰？'
 ]){
  const a=localActor(q);
  require('node:assert/strict').match(a.summary,/同業公會本身應加入屏東縣商業會/);
 }
});
test('兩團體按演員分開；縣商會不能自行裁罰，代表、費用與開業依題意',()=>{
 const a=require('node:assert/strict');
 const r=localActor('屏東兩個一起問：同業公會還沒進縣商會要怎麼催，另外甲公司已開業，屏東沒有它這行的同業公會，甲要向誰加入？兩件各是誰應做？');
 a.match(r.summary,/主管機關通知公會.*第67條.*公司直接會員/);
 const e=localActor('屏東這個同業公會本身還沒加入縣商業會，縣商會可以自己裁罰嗎？要先報誰、整個公會可以派誰代表、該會會費看哪份章程？另一家店已開業且屏東有相符公會，它要去哪加？');
 a.match(JSON.stringify(e.steps),/分擔經費的比例.*商業會章程.*十分之一至十分之二/);
 a.match(e.summary,/實際開業後一個月內向所在地相符的同業公會/);
 const follow='更正，上一題最後那家店還沒開業，只有領照，前三件公會的事不變：一個月是領照起算還是開業起算？';
 a.equal(localActor(follow),null);
 a.match(localActor(follow,e.localActorContext).summary,/尚未起算.*團體未入會的程序不因此改變/);
});
test('外商、一般社會團體、沒問入會或先前已開業的反例不攔截',()=>{
 const a=require('node:assert/strict');
 for(const q of [
  '我們是屏東商業同業公會，請問可否加入日本商會？',
  '我們不是屏東縣同業公會，我們是一般協會，不是問商業同業公會本身加入屏東縣商業會。縣府收件嗎？',
  '屏東縣商業同業公會本身已加入屏東縣商業會，裡面的理事要怎麼選舉？',
  '更正，上一題最後那家店只是暫時停業，以前已經開業，從領照日起算嗎？'
 ])a.equal(localActor(q,{both:true}),null);
});

test('公會口語指代與公司業別不明分開，不能擅稱公司已開業',()=>{
 const a=require('node:assert/strict');
 const r=localActor('我們是屏東的商業同業公會，這個公會自己是不是一定要掛進縣商會，不是會員公司的事？');
 a.match(r.summary,/本身應加入屏東縣商業會/);
 const mixed=localActor('屏東縣商業同業公會本身要進縣商會嗎？另問已在屏東開業的乙公司，還不知道本縣有沒有相符公會，乙要進同業公會還是縣商會？');
 a.match(mixed.summary,/本身應加入屏東縣商業會.*有相符同業公會就加入該公會；確無相符公會才/);
 const noStart=localActor('屏東縣商業同業公會本身還沒加入縣商業會，另問乙公司有相符的商業同業公會，但目前還沒開業，要加入哪裡？');
 a.match(noStart.summary,/尚未起算/);
 a.doesNotMatch(noStart.summary,/這家公司已開業/);
});

test('明確否定公會且為普通社會團體，不倒套團體入會義務',()=>{
 const q='我們不是屏東縣的商業同業公會，是一般社會團體，是否要加入屏東縣商業會？';
 require('node:assert/strict').match(localActor(q).summary,/^不用/);
});

test('省略公會種類時只追公會類型；正式明說公會才答團體義務',()=>{
 const a=require('node:assert/strict');
 const plain=localActor('縣內商業同業公會自己想掛在屏東縣商會下面，是團體要入會還是底下的會員公司來入？我只問公會。');
 a.match(plain.summary,/團體會員/);
 const q=localActor('屏東的公會這邊沒加入縣商會，請問由誰報主管機關、收到通知過了三個月還沒加，縣商會可以自己罰嗎？不是問店家。');
 a.match(q.summary,/不能自行.*請問你指的是屏東縣商業同業公會嗎/);
 a.match(localActor('換題，屏東的普通社區發展協會，不是商業同業公會，是否因為也叫團體就要加入縣商業會？').summary,/^不用/);
});
test('有對口與確實無公會分流，後續更正店家沒有開業',()=>{
 const a=require('node:assert/strict');
 const paired=localActor('屏東商業同業公會自己還沒入縣商會；另外公司已開業且有對口的同業公會。兩邊去哪辦、誰要加入誰？');
 a.match(paired.summary,/團體會員.*有相符商業同業公會/);
 const missing=localActor('商業同業公會本身還沒加入屏東縣商會，另問一家已開業的公司，已確認這業別縣內沒有公會。能不能拆開說各自加入對象、縣商會對公會的通知、誰可罰、由誰安排公會代表？');
 a.match(missing.summary,/政府|主管機關/);a.match(missing.summary,/公司直接會員/);
 a.match(JSON.stringify(missing.steps),/按分擔經費的比例/);
 a.match(localActor('更正，最後那家公司只有領照並未實際開業，還沒入會，期限要開始跑了嗎？',missing.localActorContext).summary,/尚未起算/);
});

test('縣商會：是否應加入、同行公會類型未明、團體未加入及普通協會分開',()=>{
 const a=require('node:assert/strict');
 const direct=localActor('屏東縣的商業同業公會本身是否應加入屏東縣商業會？不是公司行號。');a.match(direct.summary,/本身應加入屏東縣商業會/);
 const peer=localActor('屏東這個同行公會想進縣商會，要進的是公會這個團體，還是每個會員店家都跟著進？只問這個業別。');a.match(peer.summary,/請問它的法定類型/);a.match(peer.summary,/不會因公會加入縣商業會而要以同一業別跟著加/);
 const p=localActor('不是問公會裡的店家加誰，是要問屏東縣同業公會本身跟縣商會這層。沒加的公會可不可以被縣商會直接罰？');a.match(p.summary,/主管機關通知公會.*不是縣商業會自行罰/);
 const non=localActor('換題，普通的屏東社區發展協會不是商業同業公會，會因團體會員這四個字而要加入縣商業會嗎？');a.match(non.summary,/^不用/);
});
test('縣與直轄市各依適用條文，不把沒有公會的高雄公司送到屏東；更正須有兩地脈絡',()=>{
 const a=require('node:assert/strict');
 const plain=localActor('甲是屏東縣商業同業公會，要加入哪個團體？乙是高雄市商業同業公會自己，不是公司，高雄這邊也是縣商業會嗎？');
 a.match(plain.summary,/第55條第1款.*第57條第1款/);
 const mix=localActor('兩地分開：屏東公會和高雄市公會本身各加入哪一個商業會？在屏東開業的公司已有相符公會，高雄開業的公司卻在高雄確定無相符公會。兩家公司各加入哪邊？屏東公會如沒加入，可由縣商業會直接罰嗎？');
 a.match(JSON.stringify(mix.steps),/第57條第2款加入高雄市商業會/);
 a.match(JSON.stringify(mix.steps),/不能自行開行政罰/);
 const follow='更正，只改高雄那家公司：現在已確認高雄有相符的同業公會。公司還要直接加高雄市商業會嗎？屏東的兩件事不變。';
 a.equal(localActor(follow),null);
 a.match(localActor(follow,mix.localActorContext).summary,/加入該公會，不就同一業別改成直接加入高雄市商業會/);
 a.equal(localActor('甲是屏東縣工業同業公會，要加入哪個團體？乙是高雄市商業同業公會自己，高雄這邊是縣商業會嗎？'),null);
});
