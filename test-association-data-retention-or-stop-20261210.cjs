'use strict';
const {test}=require('node:test'), a=require('node:assert/strict'),{routeOwnRetention:f}=require('./member-personal-rights.js');
test('deletion, cessation, and statutory response deadline stay separate from a denied copy request',()=>{
 for(const q of ['我是原一般協會會員，已退會，想向協會請求刪除只用在活動通知的本人手機，該特定目的已消失。受理後多久要准駁？','我已經退出那個協會，手機號碼之前只拿來通知活動，現在這用途已經沒有了。我要請他擦掉我這筆手機，不是拿影本，他要多久回覆可不可以？','不是請協會給我一份副本，是請一般協會刪掉它那邊只用來聯絡過去活動的我的手機用途已結束。收件後多久要做決定，能延期嗎？']){
  const r=f(q);a.match(r?.summary??'',/30 日內作成准駁.*再延 30 日.*書面/);a.equal(r.steps.some(s=>/15 日/.test(s[1])),false);
 }
});
test('real mixed copy and deletion preserve both deadlines and lawful retention',()=>{
 const r=f('同樣是一般協會已退會，想停止用我的手機通知活動、刪除沒有必要再留的資料，還想先拿到協會持有的本人電話那一欄副本。兩種申請各多久回覆？');
 a.match(r?.summary??'',/30 日內/);a.ok(r.steps.some(s=>/15 日內准駁/.test(s[1])));
 const e=f('更正，協會有依法規必須留存的舊原始會計憑證，其中有我的資料；我已退會，能要求把整份法定憑證立刻刪掉嗎？',r.personalRightsContext);
 a.match(e?.summary??'',/不能只因退會.*依法必須保存/);
 for(const q of ['換題：我向縣府申請抄一份協會會議紀錄，可以刪其他會員的姓名嗎？','工會的法定會員資料可要求停止嗎？','一般協會我只要拿我的電話副本，不要刪除或停止利用。','一般協會資料外洩後要如何通知？'])a.equal(f(q,r.personalRightsContext),null,q);
});
