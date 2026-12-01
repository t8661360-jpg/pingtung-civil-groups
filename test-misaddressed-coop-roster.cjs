const a=require('node:assert/strict'), {route:r}=require('./meeting-data-incident');
const q=["更正，廠商說送錯地址，實際寄出的是五份有地址和電話的社員表、不是匿名數字。我要先做什麼、可以叫廠商自己刪了就算處理完、是不是每件都72小時內通報、要通知誰？","普通合作社廠商把社員表寄到錯的信箱，已寄出12筆姓名和電話給陌生人，是不是要通報？","普通合作社的1200筆社員名單發錯收件人，已經寄出給未授權廠商，要從何時通報？","一般協會對方打錯地址，還沒寄出就攔截了，現在先不分享會員名冊，算事故嗎？","本來準備把社員表交雲端供廠商，沒有真的寄出、沒有公開，我想確認能不能分享？","協會的會員資料填錯郵寄地址，通知還沒有寄出去；本人要更正自己的住址。","一般協會開會通知寄到舊地址，不涉及名冊或其他個資，改地址要不要重發通知？","協會寄會員名冊至錯信箱，不確定收件者是不是已授權的人，72小時怎麼算？","一般協會請問會員名冊能不能在公開網路下載？","協會用電郵誤寄1200筆會員名冊給廠商，有姓名電話，這算事故嗎？","我是一般協會會員，要看自己的入會申請單，電話記錯了，想順便改。"];
const x=r(q[0]);a.ok(x);a.equal(x.dataIncidentContext.mode,'yes');a.match(x.steps.flat().join(' '),/份數不是個資筆數/);a.match(x.steps.flat().join(' '),/筆數還沒確定/);
for(const i of [1,2,9]){const v=r(q[i]);a.equal(v?.dataIncidentContext.mode,'yes',q[i]);a.match(v.steps.flat().join(' '),i===1?/12 筆，未達/:/已達這個門檻/);}
for(const i of [4,5,6,8,10])a.ok(!r(q[i])||r(q[i]).dataIncidentContext.mode!=='yes',q[i]);
a.equal(r(q[3])?.dataIncidentContext.mode,'no');
{const x=r(q[7]);a.equal(x?.dataIncidentContext.mode,'ask');a.equal(x.choices.length,2);}
console.log('Misaddressed cooperative roster and non-incidents remain separate');
