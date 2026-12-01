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
