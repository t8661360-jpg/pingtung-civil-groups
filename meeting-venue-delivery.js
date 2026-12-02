(function(root){
'use strict';
const ref=(title,p,a)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+a});
const a=n=>ref('人民團體法第'+n+'條','D0050091',n),m=n=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n),c=n=>ref('合作社法第'+n+'條','D0050112',n),e=n=>ref('人民團體選舉罷免辦法第'+n+'條','D0050093',n),b=n=>ref('商業團體法第'+n+'條','D0050100',n);
const service={title:'內政部：會議通知應達相對人可知悉的範圍',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256749&sms=12360'};
const floormotion={title:'內政部：章程修正臨時動議與議程',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'};
function route(input,last){
 const q=String(input??'').normalize('NFKC').replace(/\s/g,'').replace(/地点/g,'地點');
 if(!q||q.length>550)return null;
 const t=q.replace(/(?:不是|並非|而非)(?:普通|一般|臨時)?(?:合作社|協會|商業同業公會|會員大會|理事會|監事會|換地點|改地點|法院地址變更)(?=[，,。；;]|$)/g,'');
 if(/信用合作社|信合社|農會|漁會|工業同業公會|自由職業公會|租場費|出借場地給|上市公司/.test(t))return null;
 if(/^(?:不是|更正[，,]?(?:不是|並非))(?:臨時)?(?:換地點|換會場|改地點|改場地)[，,]/.test(q)&&!/改到(?:別|另|其他).{0,12}(?:教室|鄉鎮|村里|活動中心|會議室)/.test(t))return null;
 const assoc=/協會|社會團體/.test(t), coop=/合作社|社員大會/.test(t), biz=/商業(?:同業)?公會/.test(t);
 if([assoc,coop,biz].filter(Boolean).length>1)return null;
 const fresh=/換(?:個|一)?(?:新)?(?:題|問題)|另問/.test(t);
 const follow=!!last?.group&&!fresh&&!assoc&&!coop&&!biz&&/^(?:更正|補充|那|如果|其實)/.test(t)&&/場地|會場|活動中心|教室|舊通知|舊紙本|原地點/.test(t);
 const assembly=/會員(?:代表|\(代表\))?大會|社員(?:代表)?大會|代表大會|臨時大會/.test(t)||coop&&/理監事選舉|投票|改選/.test(t);
 const venue=/(?:改|換|另找|轉).{0,6}(?:地點|場地|會場|教室|活動中心)|(?:地點|場地|會場).{0,9}(?:撞期|沒了|改|撤|不能|另借)|(?:改到|搬到|借附近|借另一間).{0,15}(?:分店|教室|會議室|活動中心)|舊(?:地點|會場|地址)|通知.{0,10}寫錯地址/.test(t);
 const served=/通知.{0,12}(?:發完|寄完|發過|發了|已發|寄了|寫錯|沒寫|寄出)|(?:前|才|已經|原本|之前).{0,8}(?:通知|寄出|寄了)|舊紙本|原通知|發完.{0,6}通知|收到.{0,6}通知/.test(t);
 const urgentNotice=biz&&assembly&&/緊急/.test(t)&&/送達|貼公告|通知/.test(t)&&/委託|表決|財報/.test(t);
 const group=assoc?'as':coop?'cs':biz?'bs':follow?last.group:null;
 if(!group||!urgentNotice&&!(assembly&&venue&&served||follow&&venue&&served))return null;
 const refs=[],steps=[];const add=(h,body,...x)=>{steps.push([h,body]);for(const v of x)if(!refs.some(z=>z.source===v.source))refs.push(v);};
 let title,summary;
 if(group==='as'){
  title='協會會員大會換場地，先確認新版通知已送達';
  summary='即使日期和時間不變，也不能只靠原通知，因為開會地點已換。先以可證明送達的方式通知應出席的人，並更新報請主管機關派員的資料。有人只收到舊地址、無法依一般期限通知時，先不要照舊開會表決；無法符合程序就改期。';
  add('先把開會地點和送達查清楚','通知應載明種類、時間、實際地點及議程。大會通常須在 15 日前通知；確有緊急事故召集臨時大會，才看開會前一日送達的例外。群組能用，但應能說明通知到了每位應出席者可取閱的範圍；有人只見舊通知，不能把群組貼文當作人人已知。留存新舊通知和送達紀錄，不直接斷定整場或所有決議無效。',a(26),m(10),service);
  if(/委託|名冊|選舉|改選|補選/.test(t))add('名冊、委託及改選另查','不要因換場地就把符合資格的人刪掉，也不要無條件沿用舊委託書。核對它是否仍明確適用該場、日期及委託範圍；有疑義請本人書面確認。若要辦理改選，另核開會 15 日前的選舉資格與名冊程序、正確通知及議程；不在臨時換地點時順便宣布改選。',a(42),e(5),e(20));
  if(/預算|修章|改章程|罷免/.test(t))add('新增議案不會因換地點就自動有效','預算、修章由合法召集的會員大會依法、依章程和議事規則審議。修章不宜一概說臨時動議必定有效或無效；需要另核議案、章程及出席表決。要新增罷免，不可拿一般臨時動議代替法定提議、通知、答辯及表決。',a(27),a(34),e(29),e(31),e(33),e(34),floormotion);
 }else if(group==='cs'){
  title='合作社換的是投票會場，不是變更登記社址';
  summary='先重新核對真正開會、投票的地點，不能沿用沒寫新地點的舊通知。這題先處理社員大會程序，不把換分店當成法院或合作社社址變更。';
  add('確認書面通知與出席','社員大會原則在 7 日前以書面通知社員，載明召集事由和提議事項；通知要讓社員能到正確地點。來不及依法通知時先改期，不用已寄出的舊通知證明新地點已送達。',c(46),c(48));
  add('新入社、退社、遞補與改選是不同問題','按入社、出社生效時間、章程與該次社籍清查、選舉名冊核對，不用是否收到信直接認定能否投票。候補理事遞補是已有缺額按規則處理；候補仍不足達法定要求才另考慮補選，不自動加入這次投票。',c(14),c(26),c(27),ref('合作社法施行細則第11條','D0050113',11),ref('合作社選舉罷免辦法第7條','D0050022',7),ref('合作社選舉罷免辦法第11條','D0050022',11));
 }else{
  title='商業同業公會緊急大會：送達、委託、表決分開';
  summary='門口貼公告不能單獨證明代表已收到、能及時到會；打電話也不能代替書面委託。先把正確的地點與議程送達，再各自核對表決和代理資格。';
  add('通知適用一般期限，緊急有具體條件','通常提前 15 日通知。確有緊急事故召集臨時會員大會時，仍要證明通知已送達且代表能適時到會。',b(28));
  add('委託須書面','委託同一公會另一位合格會員代表，每人最多代理一位，總代理不超過親自出席人數一半。不要把電話先算作出席。',b(19));
  add('已核准後支付與新財產案不同','先看會所款是履行既有有效決議、還是新購置、出售或其他財產處分。財報依法先經監事會審核、提大會通過；若是商業團體法所稱財產處分須全體會員代表三分之二以上出席且出席代表三分之二以上同意，不把這門檻套給每筆付款。新購置與法定授權另依工商團體財務處理辦法處理。',b(29),b(37),ref('工商團體財務處理辦法第16條','D0050106',16));
 }
 return {direct:true,title,summary,steps,refs,category:'會務｜會場異動與通知',venueDeliveryContext:{group},questionState:{focus:'verified-venue-delivery'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedVenueDelivery=function(q,last){return root.verifiedMemberNotice?.(q,last)||root.verifiedDirectCoopFill?.(q)||route(q,last);};
})(typeof window!=='undefined'?window:globalThis);
