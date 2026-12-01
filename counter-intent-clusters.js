(function(root){
'use strict';
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const coopRule=ref('合作社選舉罷免辦法第7條','D0050022',7);
const coopRegister=ref('合作社法第9條','D0050112',9);
const coopAuthority=ref('合作社法第2條','D0050112',2);
const proxyLaw=ref('人民團體法第31條','D0050091',31);
const minutesLaw=ref('人民團體會務輔導辦法第12條','D0020094',12);
const sanctions=ref('人民團體法第58條','D0050091',58);
const supervise=ref('人民團體會務輔導辦法第11條','D0020094',11);
const determine=(title,category,summary,steps,refs)=>({direct:true,title,category,summary,steps,refs,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
function route(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>235)return null;
 const src=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|合作社|會員(?:代表)?大會)[，,；;](?:而是|是)?/g,'');
 const guild=/同業公會|工業會|職業公會|工會|農會|漁會|信合社|信用合作社|金融合作社|保險合作社|合作社聯合社|基金會|管委會/.test(src);
 const coop=/合作社/.test(src), assoc=/協會|社會團體|人民團體/.test(src);
 if(guild||coop&&assoc)return null;
 const facts={
  isVacancy:/理事(?!長)|監事/.test(src)&&/候補|遞補|補選|補位|頂上|接前任/.test(src),
  asksTerm:/這一屆|同一屆|同一任期|重算|重起|重新起算|原來的任期|前任(?:的)?任期|原任期|下一屆|下屆|新一屆/.test(src),
  asksRegistration:/名冊|報件|報主管機關|變更登記|登記事項|姓名變動/.test(src),
  boardOnly:/監事會/.test(src)&&!/會員(?:代表)?大會|理事會.{0,5}(?:和|與|及|跟)監事會/.test(src),
  asksProxy:/委託書|代理|代為出席|代替.{0,5}出席|代.{0,4}出席|代簽|代.{0,6}去/.test(src),
 };
 if(coop&&facts.isVacancy&&facts.asksTerm&&!/解散|退社|改章|設立|罷免|主席|理事長|董事|會計|對外|借款|簽約/.test(src)){
  const filing=facts.asksRegistration?[['登記事項真的有變才另辦變更登記','理事或監事的姓名等原登記事項如有變更，依合作社法第9條，自變更起一個月內向原登記主管機關辦理變更登記；地方設立的合作社一般向所在地縣（市）政府辦理。年齡、出生地、職務及第七款事項是例外。未登記前不得以該變更對抗善意第三人。']]:[];
  return determine('一般合作社：補缺接續同一任期','合作社會務｜出缺及登記','一般合作社的理事或監事遞補、補選後，接續同一任期，不重新起算。先由同職候補依序遞補，遞補後各自低於章程名額一半，才需要依法補選。',[...filing],[coopRule,...(filing.length?[coopRegister,coopAuthority]:[])]);
 }
 const filingLate=/晚送|晚交|晚寄|沒準時|逾期|超過(?:了)?(?:一個月|30[天日]|三十[天日])|(?:太久|才想到|才想起).{0,8}(?:才|要|想到)?(?:寄|報|送|交)/.test(src);
 if(!coop&&filingLate&&/大會/.test(src)&&/紀錄|記錄/.test(src)&&/縣府|主管機關|報備|寄/.test(src)&&!/理事會|監事會|修章|補助|清算/.test(src)){
  const assumed=!assoc&&!/會員(?:代表)?大會/.test(src);
  const summary='如果是一般協會的會員（代表）大會，紀錄從閉會算30日內報主管機關備查，不是從紀錄寫好或發文日算。若已有原紀錄、只是晚送，儘速補送並照實說明，保留原日期。第12條沒有規定逾期就自動罰款或需要重開；已收到公文就按其中的期限和要求辦理。';
  const r=determine('會員大會紀錄晚送：閉會起算，保留原紀錄補送','會務｜會議紀錄報備',summary,[['不要把通知、原始紀錄與補報日期混在一起','按實際會議日期記原紀錄，用真正的日期發文；不知道縣府個案會怎麼處理，核對承辦通知，不保證沒有其他處置。']],[minutesLaw,sanctions]);
  if(assumed){r.choiceHeading='如果不是一般協會會員大會，請先確認類型';r.choices=[{label:'一般協會會員（代表）大會',question:'一般協會會員大會紀錄晚交，多久要送縣府？'},{label:'理事會或監事會紀錄',question:'一般協會理事會監事會紀錄都要送縣府嗎？'},{label:'工業同業公會會議',question:'工業同業公會會員大會紀錄要幾天內寄給會員及主管機關？'}];}
  return r;
 }
 if(assoc&&facts.boardOnly&&facts.asksProxy&&!/報備|罷免|補助|視訊|線上|名冊.{0,6}公開|選舉|決算|監事.{0,6}退會/.test(src)){
  const steps=[['召集和出席是兩回事','監事會原則由監事會召集人召集。召集人不能依法召集時，先依章程及適用規定核對程序，不因有一張委託書就由理事長或一般會員接手。']];
  if(/補簽|代簽|出席|人數|算/.test(src))steps.push(['紀錄如實記載實到情況','委託出席、冒名代簽或缺席後再補簽，都不能把未實際到場的人算成出席。']);
  return determine('監事會要本人出席，不能用委託書','協會會務｜監事會出席','監事應親自出席監事會。即使監事寫了委託書，理事、一般會員或其他人也不能代監事出席，更不能算進監事會出席人數。',steps,[proxyLaw,supervise]);
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedIntentClusters=route;
})(typeof window==='object'?window:globalThis);
