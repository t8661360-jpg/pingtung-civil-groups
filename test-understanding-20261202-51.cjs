/* 理解把關 2026-12-02 第51輪：
   1.「會員大會可以用通訊投票嗎，選舉也可以嗎」只答通訊選舉 → answer-guard elect51：後半換成選舉時兩半分開回答
   2.「改選後新任理事長多久要報縣府」「新任理事長選出來要報縣府嗎」被答成理事長什麼時候選／怎麼選 → 理事長換人之後要辦的事
   3.「會員代表大會可以線上開嗎」被答成代表大會通知規則或代表制門檻 → 視訊開會
   4.「選監事可以用書面表決嗎」被答成理事會舉手表決 → 通訊選舉
   5.「會員大會可以書面表決嗎，那選舉呢」整句被答成出席門檻 → 不再答出席門檻
   6.「我想報名社區大學的課」被當成查社區發展協會名冊 → index.html NON_GROUP_EDU_RE 不查名冊 */
const r=require('./round-fixes.js');
const fs=require('fs');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不應為「'+no+'」')};

try{cp.execFileSync(process.execPath,['--check','answer-guard.js'],{stdio:'pipe'})}catch(e){fail('語法','answer-guard.js 語法錯誤')}

/* 2 新任理事長要不要報、多久報 */
for(const q of ['改選後新任理事長多久要報縣府','新任理事長選出來要報縣府嗎','選完理事長要不要報主管機關','新理事長產生後幾天內要報縣府備查','理事長選出來要多久內報縣府','新任理事長要報縣府嗎'])titleHas(q,'理事長換人之後要辦的事');
titleHas('理事長什麼時候選','理事長什麼時候選');   // 對照
titleHas('理事長怎麼選出來的','理事長由理事互選產生');   // 對照
titleNot('選完理事長忘記報縣府了怎麼辦','理事長換人之後');   // 對照：忘了報另有答案
titleNot('理事當選另一個協會的理事長要報縣府嗎','理事長換人之後');   // 對照

/* 3 會員代表大會用視訊開 */
for(const q of ['會員代表大會可以線上開嗎','會員代表大會可以用視訊開嗎','會員代表大會能不能視訊開','代表大會可以線上開嗎','會員代表大會可以用遠端視訊召開嗎'])titleHas(q,'視訊');
titleHas('會員代表大會怎麼開','會員代表大會：比照會員大會規則');   // 對照
titleHas('會員超過300人可以改代表制嗎','會員代表制');   // 對照

/* 4 選舉用書面／通訊表決＝通訊選舉 */
for(const q of ['選監事可以用書面表決嗎','選理事可以通訊表決嗎','改選可以用書面表決嗎','選理監事可以書面表決嗎','選舉可以書面表決嗎'])titleHas(q,'通訊選舉');
titleHas('會員大會可以用書面表決嗎','會議表決');   // 對照：議案表決不是選舉
titleHas('理事會可以書面表決嗎','會議表決');   // 對照

/* 5 書面表決不是問出席門檻 */
for(const q of ['會員大會可以書面表決嗎，那選舉呢','會員大會可以線上表決嗎，選舉呢','大會可以用LINE表決嗎']){const a=A(q);if(a&&/過半數出席才能開/.test(a.title))fail(q,'不應答出席門檻')}
titleHas('會員大會要幾個人才能開','過半數出席');   // 對照

/* 1 answer-guard：elect51 */
const g=fs.readFileSync('answer-guard.js','utf8');
if(!/let elect51 = false/.test(g)||!/if \(elect51 && A && B && tA !== tB/.test(g))fail('answer-guard','缺少 elect51（會議表決＋選舉也可以嗎要分開回答）');
const M51=/^(那|那麼)?(選舉|改選|選理監事|選理事|選監事|理監事選舉|理監事改選|選理事長)(也|是不是也|也是|是否也|一樣)?(可以|能|行|適用|可行)?(嗎|呢)?$/;
for(const q of ['選舉也可以嗎','改選也可以嗎','選監事也可以嗎','選理監事呢','選理事長也可以嗎'])if(!M51.test(q))fail(q,'elect51 後半偵測應命中');
for(const q of ['監事會也可以嗎','理事會呢','選舉要幾個人'])if(M51.test(q))fail(q,'elect51 後半偵測不應命中');

/* 6 index.html：社區大學、長青學苑不是查名冊 */
const h=fs.readFileSync('index.html','utf8');
const m=h.match(/const NON_GROUP_EDU_RE=\{test:q=>(\/.*?\/)\.test\(q\)&&!(\/.*?\/)\.test\(q\)\};/);
if(!m)fail('index.html','缺少 NON_GROUP_EDU_RE');
else{const NG={test:q=>eval(m[1]).test(q)&&!eval(m[2]).test(q)};
 for(const q of ['我想報名社區大學的課','社區大學在哪裡','社大的課要怎麼報名','長青學苑怎麼報名','樂齡學習中心在哪','屏東社區大學有什麼課'])if(!NG.test(q))fail(q,'應判為非人民團體');
 for(const q of ['龍華社區發展協會','社區大學校友會可以成立協會嗎','合作社大會怎麼開','屏東縣社區大學發展協會'])if(NG.test(q))fail(q,'不應判為非人民團體');
 if(!/if\(NON_GROUP_EDU_RE\.test\(q\)\)return\{kind:"ai"\};/.test(h))fail('index.html','intentOf 沒有先排除社區大學');}

if(bad){throw new Error('test-understanding-20261202-51 失敗 '+bad+' 題')}
console.log('test-understanding-20261202-51 全部通過');
