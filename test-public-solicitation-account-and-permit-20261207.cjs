'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./voluntary-donation-vs-public-solicitation');
const all=x=>[x?.summary,...(x?.steps??[]).flat()].join(' ');
test('會員捐贈不是外募：開收據、徵信及年度末五個月內報',()=>{
 const x=r('公益性社團法人沒有對外叫人捐，只有自己的會員為公益捐物資。活動許可要申請嗎、要不要開據、年度後多久報主管？');
 a.match(all(x),/不用為這筆申請公開勸募許可/);a.match(all(x),/年度終了後五個月內.*收支決算/);
 a.deepEqual(x.refs.map(i=>i.title),['公益勸募條例第6條']);
});
test('否定先前自發捐、改公開，須先許可，開募後七日報專戶',()=>{
 for(const q of [
  '不是只收有人自己送，是公益性社團法人要在網路對不認識的人公開邀募，只在屏東縣。要先核准、另外開帳戶、開始後七天要報嗎？',
  '我們是公益性社團法人，粉專要公開請陌生人匯錢。可不可以先把錢收進來再申請？准了之後專戶給誰報、開始後多久？'
 ]){
  const x=r(q);a.match(all(x),/先取得勸募許可.*公開勸募用專戶.*活動開始後七日內報/);
  a.doesNotMatch(all(x),/不用為這筆申請公開勸募許可|五個月內/);
 }
});
test('已得許可不是重新申請；另一筆自發捐與專戶及文號分開',()=>{
 const x=r('公益性社團法人已拿到跨縣市公開勸募許可，另有民眾自己送來的贈物。要報專戶、媒體宣傳、收據及自發捐年度備查嗎？');
 a.match(x?.summary??'',/已取得許可.*七日內/);
 a.match(all(x),/中央衛生福利部.*勸募許可文號.*五個月內/);
 a.doesNotMatch(x.summary,/要先取得/);
});
test('否定對外呼籲和假設可否比照捐贈不能反轉案件事實',()=>{
 let x=r('我們是依法登記的公益性社團法人，沒有做任何對外呼籲，民眾自行送米來給公益用途。要申請公開勸募許可嗎？要開收據嗎？');
 a.match(x?.summary??'',/不用為這筆申請公開勸募許可/);
 x=r('同一公益性社團法人沒對外勸募，只接受主動捐贈。要不要開捐贈收據、定期公開徵信、年度終了後多久函報哪個機關？',x.voluntaryDonationContext);
 a.match(x?.summary??'',/不用為這筆申請公開勸募許可/);
 x=r('更正不是民眾自己送，是公益性社團法人主動在對外公開的社群貼文徵米，所有人可參加，還沒申請。要先申請許可嗎、核可後何時報專戶、期滿翌日多久公告公開徵信、能不能用主動捐贈的5個月一併交代？',x.voluntaryDonationContext);
 a.match(x?.summary??'',/先取得勸募許可/);
 a.match(all(x),/活動開始後七日內/);
 a.doesNotMatch(all(x),/五個月內|不用為這筆申請/);
});
