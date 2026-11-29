(function(root){
'use strict';
const official={title:'衛福部食藥署：食品捐贈安全衛生指引及問答',source:'https://www.fda.gov.tw/TC/siteContent.aspx?sid=12462'};
const law=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const expiry=law('食品安全衛生管理法第15條：不得運送、贈送逾期食品','L0040001',15);
const stop=law('食品安全衛生管理法第7條：食品業者停止、回收、通報','L0040001',7);
const report=law('食品安全衛生管理法第6條：醫療機構和衛生單位通報','L0040001',6);
const local={title:'衛福部：實（食）物銀行資源與屏東窗口',source:'https://dep.mohw.gov.tw/dosaasw/cp-569-61374-103.html'};
const privacy=law('個人資料保護法第20條：使用必要範圍','I0050021',20);
const contribution=law('社會團體財務處理辦法第17條：收入收據','D0050097',17);
const labels=[['packed','常溫有包裝食品'],['cold','需冷藏或冷凍'],['home','散裝或自製熟食'],['incident','已發出且疑似有食安異常']];
const tracking=['追溯紀錄和救助名冊分開','記下來源、收受與發放日期、品項與數量、批次或辨識資訊、有效日期及必要的流向、保存或退回情形。依團體、據點或食品業者適用規定留存紀錄；只讓有必要的授權人員查閱，不公開捐贈人或受助者名單。'];
const receipt=['收據按實際合規收受開立','受贈團體依身分、適用財務或勸募規定處理捐贈收據及入帳。合格實收與拒收、退回、處理紀錄分開；收據不會使不安全食品變成可發放，也不代表一定能抵稅。'];
const uncertain=['不要用冷凍或再加熱補救','食品製備或離開保溫、冷藏的時間與溫度不清楚時，先不要發放，另行標示隔離；不要試吃、重貼日期，也不要靠重新冷凍或加熱把它算成安全。向原供應方核對製備時間、包裝、有效日期或可食用時段、原保存條件及運送紀錄，仍不明就不要收作可發放食品，並洽所在地衛生局確認處置。'];
const expired=['到期日與發放時間分開核對','今天到期的不能留到明天發。即使今天內處理，也要核對原有效日期及保存指示、包裝完整、能安全運送，並留給收受者足夠時間在期限內妥善使用。已超過有效日期，不寄送也不贈送。'];
const answer=(title,summary,steps,refs,extra={})=>({direct:true,category:'社福｜食品捐贈與發放',title,summary,steps,refs,questionState:{focus:'cross-food-safety'},foodDonationContext:true,...extra});
function route(q,active){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>485||/^(?:另問|新題|換題|換個問題|換一題)/.test(t))return null;
 const selected=t.match(/;櫃檯確認食品狀態:(packed|cold|home|incident|expired|temperature)$/)?.[1];
 const food=/食品|食物|熟食|生鮮|餐食|即食餐|餐盒|食材|便當|送餐|供餐|共餐|乾糧|罐頭|冷凍肉|剩食|沒開封的餐/.test(t);
 const giving=/捐|贈|發放|停發|送給|發給|發下去|分發|分送|已發|送出|已送|物資(?:中心|銀行)|食物銀行|送餐|能留.{0,8}發|想先收|拿去給/.test(t);
 const scope=/協會|社會團體|人民團體|社區|志工|物資(?:中心|銀行)|食物銀行|公益|救助|弱勢|家戶|店家|餐廳|活動/.test(t);
 const follow=active&&/^(?:補充|更正|假設|那|如果|其實)/.test(t)&&food;
 const specific=/即期|到期|過期|效期|有效日期|保存期限|常溫|冷藏|冷凍|冷鏈|停電|破損|未標|沒標|自製|散裝|疑似中毒|疑似食品中毒|食安|沒過期|開封|溫度|車上|幾個小時/.test(t);
 const askIndex=/先選|選項|哪一種|不確定是/.test(t)&&/效期|過期|冷鏈|冷藏|便當|熟食/.test(t);
 if(!selected&&!(food&&(giving||askIndex||follow)&&(scope||follow||askIndex||/捐.{0,9}(?:食品|熟食|便當)|(?:食品|便當).{0,9}捐/.test(t))&&(specific||/食品捐贈|捐贈食品|發放食品/.test(t))))return null;
 const unknownTemp=/不知道.{0,12}(?:放|幾|多久|溫度)|(?:沒開冷氣|未保冷|沒保冷|沒有冷鏈|冷鏈不明|冷鏈中斷|保溫.{0,5}不明)|時(?:間|長).{0,7}不明|溫度.{0,7}(?:不明|不確定)|退冰.{0,10}(?:不知|多久)|重新加熱|加熱.{0,6}補救|冷凍.{0,6}補救/.test(t);
 const damaged=/外盒.{0,4}破損|包裝(?:已)?破(?:損|了)|部分破損|效期.{0,6}(?:看不到|看不清)|沒有有效日期/.test(t);
 const today=/今天(?:就)?到期|當天到期|今晚到期/.test(t.replace(/不是今天(?:就)?到期|並非今天(?:就)?到期|今天不會到期/g,''));
 const urgent=/食品中毒|食物中毒|吃.{0,20}(?:不舒服|不適|生病)|有人.{0,16}(?:不舒服|不適|嘔吐|腹瀉)|反映.{0,12}(?:不舒服|不適)/.test(t)&&!/沒有人.{0,6}(?:不舒服|不適)|未有人.{0,8}(?:不舒服|不適)/.test(t);
 if(urgent||selected==='incident'||/已發|發下去|已送出|已送幾|已送了|已送幾盒/.test(t)&&(unknownTemp||damaged||/停電|冷鏈中斷|確定過期|已過期|已開封/.test(t)))return answer('先停止發放、隔離同批食品並通知衛生局','立即停止發放該批食品，隔離尚未送出的同批品，通知已收到的人先不要食用。有人不舒服請儘速就醫，情況緊急打 119。不要等更多人不適，也不自行判定中毒原因。',[
  ['通知所在地衛生局並保留可追溯資料','由發放單位先聯繫事發所在地衛生局，屏東案件可聯繫屏東縣政府衛生局。若是核定物資銀行據點，另依原方案通知主管機關。保留包裝、批號、批次名單、運送與溫度紀錄，剩餘食品按衛生局指示保全，不自行丟棄、試吃或重新發放。'],
  ['誰負責通報','食品業者知悉食品有危害安全之虞，須依食安法第 7 條立即停止相關作業、辦理回收並通報主管機關。醫療機構的通報義務另依第 6 條，不是據點等待的期限。'],
  ['把受影響批次與其餘食品分開','已開封或保存不明的即食餐不要送。未開封也要逐批核對原有效日期、包裝及運送溫度；同批有疑慮的先隔離，不因其他箱未開封或有收據就繼續發。'],
  tracking,receipt,['通知受助者不等於可公開個資','可以個別通知受影響家戶，也可發不含可識別個資的停食提醒。不得把受助人姓名、聯絡資料、症狀或救助名單貼到公開群組、小屏或公開回報。']
 ],[stop,report,official,contribution,privacy,local]);
 if(askIndex&&!selected)return answer('食品捐贈：先確認期限與保存情況','已過期不能送。冷鏈、標示或包裝有問題，先不要發放；可以選最接近的情況。',[],[official,expiry,local],{
  choiceHeading:'這批是哪一種情況？',
  choices:[['packed','還在效期內／今天到期'],['expired','已超過有效日期'],['temperature','冷鏈、標示或包裝不明'],['incident','已送出疑似不安全食品']].map(([k,label])=>({label,question:raw+'；櫃檯確認食品狀態:'+k}))
 });
 const bad=/(?:已|有些|部分|一部分)?(?:過期|逾期|過效期)|包裝(?:已)?破(?:損|了)|部分破損|效期已過|超過(?:有效日期|保存期限)/.test(t.replace(/(?:尚未|沒有|還沒|沒|未|不是)過期/g,''));
 if(selected==='expired'||(!selected&&(bad||damaged)))return answer('過期、破損或冷鏈不明的食品，先隔離，不寄送','不可以一併寄送或發放。逾有效日期的食品不得運送或當贈品；包裝破損或無法確認原保存條件的批次也先隔離，不拿來發放。免費或偏鄉受助不例外。',[
  ['只處理能確認安全的合格品','逐批檢查有效日期、包裝與保存，合格批次依原定冷藏、冷凍或常溫條件運送，並在有效日期內完成轉贈。無法維持冷鏈就不要送；拒收、退回或廢棄依據點規定及衛生主管機關指引處理。'],
  ...(damaged?[uncertain]:[]),tracking,receipt
 ],[expiry,official,contribution,privacy,local]);
 if(selected==='temperature'||(!selected&&unknownTemp))return answer('便當或其他食品保存狀況不明，先停發','先停發、隔離這一批。若說不清在車上或室溫放了多久、原本怎麼保溫或保冷，不要用加熱或冷凍補救；先向原供應方核對，仍不確定就不要送。',[
  uncertain,tracking,receipt
 ],[official,expiry,contribution,privacy,local]);
 const home=selected==='home'||/自製|散裝|沒標日期|未標日期|家庭熟食/.test(t);
 const cold=selected==='cold'||(!selected&&/冷藏|冷凍|冷鏈|停電/.test(t));
 const packed=selected==='packed'||today||/即期|常溫|有包裝|包裝食品|罐頭|沒過期/.test(t);
 if(home&&selected!=='packed'&&selected!=='cold')return answer('自製熟食保存狀況不明，先不要隔夜送','若不能確認製備時間、存放條件與食用安全，不要把室溫放過的自製熟食留到隔天發放。沒有變味也不是安全保證。先問據點或所在地衛生局是否接受及如何處理。',[
  ['散裝或現場調製食品要另外核對','依法本來不須標日期的散裝或現場調製食品，不能一概說違法；仍須確認無變質、適當盛裝，依必要條件運輸與貯存。不要自行補貼效期或用加熱代替查明保存。'],tracking,receipt
 ],[official,expiry,privacy,local]);
 if(cold||packed)return answer(cold?'冷藏或冷凍食品：先確定全程可維持原保存':'即期不等於過期，符合條件才能轉贈',today?'今天到期的不能留到明天發。即使要在今天送，也要先確認包裝、保存條件並留足受贈者在期限內妥善使用的時間。':'免費發放也需符合食安規定。先確認包裝完整、效期清楚、原定保存條件沒有中斷，且受贈單位能接收，才能在有效日期內完成轉贈。',[
  ...(today?[expired]:[]),
  ['保留原定保存條件','不要用重新包裝或重新冷凍改寫原效期；冷藏或冷凍品無法確保適當運送、保管時，先不發放。若是當天即期，確認家戶有時間在期限內妥善使用，不確定就不收。'],
  tracking,receipt
 ],[official,expiry,contribution,privacy,local]);
 return answer('先確認食品種類，再決定能否發放','捐贈前先確認效期、保存方式及包裝。逾期、有破損或無法確認安全的先不要發放，無需在小屏填捐贈人或受助者身分。',[],[official,expiry,local],{
  choiceHeading:'您要確認哪一種食品狀況？',
  choices:labels.map(([k,label])=>({label,question:raw+'；櫃檯確認食品狀態:'+k}))
 });
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationFoodDonationSafety=route;
})(typeof window!=='undefined'?window:globalThis);
