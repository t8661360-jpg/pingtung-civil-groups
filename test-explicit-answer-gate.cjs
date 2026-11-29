const assert=require('node:assert/strict');
const guard=require('./explicit-answer-gate');
const ans=(title,category='會務')=>({title,category,summary:'原路由內容不應顯示',questionState:{focus:'cross-previously-verified'}});
const cases=[
 ['不是會員會費，我只是一般居民，網路上報名後把材料費跟學費一起轉帳，協會後來自己取消。應找誰退，已買的材料誰負擔，能不能只給下期折抵？',ans('會員用匯款或轉帳繳會費可以嗎'),/課程報名退費/,/不必先答應只換下期折抵/],
 ['我們協會理事長出國兩個月，不是辭職。理事會要繼續開，公文該誰簽，有需要補選嗎？',ans('補選理事長、常務理事：一個月內補選'),/暫時不能到場/,/仍在任.*不能直接套用/],
 ['不是身故，我是本人要把社股轉給朋友，他又不是社員，還想請他明天代我投票。可以同時做嗎？',ans('社員身故即出社；社股繼承與家屬入社分開'),/本人轉讓社股/,/不是社員的朋友不能替您代理/],
 ['更正是縣府准立案後向法院聲請，但法院退回補文件，不是取消立案。協會可以照常開會、先申請統編、用自己名義簽租約嗎？',ans('協會租活動場地：先確認契約、授權和付款'),/法院要補件/,/統編不是法人證明/],
 ['我們是一般合作社，不是協會，登記證上有社名，還要不要找法院登記成法人、多久要開始經營？',ans('協會想註銷社團法人'),/一般合作社/,/六個月內開始經營/],
 ['倒過來說，原本有記帳和物資簽收，去年申報才漏了。已經結算，國稅局還沒來信，能補報嗎，什麼時候要補稅或加利息，能不能保證不罰，找哪裡？',ans('協會的存款利息要不要繳稅'),/不是存款利息/,/未被檢舉且未進入.*按日利息/],
 ['去年已經拿過好讚，但是今年評選經費另有一案，想知道還能不能報魅力社區、獎勵跟原本核銷是否同一件、成果要改哪些、如公所沒通知可直接送縣府嗎、評審去年的評語有沒有用？',ans('查無符合資料','團體查詢'),/好讚認證與魅力社區/,/不拿去年的日期當今年期限/]
];
for(const [q,old,title,details] of cases){
 const n=guard(q,old);
 assert.match(n?.title??'',title,q);
 assert.match(JSON.stringify(n),details);
 assert(n.refs.length>=1&&n.alignmentChecked&&!n.guarded&&!n.unanswered);
 assert.equal(guard(q,n),null);
 assert.equal(old.summary,'原路由內容不應顯示');
}
for(const [q,a] of [
 ['理事長正式辭職了，要補選嗎？',ans('補選理事長')],
 ['協會會費能否用轉帳？',ans('會員用匯款繳會費')],
 ['社員過世可不可以退股金？',ans('社員身故即出社')],
 ['銀行存款利息要不要報稅呢？',ans('協會的存款利息是否列報')],
 ['佳冬有多少文化團體？',ans('查無符合資料','團體查詢')],
 [cases[4][0],ans('一般合作社成立登記後為法人')],
 [cases[4][0],ans('疑似觸電倒下：不要碰人，先打119')]
])assert.equal(guard(q,a),null,q);
console.log('explicit answer mismatch gate: confirmed contradictions and positive controls passed');
