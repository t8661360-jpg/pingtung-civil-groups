/* 第278輪：會址與章程——章程核准問法、會址異動換證書、會員類別／代表名額修章、章程最新版／過期 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['章程要經過誰核准','章程改完要誰同意才生效','章程修正要縣府批准嗎','章程修改縣府要不要核准','章程改好要送誰批准'],'章程修改');
chk(['地址變更要換立案證書嗎','地址改了證書要不要換','搬家要換證書嗎','會址搬了立案證書要換嗎'],'改會址');
chk(['章程可以增加會員類別嗎','會員代表人數章程可以改嗎','章程可以調整代表名額嗎','會員種類可以在章程加贊助會員嗎','章程能不能改入會資格'],'會員類別');
chk(['章程不知道有沒有最新版','章程過期了怎麼辦','章程是不是現行版','章程有效期限多久'],'章程有沒有最新版');
nt(['入會資格是什麼','誰都可以入會嗎','章程可以直接改嗎','章程弄丟了去哪找'],'會員類別');
nt(['章程弄丟了去哪找','章程範本在哪裡'],'章程有沒有最新版');
chk(['分支機構要經過誰同意','設分會要誰核准','分會設立要報縣府嗎'],'分支機構');
nt(['分支機構會址要不要報備','分會的錢要併到總會的帳嗎'],'協會可以設分支機構');
if(bad){console.log('失敗',bad);throw new Error('r278')}console.log('r278 OK');
