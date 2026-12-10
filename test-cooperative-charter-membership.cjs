'use strict';
const assert=require('node:assert/strict');
const {route}=require('./cooperative-charter-membership.js');
function has(q,...ps){
 const a=route(q);assert.ok(a,q);
 for(const p of ps)assert.match(JSON.stringify(a),p,q);
 return a;
}
has('不是社區發展協會，是合作社，原社員要重新加入才能申請變更章程嗎？',/不必為了修章重新入社/,/第9條第4項/,/修章決議後一個月內/);
has('合作社想改名字，社址也搬了，要社員大會嗎？何時登記？',/名稱、社址及經營業務/,/七日前/,/一個月內/);
has('我們是一般合作社，要改社員資格、原社員住外地，現在要退股還是保留在名冊？',/過渡安排/,/不能只因住外地就自動刪名/);
has('社區合作社想改業務、降低每股金額、下個月開會、人數只有一半、住外地社員想委託，通過後幾天內登記？',/正好一半不足/,/一人最多代理一人/,/給至少一個月異議/,/清償或提供相當擔保/,/財產目錄及資產負債表/);
has('更正：是信用合作社改章程，不是一般合作社；原章程、社員會通過和送哪裡是三件事吧？',/第8條/,/第5條所列中央/,/轉請中央主管機關核定/,/未登記不能對抗/);
has('更正，不是修章，只是原社員申請退社後又想回來。',/先查退社是否已生效/,/第29條及第14條/,/年度終了/);
const a=has('不確定是普通合作社還是信用合作社，社址、章程和社員名冊都要處理，先選哪一種？',/兩者/,/信用合作社/);
assert.equal(a.choices.length,2);
has(a.choices[0].question,/不必為了修章重新入社/,/社員大會/);
has(a.choices[1].question,/第8條/,/縣（市）先轉請中央核定/);
has('一般合作社，並非信用合作社，社址搬了要改章程嗎？',/一般合作社修章/);
for(const q of ['本協會要改章程','社團法人協會的社員原本就是會員，要改協會章程嗎？','保險合作社要改章程','合作社理事會要委託出席嗎','新題：恆春鎮合作社多少個','信用合作社退社了又想回來','合作社怎麼改成銀行，要改章程嗎','合作社的總幹事代替出庭嗎'])assert.equal(route(q),null,q);
console.log('Cooperative charter procedure, credit distinction and membership cases passed');
const {reduction}=require('./cooperative-charter-membership.js');
function reductionHas(q,p,ctx){const a=reduction(q,ctx);assert.match(a?.summary??'',p,q);return a;}
const a20=reductionHas('普通保證責任合作社計畫減少社員的保證金額，社員大會已決議，只給債權人20天提出異議，這期限合法嗎？',/期限不夠/);
reductionHas('咱這家保證責任合作社，大家都在社員大會投了票，要把社員的保證額往下調。債主只給二十天說不同意，時間有夠嗎？',/期限不夠/);
reductionHas('不是股金退還，也不是三十多天；保證責任合作社全社把保證金額降下來。社員大會通過後，要讓債權人能反對，但只給二十日行不行？',/期限不夠/);
reductionHas('同一間保證責任合作社降保證額，現在確實給整整一個月通知債權人，有達最低嗎？',/符合最低異議期限/);
reductionHas('更正，社員大會已通過，債權人在期限內反對，現在已提供相當擔保。',/不必再同時清償/,a20.capitalReductionContext);
const combo=reductionHas('保證責任合作社要降低保證金額，社員大會沒有通過，債權人期限內反對，也沒擔保，另有個人已出社要退股。',/不能用社務會或理事會代替.*不能先減/);
assert.match(JSON.stringify(combo.steps),/兩者擇一.*個人退社/);
for(const q of ['信用合作社降低每股金額怎麼公告債權人？','普通合作社只問個人退社能退多少？','新問題，普通合作社社股每一股的法定金額範圍是多少？','一般協會大會決議異議期20天','合作社想開社員大會但不知道怎麼通知債權人'])assert.equal(reduction(q,a20.capitalReductionContext),null,q);

reductionHas('保證責任合作社要減保證額，大會已同意，債權人期限內提出異議，不確定社方到底有沒有清償或給相當擔保，現在可不可先減？',/先確認是否已清償或提供相當擔保/);
