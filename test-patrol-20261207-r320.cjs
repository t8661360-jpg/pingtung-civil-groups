/* 第320輪巡檢（入會退會） */
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=a=>a?(a.title+'\n'+a.summary+'\n'+(a.statutes||[]).map(x=>x.title).join('、')):'';
let bad=0;
const yes=[
 ['會員資格從哪天算起','沒有規定入會日期'],['會員資格什麼時候開始算','沒有規定入會日期'],['什麼時候才算正式會員','沒有規定入會日期'],['繳了錢才算會員嗎','沒有規定要先繳入會費才算會員'],['入會後從哪天開始算會員','沒有規定入會日期'],['成為會員是哪一天','沒有規定入會日期'],['幾時才算入會成功','沒有規定入會日期'],['會籍從什麼時候起算','沒有規定入會日期'],
 ['入會後馬上想退可以嗎','待滿多久'],['入會後發現不合適可以馬上退嗎','待滿多久'],['剛加入就退會要怎樣','可以退會'],['剛入會不喜歡想退出可以嗎','待滿多久'],['才加入沒多久想離開協會','退會'],['新會員後悔了可以退會嗎','待滿多久'],
 ['我寄了退會信協會沒回','退會方式'],['退會申請沒人理怎麼辦','退會方式'],['退會書寄出去都沒下文','退會方式'],['協會不處理我的退會','不讓會員退會'],
];
const keep=[
 ['會員資格怎麼算','會員資格怎麼算'],['新會員多久才有投票權','等待期'],['我不想當會員了要怎麼退會','可以退會'],['會員退會要報縣府嗎','不用逐筆報'],['退會之後會費可以退嗎','退費原則'],['一直不繳會費會怎樣','自動喪失'],['入會申請要理事會通過嗎','章程'],['會員死了會籍怎麼辦','出會'],['入會費要繳多少','章程'],
];
for(const [q,w] of yes){const a=A(q),t=T(a);if(!a||!t.includes(w)){bad++;console.log('✗',q,'=>',a&&a.title,'期望',w)}}
for(const [q,w] of keep){const a=A(q),t=T(a);if(w&&(!a||!t.includes(w))){bad++;console.log('✗ 保留',q,'=>',a&&a.title,'期望',w)}}
const z=require('zlib'),fs=require('fs');const d=JSON.parse(z.gunzipSync(fs.readFileSync(__dirname+'/data/statutes.json.gz')));
const chk=(c,a,re)=>{const x=d.laws[c]&&d.laws[c].articles[a];if(!x||!re.test(x)){bad++;console.log('✗ 原文',c,a)}};
chk('D0050091','12',/會員入會、出會與除名/);chk('D0050091','15',/死亡[\s\S]*喪失會員資格[\s\S]*除名/);chk('D0050091','16',/表決權、選舉權、被選舉權與罷免權/);chk('D0050097','14',/標準及繳納方式應訂入章程[\s\S]*退費原則/);chk('B0000001','54',/社員得隨時退社[\s\S]*不得超過六個月/);
if(bad){console.log('失敗',bad);throw new Error('r320 失敗')}else console.log('r320 全部通過');
