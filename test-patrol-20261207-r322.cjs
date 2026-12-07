/* 第322輪巡檢（解散與清算）：問「解散是理事會還是大會決定」不可被理事會決議、會員資格兩條規則搶答 */
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=a=>a?(a.title+'\n'+a.summary+'\n'+(a.statutes||[]).map(x=>x.title).join('、')):'';
let bad=0;
const yes=[
 ['解散決議是理事會還是會員大會','會員（會員代表）大會'],['解散是理事會決定還是會員大會決定','會員大會'],['解散協會理監事會決定就好還是要會員大會','會員大會'],
 ['解散只要理監事會同意就可以了嗎','會員大會'],['解散要理監事會通過還是會員大會通過','會員大會'],['解散要理事會通過還是大會通過','大會'],
 ['是理事會決議解散還是會員大會決議解散','大會'],['解散協會監事會可以決定嗎','大會'],['協會要解散理事會同意就行了嗎','大會'],['解散要經過理監事會決議嗎','大會'],
 ['理監事聯席會議可以決議解散嗎','大會'],['解散案理事會通過就算數嗎','大會'],
];
const keep=[
 ['解散後理事還是理事嗎','法規沒有明文'],['解散後理事任期到什麼時候','法規沒有明文'],['解散後會員還是會員嗎','會員資格'],
 ['理事會決議要幾個人同意','過半數'],['預算要理事會通過還是會員大會通過','會員大會'],['章程修改是理事會決定還是會員大會決定','會員'],
 ['協會破產理事要負責嗎','有過失的董事要負賠償責任'],['協會欠債會破產嗎','應予解散'],['協會被宣告破產會怎樣','應予解散'],
];
for(const [q,w] of yes){const a=A(q),t=T(a);if(!a||!t.includes(w)||/任期到什麼時候|會員資格、章程/.test(a.title)){bad++;console.log('✗',q,'=>',a&&a.title,'期望',w)}}
for(const [q,w] of keep){const a=A(q),t=T(a);if(!a||!t.includes(w)){bad++;console.log('✗ 保留',q,'=>',a&&a.title,'期望',w)}}
const z=require('zlib'),fs=require('fs');const d=JSON.parse(z.gunzipSync(fs.readFileSync(__dirname+'/data/statutes.json.gz')));
const chk=(c,a,re)=>{const x=d.laws[c]&&d.laws[c].articles[a];if(!x||!re.test(x)){bad++;console.log('✗ 原文',c,a)}};
chk('D0050091','27',/團體之解散/);chk('D0050091','59',/會員（會員代表）大會決議解散/);chk('D0020094','27',/清算人/);chk('B0000001','44',/賸餘財產/);chk('B0000001','57',/三分二以上/);chk('D0050097','21',/至少保存十年/);chk('B0000001','35',/聲請破產/);
if(bad){console.log('失敗',bad);throw new Error('r322 失敗')}else console.log('r322 全部通過');
