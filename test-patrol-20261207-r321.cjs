/* 第321輪巡檢（志工） */
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=a=>a?(a.title+'\n'+a.summary+'\n'+(a.statutes||[]).map(x=>x.title).join('、')):'';
let bad=0;
const yes=[
 ['志工每個月要服務幾小時','每年、每月或每次最低'],['志工一個月至少要服務多少時數','每年、每月或每次最低'],['志工平常要做幾個小時','每年、每月或每次最低'],['志工每次要服務幾小時','每年、每月或每次最低'],['志工每年要服務幾小時','每年、每月或每次最低'],
 ['志工領禮券可以嗎','拒絕向受服務者收取報酬'],['志工可以領商品券嗎','拒絕向受服務者收取報酬'],['志工收禮券可以嗎','拒絕向受服務者收取報酬'],['志工得到紅包可以拿嗎','拒絕向受服務者收取報酬'],
 ['志工做一半不做了要賠嗎','沒有規定志工中途退出要賠償'],['志工不想做了要賠錢嗎','沒有規定志工中途退出要賠償'],['志工中途退出有違約金嗎','沒有規定志工中途退出要賠償'],['志工半途不做了要賠償嗎','沒有規定志工中途退出要賠償'],['志工中途離開要賠嗎','沒有規定志工中途退出要賠償'],['志工退出要不要賠','沒有規定志工中途退出要賠償'],
 ['志工可以兼任理事嗎','沒有法律上的障礙'],['志工可以兼任監事嗎','沒有法律上的障礙'],['志工能同時當理事嗎','沒有法律上的障礙'],
];
const keep=[
 ['志工服務時數怎麼算','不包括在途往返'],['志工弄壞東西要賠嗎','負損害賠償責任'],['志工想退出可以嗎','可以'],['志工可以領薪水嗎','不以獲取報酬'],['志工有車馬費嗎','得'],['理事可以當志工嗎','可以'],['志工騎車載長輩出事誰賠','運用單位'],
];
for(const [q,w] of yes){const a=A(q),t=T(a);if(!a||!t.includes(w)){bad++;console.log('✗',q,'=>',a&&a.title,'期望',w)}}
for(const [q,w] of keep){const a=A(q),t=T(a);if(!a||!t.includes(w)){bad++;console.log('✗ 保留',q,'=>',a&&a.title,'期望',w)}}
const z=require('zlib'),fs=require('fs');const d=JSON.parse(z.gunzipSync(fs.readFileSync(__dirname+'/data/statutes.json.gz')));
const chk=(c,a,re)=>{const x=d.laws[c]&&d.laws[c].articles[a];if(!x||!re.test(x)){bad++;console.log('✗ 原文',c,a)}};
chk('D0050131','20',/三百小時/);chk('D0050131','22',/求償權/);chk('D0050131','15',/拒絕向受服務者收取報酬/);chk('D0050131','16',/意外事故保險/);chk('D0050134','4',/三千小時[\s\S]*五千小時[\s\S]*八千小時/);
if(bad){console.log('失敗',bad);throw new Error('r321 失敗')}else console.log('r321 全部通過');
