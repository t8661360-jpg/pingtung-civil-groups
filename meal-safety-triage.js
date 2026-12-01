(function(root){
'use strict';
const refs=[
 {title:'內政部消防署｜119緊急救護',source:'https://www.nfa.gov.tw/cht/index.php?article_id=12181&code=list&flag=detail&ids=26'},
 {title:'食藥署｜食品中毒常見問答及縣市衛生局',source:'https://www.fda.gov.tw/TC/sitecontent.aspx?sid=2572'},
 {title:'食藥署｜食品過敏原標示規定',source:'https://foodlabel.fda.gov.tw/FdaFrontEndApp/Law/Edit?SystemId=2692d92b-ea65-4640-a17e-aa458a3f54bb'},
 {title:'食品安全衛生管理法第6、7、22條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0040001'}
];
const labels={urgent:'有人呼吸困難或需要急救',allergy:'還未供餐，先確認食物過敏原',cluster:'同餐後有人不適，確認食安通報'};
const normalize=s=>String(s||'').normalize('NFKC').replace(/\s/g,'');
function route(q,p){
 const raw=normalize(q), reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>520)return null;
 const pick=t.match(/^櫃檯餐飲安全確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const food=/共餐|同餐|一起吃飯|餐飲|餐廳|餐點|活動餐|供餐|愛心餐|便當|食材|食物|食品|吃完|餐後|盒餐|吃過/.test(t);
 const follow=p&&/^(?:更正|補充|其實|那|所以)/.test(t)&&/過敏|已經就醫|已就醫|食品?中毒|包裝|同餐|病況/.test(t);
 const reduced=t.replace(/(?:不是(?:有人|現在|要問)|並非(?:有人|現在)|沒有人|沒人|沒有|未出現|並無|並未|已無|不再|未曾)(?:出現)?(?:呼吸困難|喘不過氣|意識不清|昏迷|叫不醒)/g,'');
 const hypothetical=/(?:如果|若|假如|萬一).{0,18}(?:呼吸困難|昏迷)/.test(reduced)&&!/現在|剛剛|發現|已經/.test(reduced);
 const urgent=!hypothetical&&/呼吸困難|喘不過氣|突然不能呼吸|意識不清|叫不醒|昏迷|嚴重過敏反應/.test(reduced)&&!/(?:已就醫|已由救護員處置).{0,25}(?:目前穩定|目前沒有|已經恢復)/.test(reduced);
 const crowd=/(?:多人|兩人|二人|好幾位|好幾個|幾位|全桌|大家|其他人).{0,18}(?:不舒服|不適|腹瀉|嘔吐|肚子痛|腸胃)|同餐.{0,14}(?:不舒服|不適|腹瀉|嘔吐|肚子痛|腸胃)|疑似(?:食品|食物)中毒/.test(reduced)&&!/其他人沒事|僅一人|只有一個人/.test(t);
 const allergy=/過敏|過敏原|過敏源|花生|配料/.test(t);
 const report=/中毒|衛生局|拿走剩|保留剩|就醫|食安/.test(t);
 const clarify=/能先選|可先選|給我選|能不能選|分不清/.test(t);
 if(!pick&&!follow&&!(food&&(urgent||crowd||allergy||report&&/吃過|同餐|共餐/.test(t)))&&!(clarify&&allergy&&/急救|同餐/.test(t)))return null;
 if(!pick&&!urgent&&!crowd&&/過敏(?:原|源).{0,4}(?:標示|標籤)|(?:標示|標籤).{0,7}過敏(?:原|源)/.test(t)&&/食品|包裝|外包裝/.test(t)&&/哪個單位|問誰|誰管|哪裡問|查標示|標示問題/.test(t)){
  return {direct:true,category:'團體活動｜食品過敏原標示',title:'包裝食品過敏原標示，找衛生局或食藥署',
   summary:'你問的是食品標示。要核對規定，可查食藥署食品標示諮詢服務；若發現市售品標示疑似不符，請向所在地縣市衛生局反映。在屏東可問屏東縣政府衛生局。',
   steps:[['先保留完整包裝資料','保留商品名稱、成分及醒語、業者、批號或購買紀錄，讓衛生單位核對。現做餐仍應向供應者確認配料，不以沒有標示就認定安全。']],
   refs:[refs[2],refs[3]],questionState:{focus:'cross-meal-food-label'},mealSafetyContext:null};
 }
 const onlySelf=/只有一個人|其餘沒事|其他人沒事|只有一位/.test(t)&&/已就醫|自述|就醫後/.test(t);
 const k=pick||(urgent?'urgent':clarify?'unknown':crowd?'cluster':onlySelf?'note':allergy?'allergy':'cluster');
 const title={urgent:'有人呼吸困難：先打119',cluster:'多人同餐後不適：就醫、留樣及聯絡衛生局',allergy:'供餐前確認過敏原，查不到就別承諾',note:'先記錄實際症狀及就醫，不自行判定中毒',unknown:'先分過敏原查核、救護和疑似食安事件'}[k];
 const summary={urgent:'現在呼吸困難或意識異常，立即打119並按接線指示，不要先等志工、廠商或衛生局回覆。',cluster:'讓不適者儘速就醫，並聯絡事發所在地衛生局（屏東事件找屏東縣政府衛生局）。先停止供應疑似餐點，不等廠商判定或拿走剩食。',allergy:'沒有原包裝或可靠配料資訊，就別承諾完全沒有過敏原。已知對特定食物過敏的人，不供應成分或交叉接觸無法確認的餐點。',note:'目前只有一人已就醫、自述過敏，不要公告食物中毒或公開姓名。若症狀現在出現或惡化至呼吸困難，先打119。',unknown:'有呼吸困難或意識異常先打119，不必選完才求助。不緊急時，再選最接近的情況。'}[k];
 const steps=[];
 if(k==='urgent')steps.push(['由緊急救護先處理','說明確切地點、目前症狀與發作時間，遵循119指示。若另有人同餐後不適，可由另一位工作人員協助就醫或聯絡衛生局，不延誤前者。']);
 if(k==='allergy'||k==='unknown')steps.push(['市售包裝標示和現做餐的核對分開','保留原包裝、查看公告所列過敏原醒語。現做餐、餐廳盒餐或不明來源的捐贈食材，不直接套市售包裝的標示規則，也不能因未標示就認為安全。向供應者確認成分、配料和共用設備的交叉接觸風險；無法確認就別供應給已知過敏者，另提供有可靠資料的替代選項。']);
 if(k==='cluster'||k==='urgent'&&crowd||k==='unknown')steps.push(['先停供疑似餐點，留必要證據','保留菜單、用餐與症狀時間、供應商、批號、原包裝及剩餘食品。依食藥署一般指引，剩食密封冷藏、不冷凍，後續依衛生局指示交驗；先不要讓廠商帶走或自行丟棄。'],['通報依身分分開','醫療機構診治發現疑似食品中毒，應於24小時內向當地主管機關報告。食品業者發現產品有危害之虞，依法停止製售、回收並通報。主辦協會則儘速聯絡所在地衛生局及配合調查，不替代醫療機構通報，不自行判定是哪道餐點造成。']);
 if(k!=='allergy')steps.push(['只記客觀事實，限制個資分享','記下自述症狀、用餐時點、是否就醫及已採取的措施，保留來源清單。提醒其他人留意症狀時，不貼姓名、病史或可辨識資料；必要資訊僅經正式渠道交醫療或衛生機關。']);
 return {direct:true,category:'團體活動｜供餐過敏與安全',title,summary,steps,refs,questionState:{focus:'cross-meal-safety'},mealSafetyContext:{kind:k},...(!pick&&k==='unknown'?{choiceHeading:'請選現在的狀況',choices:Object.entries(labels).map(([key,label])=>({label,question:'櫃檯餐飲安全確認:'+key}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedMealSafetyTriage=route;
})(typeof window==='object'?window:globalThis);
