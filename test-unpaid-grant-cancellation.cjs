const a=require('node:assert/strict'),{unpaidCancellation:route}=require('./grant-project-closeout');
for(const q of [
 '協會核定活動還沒開始，補助款未撥，想取消，還要先繳回或核銷嗎？',
 '換個問題，縣府核定補助尚未撥、講師沒上課，場地方要取消費，這筆先扣未收補助再辦結案可以嗎？',
 '協會場地已排，補助沒撥、活動要停、場地訂金可能不退，怎麼辦停辦和憑證？',
 '協會的補助核准但款沒撥，課程取消、場地已付訂金，財務要開領款收據給縣府還是協議取消？'
]){
 const v=route(q);a.match(v?.summary||'',/沒有已撥款可繳回.*原核定單位/);
 a.match(v.steps.flat().join(' '),/不自行請領或扣抵/);
}
const p=route('屏東協會補助未撥，活動取消').unpaidCancellationContext;
a.match(route('那場地訂金不退，收據留著嗎？',p)?.steps.flat().join(' ')||'',/訂金或取消費另核/);
a.match(route('更正，已撥部分補助，尾款未撥。',p)?.summary||'',/已撥款.*應退餘額/);
for(const q of ['補助已撥部分，尾款未撥，活動要取消。','補助還沒撥完，活動取消怎麼處理？','換個問題，佳冬鄉有多少學術文化團體？','協會辦完活動，補助已撥，沒有用完如何退？','未撥款但活動照常辦，怎麼核銷？'])a.equal(route(q,p),null,q);
a.equal(route('高雄市府補助尚未撥，協會活動取消如何結案？').refs.length,0);
console.log('Unpaid grant cancellations distinguish actual funds, expenses, and later corrections');
const postponed=["我們是社區協會，只是活動延到下禮拜沒停辦，租金已付、講師可換、補助還沒撥，承辦要先書面確認嗎？","我們屏東的社區協會，縣府補助未撥，活動只往後挪兩天，沒有要取消，租場的定金已經付了，先找哪個人？","屏東縣府補助核准但還沒撥，我們只換上課教室，不是停辦，原通知已發，怎麼補發？","補充一下，縣府核定了還沒撥，活動改到下禮拜不是撤案，講師合約原先已簽，能先延嗎？","縣府補助未撥，活動往後延一週不是取消，公所另核一筆已領，兩位承辦都要問嗎？"];
for(const q of postponed){
 const v=route(q);a.match(v?.title||'',/先確認變更/);
 a.match(v.steps.flat().join(' '),/原補助承辦.*付款證明.*更正/);
 a.doesNotMatch(v.title,/活動停辦/);
}
a.match(route(postponed[4]).steps.flat().join(' '),/縣府與公所的兩筆不要混算.*不自行抵扣/);
a.equal(route('協會政府補助未撥，活動延期且已把附會員電話名冊轉給非會員，怎麼辦？'),null);
a.equal(route('高雄的協會補助未撥，研習延期不取消，場地已簽怎麼做？').refs.length,0);
a.equal(route('會員大會要改期，縣府還沒撥的補助不涉及這次會議。'),null);
const two=["不是縣府還沒核，是縣府核了錢還沒下來。公所那一筆已領，活動教室改隔壁，租金訂了，先通知誰？","社區發展協會活動改教室、租金先付、縣府錢沒下來，公所另外給的一筆已到，怎麼分開對？","公所補助已領一筆，縣府只核還沒撥，協會只是教室改隔壁、當天時間不變，場地與講師都先付，新通知已發到群，剩下差額要先問誰？","活動日期沒變只換教室，公所款已到、縣府還沒下來、講師已簽、場租押金可轉，縣府跟公所要通知哪一邊？","公所只是代轉報，縣府已核定沒撥，活動換教室，手上沒有另外一筆補助，該問誰？","協會核定活動還沒開始，補助款未撥，想取消，還要先繳回或核銷嗎？","社區協會補助沒撥，活動改期且已把電話名冊轉給非會員，該先做什麼？","我們是協會，只有會員大會日期改到下個月，不是在問活動補助。要重新發通知嗎？","公所給的那筆錢已領，但縣府的款還沒進來；協會換到隔壁教室，再問一下場租大概可以列哪一筆？","不是上課，是會員大會要改日期，沒有補助款或講師費的問題。先發新通知嗎？"];
for(const i of [0,1,2,3,8]){
 const v=route(two[i]);a.equal(v?.questionState?.focus,'cross-grant-reschedule-two-sources',two[i]);
 a.match(v.summary,/找該公所承辦.*縣府原窗口/);
 a.match(v.steps.flat().join(' '),/不重複申報同一筆支出/);
}
a.match(route(two[0]).steps.flat().join(' '),/縣府已核未撥/);
a.match(route(two[1]).steps.flat().join(' '),/先分有無核定/);
a.match(route(two[4]).steps.flat().join(' '),/公所僅代轉報不另外算一筆/);
a.match(route(two[5]).title,/活動停辦/);
for(const i of [6,7,9])a.equal(route(two[i]),null,two[i]);
const follow=route('那公所那一筆已到，場租押金轉新教室，這筆就可以先請領嗎？',route(two[3]).unpaidCancellationContext);
a.equal(follow.questionState.focus,'cross-grant-reschedule-two-sources');
a.match(follow.steps.flat().join(' '),/不先拿原單據請領/);
a.equal(route('換個問題，佳冬鄉有多少學術文化團體？',follow.unpaidCancellationContext),null);
{
 const {townshipSubsidyRemainder:tail}=require('./association-filing-two-checks');
 try{global.verifiedUnpaidGrantCancellation=route;
 a.equal(tail(two[2]),null);
 a.match(tail('社區發展協會向公所申請補助，結餘款可以留在協會嗎？')?.title||'',/補助有剩/);
 }finally{delete global.verifiedUnpaidGrantCancellation;}
}
for(const q of [
 '協會只取消這個活動，沒有要解散，補助尚未匯款，但已付印刷和場租，收據要留嗎、能不能拿去下一場報？',
 '縣府原先核准園遊會，因雨停辦、補助一毛都沒進來，還需要繳回嗎？要不要聯絡原承辦？',
 '我們社區發展協會停辦一場活動，不是協會停業；縣府只寄核定函、沒有匯錢，補助要退嗎？',
]) {
 const v=route(q);
 a.equal(v?.isSingleUnpaidEvent,true,q);
 a.match(v.summary,/沒有已撥款可繳回/);
}
const aSingle=route('協會收到補助核定公文、完全沒撥款，只有活動取消不是協會停止業務，誤收的報名費要怎麼退、場地押金自付、能否把單據換下一張計畫報？');
a.match(aSingle.steps.flat().join(' '),/原發票與退款證明.*不直接拿同一張單據.*誤收的款項應核對後退還/);
a.match(route('那場地訂金先付了，發票還需要留嗎？',aSingle.unpaidCancellationContext).steps.flat().join(' '),/保留契約/);
for(const q of ['協會真的要辦解散，補助未撥，活動取消。','協會有收到一部分補助款，尾款還沒撥，活動取消怎麼辦？','協會活動沒有取消，補助還沒撥，課程照常辦。','活動取消、補助未撥但名冊電話已轉給非會員，怎麼處理？'])a.ok(!route(q)?.isSingleUnpaidEvent,q);
