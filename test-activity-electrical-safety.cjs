const assert=require('node:assert/strict'),answer=require('./activity-electrical-safety.js');
const qs=[
 ['協會活動在戶外，志工突然被舞台電線電到、手還抓住、旁邊有人要直接拉他。現在先做哪三件事？','有人疑似觸電'],
 ['下雨後社區辦活動，延長線泡水、一位小孩碰到倒地、現場人說去找場主、能不能碰小孩、打哪支電話？','有人疑似觸電'],
 ['我是合作社，不是水電行。我們明天想在雨棚接電辦市集，地面可能有積水、電線橫跨出入口、器材剛淋雨、找不到負責電源的人、想放警告牌、隔壁有小孩、萬一有人觸電誰先處理。怎麼排？','雨天戶外接電'],
 ['我們協會活動剛發生事故，不是在演習。突然下雨、延長線泡水、電線可能還通電、工作人員倒在旁邊、不知道還有沒有呼吸、有人想伸手拉、其他民眾還在靠近、場主不在、附近有AED、之後什麼時候能重開？','有人疑似觸電'],
 ['不是已經有人觸電。我只是聽到有電線落地、看到有延長線進水和只是事前演練三種說法。請先讓我選目前是哪一種。','先不要靠近'],
 ['補充，不是演練，外面看到疑似電線掉在地上，沒人碰到，但現場還有人想跨過去。','台電1911'],
 ['AED能不能現在拿？工作人員碰到還帶電的插座倒地，延長線泡水，還沒人斷電。','有人疑似觸電'],
 ['沒有觸電，活動延長線進水能先拿去曬乾再插嗎？','設備受潮'],
 ['志工昨天觸電，傷者已經送醫，明天能重開嗎？','已送醫'],
 ['志工觸電，現在叫不醒，我可以找到急救人員嗎？','有人疑似觸電'],
];
for(const [q,title] of qs){const ans=answer(q);assert(ans?.title.includes(title),[q,ans?.title]);assert(ans.refs.length>0);}
for(const i of [0,1,3,6,9]){const a=answer(qs[i][0]);assert.match(a.summary,/119/);assert.match(a.summary,/不要拉人/);assert.match(a.steps[2][0],/^確認現場沒有觸電危險後/);}
const choices=answer(qs[4][0]).choices;assert.equal(choices.length,3);
for(const [i,c] of choices.entries())assert.match(answer(c.question).title,[/台電1911/,/設備受潮/,/雨天戶外接電/][i]);
for(const q of ['協會志工感電的職災保險如何投保？','社區活動中心使用瓦斯熱水器，兩個人同時頭暈想吐','活動中心門口AED鎖起來，現場有人倒地','協會報帳要將延長線列設備還是耗材','大雨後溪邊有人落水'])assert.equal(answer(q),null,q);
console.log('PASS electrical hazards before AED, 119 vs 1911, branches, recovery and unaffected triage');
for(const q of ['只是簽約前要問誰付漏水檢修，不是目前有觸電事故；租三年房東不肯書面有什麼問題？','協會想租三年上課，房東只願口頭約、電線漏電誰修、能否直接抵房租？'])assert.equal(answer(q),null,q);
for(const q of ['房東要我先簽租約，但現在活動室有小孩碰插座被電到倒下，先做什麼？','不是在演練，也不是沒人觸電，剛剛志工被電到，現在還抓著電線！'])assert.match(answer(q).summary,/立刻打119/);
