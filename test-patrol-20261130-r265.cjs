/* 第265輪：志工——志工證＝志願服務證、外縣市的人當志工、志工要不要繳會費 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m,body)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)||(body&&!body.every(b=>String(a.summary).includes(b)))){bad++;console.log('✗',q,'=>',a&&a.title,'（應含）',m)}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['志工有沒有志工證','義工證怎麼辦','志工證要去哪裡辦','志工證誰發'],'志願服務證',['第2條']);
chk(['外縣市的人可以來當志工嗎','住台北的人能當我們的志工嗎','不是屏東人可以來做志工嗎','外地人可以報名當志工嗎','別的縣市的人可以參加我們的志工隊嗎','外縣市人可以當義工嗎'],'外縣市的人可以當志工嗎',['第6條','第7條']);
chk(['志工要不要繳會費','志工隊員要不要交會費','志工需要繳常年會費嗎','義工要繳會費嗎','志工需不需要繳會費啊','志工要付入會費嗎'],'志工和會員不同',['第33條']);
nt(['外縣市人可以入會嗎','外縣市人可以當理事嗎','志工隊要收月費嗎','志工隊收隊費可以嗎','會員會費要繳多少'],'志工和會員不同');
nt(['外縣市人可以入會嗎','外縣市人可以當理事嗎','想當志工去哪裡報名','怎麼報名當志工'],'外縣市的人可以當志工嗎');
if(bad){console.log('失敗',bad);throw new Error('r265')}console.log('r265 OK');
