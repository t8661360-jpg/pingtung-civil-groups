const assert=require('node:assert/strict');
const {route,follow}=require('./election-objection-preservation');
const txt=a=>[a.summary,...a.steps.flat()].join(' ');
const cs=[
 ['我們一般協會選理事有人私訊說轉五百換投他，當天已經開票。選舉會自動無效嗎，我應現在找誰？',['不能只憑傳聞','十五日內','書面向該協會']],
 ['不是所有人都有，投票前有人只請幾個有投票權的會員吃飯，說要支持他。我們是屏東協會不是公職選舉，結果公布十天了，要書面找協會還是縣府、可以叫理事長直接重選嗎、飯局本身就算買票嗎？',['書面向該協會','不當然等於有利益交換','理事長單方宣布重選']],
 ['先問過多久算太晚：一般協會選理監事結果宣布十六天，我當時有跟監票反映但沒記進紀錄。我還能怎麼處理、要準備什麼、是否必須走法院、請會裡先保全選票會不會等於我同意結果？',['只向監票員反映不當然','任期屆滿且下次改選','不代表承認結果','民事訴訟法第368條']],
 ['我們屏東一家協會同一天先選理事，理事又互選理事長，兩輪各有人說有餽贈。大會有人當場提但沒書面回覆，兩輪結果同日宣布，現在第十二天。能不能一次提出異議、由誰處理、是否都要自動重選、何時找縣府、如果手上是轉傳文字要如何保留？',['各自宣布日','不自行公開姓名','主管機關備查不等於']],
 ['我們一般合作社社員代表開票那天沒去，今天會後第2天，公告算錯票，郵寄給合作社就行嗎？',['會議後三日內','不是只寄合作社','郵戳']],
 ['我去了一般合作社選社員代表的會，在宣布時沒當場提，第二天還可以寄主管機關比照沒到場的人嗎？',['你有出席','不能改用未出席']],
 ['協會理事選舉宣布結果第十六天，有人說選票滿十五天就能拆封銷毀。我當天只向監票員反映，可以先保全、一定要法院嗎？',['履','不是滿十五天','異地備份','第368條']],
 ['協會正在投票，理事選舉有人干擾別人圈寫，可以找監票員嗎？',['第9條','三分之二以上','會議紀錄']],
 ['一般合作社社員代表用通訊投票，結果有異議也一定三天嗎？',['非會議方式','先查經備查']]
];
for(const [q,terms] of cs){const a=route(q); assert.ok(a,q); for(const s of terms.filter(s=>s!=='履')) assert.ok(txt(a).includes(s),s+' '+q);}
const unknown='我們選理事有人說他拿錢換選票，結果最近才公告，小屏可以先問我必要資訊嗎？', next='補充：是一般協會，我有到現場，已經第十天，當天向主席說過但紀錄沒寫。書面怎麼處理，要先拿選票嗎？';
assert.equal(route(unknown).choices.length,2);
assert.ok(follow(next));assert.match(txt(route(unknown+'；'+next)),/書面向該協會/);
assert.ok(!follow('換一題：協會補助怎麼核銷？'));
const co='換題：合作社社員代表選舉有人疑似請客拉票；人民團體的十五日是直接套用嗎？選票有爭議要先找合作社還是法院？';
assert.ok(route(co).choices.length===2);
for(const [i,x] of route(co).choices.entries()){const b=route(x.question);assert.ok(!b.choices);assert.match(txt(b),[/你有出席/,/你沒出席/][i]);}
for(const q of ['里長選舉有人買票向哪舉發？','信用合作社社員代表選舉異議怎麼辦？','協會改選要幾天前通知？','人民團體選舉罷免辦法第25條','一般協會理事過世、舊委託書和選票怎麼辦？']) assert.equal(route(q),null,q);

const targetedCoopPaper = ["合作社社員大會改選監事，有出席的社員現在才要用書面提選舉結果異議，和缺席社員的做法一樣嗎？","我們合作社的有效票跟廢票混一袋，任期沒完能銷毀嗎？主席宣布選舉結果後我沒在現場，我要找誰？","我們一般合作社有250個社員，不是社會團體，有人提議只選25名社員代表代替社員大會。順便想問，選舉那天是紙票、有人拿錯一張但還沒投、有人票被判無效、監票說選票不用封、到場的人沒向主席異議、沒到的人第四天才寄書面，還有人以為都能比照協會的15天。這幾件要怎麼分開看？"];
for(const q of targetedCoopPaper){const r=route(q);assert.ok(r.coopElectionPriority,q);assert.match(txt(r),/三日內/);assert.match(txt(r),/分別包封/);}
assert.match(txt(route(targetedCoopPaper[2])),/不符第4條.*51名/);
const paperUnknown="我們是一般合作社，社員大會選監事結果有異議，紙本選票該怎麼處理？";
const paperOptions=route(paperUnknown).choices;
assert.equal(paperOptions.length,2);
for(const [i,x] of paperOptions.entries()){const r=route(x.question);assert.ok(r.coopElectionPriority);assert.match(r.summary,[/當場向主席/,/書面直接向主管機關/][i]);}
assert.ok(!route("我說的不是選舉，是合作社社員大會投票表決社費調整，我有當場提出違反章程，回去後多久才能請求撤銷？")?.coopElectionPriority);
assert.ok(!route("換個問題，我是一般協會的會員，也是理事，我在會員大會當場對選舉流程反映了，還能在結果宣布後十天寫異議嗎？")?.coopElectionPriority);
assert.equal(route('信用合作社社員大會選監事結果有異議，紙本選票該怎麼處理？'),null);
{
const a1=require('node:assert/strict'), {attendanceDispute:f}=require('./election-objection-preservation');
const original='會員大會開完才發現有人冒名簽到，決議還有效嗎';
const oral='大會過了才有會員說沒到場但簽到有他的名字，剛才那個章程修正差一票，如何確認正確出席、保存選票、要不要把決議拿掉、縣府已收文件怎麼辦？';
for(const q of [original,oral,'一般協會大會，來的人簽到時寫了另一個實際缺席者的名字，剛好才過半。能把他的票算進去嗎？','會員大會簽到有人寫成另一個會員的名字，另一位沒有親自到場。票數剛好過門檻，能先查名冊和投票再補報嗎？']){
 const v=f(q);a1.ok(v,q);a1.match(v.title,/核對成會與票數/);a1.match(v.steps[2][1],/三分之二/);a1.match(v.steps[4][1],/民法第56條/);
}
const old=f(oral);
a1.match(old.steps[3][1],/若已送縣府/);
a1.match(f('補充，還沒有報縣府，已有當事人書面聲明說沒到。',old.attendanceDisputeContext).steps[3][1],/30日/);
a1.match(f('有人說上一題的簽到只寫錯姓名，實際持合法委託，有沒有差別？',old.attendanceDisputeContext).steps[1][1],/不必因為寫錯就刪掉有效出席/);
for(const q of ['工業同業公會會員大會有人冒名簽到，決議還有效嗎','合作社社員大會開完發現冒名簽到怎麼辦','換一題，協會的會費如何收？','會員大會缺席者可以書面委託別人簽到嗎？'])a1.equal(f(q,old.attendanceDisputeContext),null);
}
{
const {attendanceDispute:f}=require('./election-objection-preservation');const a=require('node:assert/strict');
const v=f('會員大會有人替別人簽到，但還沒報縣府，決議有效嗎？');
a.ok(v);a.match(f('補充，今天已送給縣府，對方另有書面聲明。',v.attendanceDisputeContext).steps[3][1],/若已送縣府/);
}

const stage=require('./election-objection-preservation').printedBallotStage;
const ps=require('node:assert/strict');
const missingStage=stage('一般協會選理監事，選票印錯了，怎麼處理？');
ps.equal(missingStage.choices.length,3);
for(const ch of missingStage.choices)ps.ok(stage(ch.question,missingStage.printedBallotContext));
ps.match(stage('一般協會大會正在選理監事，空白選票還沒發，發現印錯本屆職稱跟名額。可以先停下重印、記錄理由，還是照投？').summary,/不要把已知錯版發出去|不要把已知錯版發下去/);
const issuedStage=stage('我們不是要修票數筆誤，是一般協會的大會選票印錯，已投半數，主席想重印、叫投過的人再投一次、不封存舊票。可怎麼處理？');
ps.match(issuedStage.summary,/不混用新舊版本.*不叫部分人重投/);
ps.match(stage('更正：只印好還沒有發，也沒開始投票。會議在場仍達法定出席。',issuedStage.printedBallotContext).summary,/還沒發也沒投/);
ps.match(stage('一般協會改選理監事的紙本票已開票公布結果，後來才發現印錯屆次，能把舊票丟掉並改名單嗎？').summary,/宣布日起15日.*收件後15日/);
for(const q of ['商業同業公會要選理事，選票印錯，已經公告，可以改網站嗎？','一般協會只是計票登錄打錯，不是選票印錯。','換題，一般協會監事說要辭，但監事會沒有正式准'])ps.equal(stage(q,issuedStage.printedBallotContext),null,q);
ps.match(JSON.stringify(stage('一般協會會員大會先投過修章，旁邊理事選票寫錯席次，已發給部分會員、一些人投入票匭、沒有完整領票紀錄，主席要重印、叫晚到者用 LINE 投、先公告理事當選再改會議紀錄送縣府。哪些先停止，哪些可以合法更正？')),/不混用新舊版本.*修章表決和理監事選舉分開/);

const {test}=require('node:test');
test('唱票口語和倒序問句定位協會選舉異議，非改選期或縣府報備',()=>{
 const variants=[
  '我們協會換屆那天我有去投，唱票我覺得不對。回家才想要正式寫信反映，幾天內要交？先拿給協會還是縣府？',
  '是從主席宣布投票結果還是縣府備查日算十五天？我有到場的一般協會理事改選，檢舉的是開票過程，書面要交誰？',
  '不是合作社，是一般協會。唱票數字我覺得不對，我有去投，書面反映是從哪天算、交誰？'
 ];
 for(const q of variants){
  const a=route(q);assert.ok(a?.associationTallyObjectionPriority,q);
  assert.match(a.summary,/你有出席.*結果宣布之日起十五日內.*書面交給辦選舉的協會.*不是從縣府備查日/);
  assert.match(txt(a),/收到異議書後十五日內/);
 }
 const missing=route('一般協會理監事選舉那次唱票有問題，想正式寫信，哪天開始算、誰收？');
 assert.match(missing.summary,/若你是出席參加選舉/);
 const absent=route('我是一般協會會員，那天沒去，後來聽說唱票有問題，想正式寫信，幾日內交誰？');
 assert.match(absent.summary,/未出席.*限出席.*不能直接套用/);
 assert.doesNotMatch(absent.steps[0][1],/仍在宣布日起十五日內就直接/);
 const more='補充：結果已經宣布第9天，現在書面交縣府還是協會？';
 assert.ok(follow(more));
 assert.match(route(variants[0]+'；'+more).summary,/結果宣布之日起十五日內/);
 for(const q of [
  '我們一般協會換屆，不是要檢舉開票，只想問會員大會改選通知要提前幾天？',
  '一般協會理事改選結束，唱票沒有問題，要送縣府什麼文件備查，期限幾天？',
  '普通合作社，不是協會。唱票我覺得不對，書面要交誰，幾天之內？',
  '公寓大廈管委會開票我覺得不對，想寫信，期限幾天？'
 ]) assert.ok(!route(q)?.associationTallyObjectionPriority,q);
});

{
 const q='我只知道是理監事改選，結果已宣布，但不知對方是協會還是合作社。我可以先怎麼保留證據，你只要問我哪個關鍵問題？';
 const a=route(q);
 assert.equal(a.associationTallyObjectionPriority,true);
 assert.equal(a.choices.length,2);
 assert.doesNotMatch(txt(a),/應於十五日|應於會議後三日|書面向該協會提出/);
 assert.match(txt(route(a.choices[0].question)),/十五日/);
 const coop=route(a.choices[1].question);
 assert.match(txt(coop),/當場向主席提出.*會議後三日內書面向主管機關提出/);
 assert.equal(coop.choices.length,2);
 assert.match(txt(route(coop.choices[1].question)),/你沒出席.*以郵戳為準/);
 const b=route('更正，是普通合作社選舉，結果已宣布，不是人民團體的協會。可否沿用十五日，應向誰以何形式提出？');
 assert.equal(b.coopElectionPriority,true);
 assert.match(b.summary,/會議後三日內書面向主管機關/);
}
