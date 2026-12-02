(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const w=n=>ref('勞動基準法','N0030001',n), m=n=>ref('民法','B0000001',n),c=n=>ref('合作社法','D0050112',n);
const fund={title:'勞動部：積欠工資墊償基金的適用條件',source:'https://www.mol.gov.tw/1607/1632/1640/80470/'};
const status={open:'團體仍在運作，沒有清算',closed:'已歇業、進入清算或遭宣告破產'};
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>420)return null;
 const choose=raw.match(/^櫃檯確認欠薪狀態:(open|closed)$/)?.[1];
 const base=choose?prev?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:合作社|協會|社會團體|家教|單純欠款)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信合社|信用合作社|股東會|商業同業公會|農會|漁會|工會|承攬方不是|理監事的出席費/.test(t))return null;
 const assoc=/協會|社會團體|社團法人/.test(t),coop=/合作社/.test(t);
 if(assoc&&coop)return null;
 const payroll=/工資|薪資|薪水|月薪|發薪|薪給|薪資單/.test(t);
 const worker=/受僱|受雇|受聘|員工|全職|月薪|勞動契約|勞工|聘用|聘的社工|給我們.{0,3}薪/.test(t);
 const onlyVolunteer=/(?:不是|並非)(?:受僱|受雇|員工)|只是志工|僅志工|不是領薪|志工車馬|志工車資/.test(t)&&!/確實受僱|同時(?:也是|是)員工/.test(t);
 const delayed=/等.{0,12}(?:到|來|撥|入帳|結案|核銷|下來).{0,6}(?:才|再|後)|(?:才|再).{0,6}(?:發薪|發這個月|給薪|發工資)|延(?:後|遲).{0,8}(?:給薪|發薪|工資|薪資)|欠薪|薪(?:水|資)還沒到|薪(?:水|資).{0,9}(?:沒給|沒發|未發)/.test(t);
 if(!choose&&(assoc||coop)&&/補助|專案經費/.test(t)&&worker&&payroll&&delayed&&!onlyVolunteer&&!/歇業|正式清算|宣告破產|墊償|理監事.{0,5}(?:一同|一起|要不要賠)|挪用|薪資補助核銷/.test(t)){
  const steps=[
   ['先按原定日期付薪，補助另向核定窗口處理','如果團體是雇主，應依勞動契約、原定發薪日及適用法令，直接全額付款並提供各項工資明細。補助還在申請、已核未撥或正在核銷，都不當成延後給付的理由；先循團體合法預算與權限處理薪資，不用捏造憑證或由未獲授權的人付款。'],
   ['出勤與薪資各留原始資料','雇主的工資清冊、出勤紀錄各保存五年。出勤應逐日記到分鐘；勞工可請求自己出勤紀錄的副本，不需要拿或公開全員出勤及薪資。另留勞動契約、原約定日期、薪資明細、入帳或未入帳證明及往來。'],
   ['已過發薪日，就用書面向雇主求助','寫明尚未支付的月份、應發日期和款額，請雇主給付並留書面紀錄。若仍未處理，可向工作所在地的勞工主管機關申訴或申請勞資爭議調解；在屏東可找縣府勞動暨青年發展處。補助問題向原核定機關另查。']
  ];
  return {direct:true,guarded:true,category:'團體用人｜補助與發薪',title:'補助進度不是延後發薪的理由',summary:'確實受僱的人，雇主仍須照原約定和法令發工資；不能自行改成等補助或結案再發。',steps,refs:[w(22),w(23),w(27),w(30),w(74)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'}};
 }
 const next=!choose&&!assoc&&!coop&&!!prev?.q&&/^(?:那|所以|如果|更正|補充)/.test(t)&&/勞保局|理監事|理事|監事|代墊|墊償|清算|薪水|工資|個人|共同/.test(t)&&!/換題|新題|另問|退休年齡|選舉|賣屋/.test(t);
 const group=assoc?'assoc':coop?'coop':choose||next?prev?.group:null;
 if(!group&&!assoc&&!coop)return null;
 const wages=/欠薪|欠.{0,18}(?:薪水|工資|薪資)|積欠.{0,18}(?:薪水|工資|薪資)|沒(?:有)?(?:發薪|發工資|領到薪水)|領不到薪水|薪水.{0,8}(?:欠|沒付)|工資.{0,8}(?:欠|沒付)/.test(t);
 const liab=/(?:理監事|理事長|理事|監事|幹部|個人|代表).{0,22}(?:賠|責任|共同欠薪|一起告|挪用|轉到)|(?:賠|追究|告).{0,12}(?:理監事|理事長|理事|監事)|全體.?理監事/.test(t);
 const liquidation=/(?:已|進入|宣告|正式).{0,9}(?:清算|歇業|破產)|歇業|法院清算|破產|墊償/.test(t);
 const contract=/外包|承攬|外部攝影|志工|誤餐|交通費|不是員工/.test(t)&&!/確實受僱|實際受僱|扣薪|積欠工資/.test(t);
 if(contract||!((wages&&(liab||liquidation||group==='coop'&&/股息|股金|社員/.test(t)))||next||choose))return null;
 const negLiquid=/(?:沒有|未|不曾|未曾|並未)(?:進入|正式)?(?:清算|歇業|破產)|仍在(?:營業|運作)|還在(?:營業|運作|辦活動)/.test(t);
 const actual=/已.{0,8}(?:進法院清算|進入清算|清算|歇業|破產)|(?:已|遭)宣告破產|法院.{0,6}(?:清算|破產)/.test(t);
 const stage=choose||(actual&&!negLiquid?'closed':negLiquid?'open':next?prev?.stage:null);
 const ask=!stage&&/墊償|代墊|清算|歇業/.test(t);
 const refs=[w(22),w(23),m(28),m(184)], steps=[];
 const summary=stage==='closed'?'已正式歇業、清算或破產，先確認債權申報及期限，再向勞保局查是否符合積欠工資墊償條件；不要等補助撥款才處理。':group==='coop'?'社員股息和受僱工資是兩件事。真正的雇主須依法發工資，不能因沒決算或不發股息就連工資也不付。':'先向真正的雇主請求欠薪。如果聘僱的是協會，理監事不會只因擔任職務，就自動成為共同的工資債務人。';
 steps.push(['先確認欠薪的是哪一位雇主','看誰簽勞動契約、支付薪資、辦投保及實際指揮工作；理事長代表團體簽名，不等於他必然以個人名義聘僱。以協會或合作社為雇主，先向團體請求。沒有法院法人登記或資料互相矛盾時，需就實際契約與組織身分個別核對。']);
 if(liab||group==='assoc')steps.push(['理監事個人責任要另外證明','若有個別理事挪用等具體行為，可保留資料，由法律專業評估行為、故意或過失、損害及因果；已登記法人之代表執行職務造成損害，另看民法第28及184條。不是所有理監事一律賠，也不能只憑傳聞宣布個人有責任。']);
 if(group==='coop'){steps.push(['股息、社股和工資不互抵','股息依合作社法及實際結餘，股金依出社規則；受僱社員的工資則依勞動契約。監事可以查核、理事應依權責處理，但其職務不等於個人共同欠薪。']);refs.push(c(22),c(39));}
 if(stage!=='closed'){steps.push(['還在運作：保留證明，走申訴或調解','留勞動契約、出勤、工資明細和銀行資料，書面列欠薪月份與金額要求給付；可向所在地勞工主管機關申訴或申請勞資爭議調解。補助未入帳，不是延後發薪的理由。']);refs.push(w(27),w(74));}
 if(stage==='closed'||ask||liquidation){steps.push(['清算或破產：另外確認債權程序與基金','有正式程序時向法院公告所載清算人、破產管理人或指定窗口查申報期間及所需文件；有歇業、清算或宣告破產且請求未獲償等條件，可向勞保局核對墊償。不是還在正常營運的一般遲發就能領，也不保證全額。調解可以協助確認債權，但不要因此錯過公告期限。']);refs.push(w(28),fund);}
 return {direct:true,category:'團體用人｜欠薪請求與個人責任',title:'先找真正的雇主，個人責任另看具體行為',summary,steps,refs,wageLiabilityContext:{q:base,group,stage},questionState:{focus:'cross-employer-wage-liability'},...(ask?{choiceHeading:'團體現在還在營運，還是已經進入歇業、清算或破產？',choices:Object.entries(status).map(([k,label])=>({label,question:'櫃檯確認欠薪狀態:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedEmployerWageLiability=route;
})(typeof window!=='undefined'?window:globalThis);
