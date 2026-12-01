/* 第299輪（會址與章程）：會址可以設在里辦公處、公所、教會、農會、老人會館、鄰長家等場所（人民團體法第6條、第12條）；
   「張程／彰程」「會只」錯字；章程可不可以讓理事長連任三次＝不可以（第20條）；「地址換了沒報會被罰嗎」不再反問是哪一種地址（第54條、第58條） */
const r=require('./round-fixes.js'); const assert=require('assert'); const fs=require('fs');
const office=require('./association-shared-office.js');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
must(['會址可以設在教會嗎','會址可以用里辦公處嗎','會址可以用鄉公所的地址嗎','協會地址可以掛在老人會館嗎','會址設在農會可以嗎','會所可以設在鄰長家嗎','會址可以借里長家嗎','會址可以設在宮廟嗎','協會會址可以放在教堂嗎','會址能不能設在診所','會址可以設在村辦公處嗎','會址可以掛在市公所嗎'],'店面或其他場所');
{const x=ans('會址可以用里辦公處嗎');assert(/^法規沒有禁止/.test(x.summary)&&x.statutes.some(s=>s.title==='人民團體法第6條'));}
must(['社區協會會址可以放在鄉公所嗎','社區發展協會的會址一定要在社區內嗎'],'會址要不要設在社區裡');
assert.strictEqual(r.normalizeQuestion('張程修改要報嗎'),'章程修改要報嗎');
assert.strictEqual(r.normalizeQuestion('彰程怎麼改').slice(0,2),'章程');
assert.strictEqual(r.normalizeQuestion('會只變更'),'會址變更');
assert.strictEqual(r.normalizeQuestion('會只要搬怎麼辦'),'會址要搬怎麼辦');
assert.strictEqual(r.normalizeQuestion('協會只要繳會費嗎'),'協會只要繳會費嗎');
assert(!/會址/.test(r.normalizeQuestion('請問，會員代表大會只能排在11月舉辦嗎？')));
must(['張程修改要報嗎'],'30');
must(['章程可不可以規定理事長連任三次','章程可以讓理事長連任兩次嗎','章程可以規定理事長做三屆嗎','章程能不能訂理事長連任三屆'],'以一次為限');
{const x=ans('章程可不可以規定理事長連任三次');assert(/^不可以/.test(x.summary));}
not(['理事長當了三屆章程沒限制可以繼續當嗎'],'章程不能把理事長改成');
must(['章程可以規定理事長任期幾年'],'章程可以訂理事長的任期');
must(['地址換了沒報會被罰嗎','會址換了沒報縣府會被罰嗎','協會地址改了忘記報會罰錢嗎','搬家沒報備會怎樣'],'第54條');
for(const q of ['地址換了沒報會被罰嗎','協會地址改了忘記報會罰錢嗎','地址改了沒通知縣府會怎樣']){const x=office.route(q);assert(!(x&&x.title==='先確認要改哪一種地址'),'不應反問：'+q);}
{const x=office.route('地址換了');assert(x&&x.title==='先確認要改哪一種地址');}
/* 頁面層：名稱用字答案、教會／農會把關不再攔「會址設在…」 */
const cu=fs.readFileSync('./counter-upgrade.js','utf8');assert(/第299輪：「會址可以用里辦公處／鄉公所嗎」/.test(cu));
const ag=fs.readFileSync('./answer-guard.js','utf8');assert(/!\/會址\|會所\/\.test\(raw\)\) for \(const re of OOS5\)/.test(ag)&&/\(會址\|會所\)\.\{0,8\}\(農會\|漁會\)/.test(ag));
console.log('r299 ok');
