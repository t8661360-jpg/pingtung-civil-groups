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
