const assert=require('node:assert/strict'),{route}=require('./employer-wage-liability');
const a=route('協會欠員工薪水，理監事要不要負責賠');
assert.match(a.summary,/不會只因擔任職務.*共同.*工資債務人/);
assert.match(JSON.stringify(a),/民法第28及184條/);
const later=route('更正：不是一般欠款，是協會已進法院清算、還沒發薪，理事提議先等政府補助；現在債權要怎麼申報、誰受理及墊償？',a.wageLiabilityContext);
assert.match(JSON.stringify(later),/先確認債權申報及期限.*向法院公告所載清算人.*不保證全額/);
const co=route('不是一般協會，是普通合作社，社員另受僱但遭欠薪，其他人說沒發股息所以兩筆都等決算，對嗎？');
assert.match(co.summary,/股息和受僱工資是兩件事/);
const unclear=route('一般協會積欠員工薪水，勞保局可以墊償嗎？');
assert.equal(unclear.choices.length,2);
assert.match(route(unclear.choices[0].question,unclear.wageLiabilityContext).summary,/真正的雇主/);
assert.match(route(unclear.choices[1].question,unclear.wageLiabilityContext).summary,/債權申報/);
for(const q of ['換題：我是幫協會做一場活動的外部攝影，有請款單沒有勞雇契約，款一直欠會是勞基法的工資嗎？','我們是協會，兩個月領不到薪水，要先勞檢或勞資爭議調解嗎？','我是理監事，不是員工。未領志工交通費能用基金討薪嗎？','普通合作社健全營業，沒發股息可以申請清算嗎？','一般協會積欠場地租金，理監事要不要負責？']) assert.equal(route(q),null,q);
console.log('wage liability and employment scope passed');
{
 const ans=require('./employer-wage-liability.js').route;
 const check=require('node:assert/strict');
 for(const q of ['我們是屏東一般協會，縣府補助已核但尚沒撥，社工是月薪員工，老闆說等錢到才發這個月薪資，打卡跟薪資單要怎麼留、員工可以去哪問？','我們一般協會員工每月十日領錢，縣府補助還在審。理事長說錢一來再發薪、叫我把打卡紀錄交出去，公司可以這樣嗎？','不是補助沒撥，協會補助已經匯進來了，受僱社工的薪水還沒到，還能等結案才發嗎？']){
  const a=ans(q);check.match(a.title,/補助進度/);check.match(a.summary,/照原約定.*不能自行改成/);
  check.match(JSON.stringify(a.steps),/保存五年.*逐日記到分鐘.*自己出勤紀錄.*勞資爭議調解/);
  check.equal(a.choices,undefined);
 }
 check.equal(ans('更正：我不是員工，是協會的志工，因補助沒撥，車資跟吃飯能不能報？'),null);
 check.doesNotMatch(ans('一般協會已歇業進入清算，確實積欠員工薪水，現在要找誰提出債權及墊償？').title,/補助進度/);
}
