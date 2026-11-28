const assert=require('node:assert/strict');
const {route}=require('./missing-person-triage');
const text=a=>[a.title,a.summary,...a.steps.flat()].join('\n');
const cases=[
 ['志工陪長輩坐遊覽車出來玩，阿公中途走丟了，我們是不是要等24小時才可以報警？要準備哪些線索？可以先在臉書放他的證件嗎？','missing',/不用等24小時.*先打110/],
 ['剛剛說不是走丟，人在服務台，說不出地址也找不到家人。這時候協會能自己載他回家嗎？要聯絡誰？遇到人不舒服又要找誰？他的資料能發給整個志工群嗎？','found',/不自行載到未確認的地址/],
 ['如果走散的是我們失智據點的阿姨，本來有家屬電話，但不接。她剛剛還在活動中心，志工看到她往馬路去，現在找不到了。報警、派人找、調監視器、通知家屬、在網路放照片、找到後銷案，順序怎麼做？115或1966能不能替代報警？','missing',/聯絡原受理警方|通知原受理警方/],
 ['我們是屏東的協會，要把長輩走失流程寫進志工手冊：活動集合完又點名少一人、走的是靠水邊、有人說看到他跌倒、誰打110跟119、通知家屬時簡單講什麼、把影像交警方、社群照片要不要放、找到先看有沒有受傷、怎麼撤掉公告、下次能否用愛心手鍊？請用白話跟我們說先做哪幾件。','danger',/不要自行下水/],
 ['要是一般旅客在車站找不到家人，要怎麼做？不確定有沒有生命危險。','station',/請站務協助/],
 ['長輩沒有真的走失，我們只是演練，要問愛心手環。','plan',/愛心手環/],
 ['現在阿公走丟了，有人目擊落水，不要先等聯絡家屬嗎？','danger',/立即打119/],
 ['我不確定要選長輩走失、人已找到家屬聯絡不上，或預防，能先選嗎？','index',/不用等選完/]
];
let last=null;
for(const [q,k,want] of cases){const ans=route(q,last);assert.equal(ans?.missingPersonContext.kind,k,q);assert.match(text(ans),want,q);last=ans.missingPersonContext;}
const m=route(cases[7][0]);
assert.equal(m.choices.length,3);
for(const [i,k] of ['missing','found','plan'].entries())assert.equal(route(m.choices[i].question,m.missingPersonContext).missingPersonContext.kind,k);
assert.equal(route(m.choices[0].question),null);
assert.equal(route('那還沒辦活動，是要做事前預防，不是現在有人失蹤。',{kind:'danger'}).missingPersonContext.kind,'plan');
assert.match(text(route('長輩走失了，要公佈身分證嗎？')),/不要先把身分證/);
for(const q of ['換題，協會想換銀行存摺上的負責人，要帶什麼？','協會的圖記不見了，存摺也遺失，要怎麼登記？','協會活動找到阿公的手機，要交給警察嗎？','社區有人找不到志工，要去哪招募？','換題，監事失聯不開會怎麼遞補席次？','戶外活動有人熱到昏倒要打119嗎？','親子活動有孩子迷路，現在可以先請警方嗎？','長輩想申請福利的流程是什麼？','那家屬可以幫他申請補助嗎？'])assert.equal(route(q,m.missingPersonContext),null,q);
console.log('verified missing-person, found adult, prevention, related services and isolation');
