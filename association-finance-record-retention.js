(function(root){
'use strict';
const src=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const socialRules=src('社會團體財務處理辦法第5、7、8、20、21、22條','D0050097');
const guildRules=src('工商團體財務處理辦法第8、31條','D0050106');
const coopRules=src('合作社財務報表及經費處理準則第5條','D0050114');
const coopLaw=src('合作社法第35、36條：應備簿冊與年度書表','D0050112');
const handover=src('人民團體會務輔導辦法第18條：改選移交清冊','D0020094');
const grantLink={title:'屏東縣政府對民間團體補助經費作業要點第8、10點（官方公告附件）',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
// Distinguish disposal from preparing financial reports, and do not authorize destruction on missing facts.
function strictDisposal(raw,prior){
 const q=String(raw??'').normalize('NFKC').trim().replace(/\s/g,'');
 if(!q||q.length>560||/公益勸募|政治獻金|稅務查核|醫療|信用合作社|合作社|公職選舉|開票|災害|刪除個資請求/.test(q))return null;
 const correction=prior?.both&&/^(?:更正|只改|補充)/.test(q)&&/甲/.test(q)&&!/另外|換題|改問/.test(q);
 const disposal=/碎掉|粉碎|(?:丟|扔)掉|銷毀|銷燬|先銷|可銷|不能銷|(?:能|要|可以|可不可以)(?:先)?丟(?:掉)?|先處理哪份|判斷保留期限.{0,16}點驗/.test(q);
 const documents=/會計|發票|帳冊|舊帳|帳簿|帳本|收支日報表|會計憑證|舊收據|資產負債表|決算程序|財務(?:檔案|文件)/.test(q);
 if((!disposal||!documents)&&!(prior?.sameSocialBatches===true&&/^(?:更正|只改|補充)/.test(q)&&/第二批/.test(q)))return null;
 const soc=/協會|社會團體/.test(q),guild=/商業(?:同業)?公會|工商團體|工業(?:同業)?公會/.test(q);
 const unknown=/(?:不清楚|不知道|沒有講|不確定|不知).{0,24}(?:一般協會|公會|團體類型|永久保存)|(?:一般協會|公會).{0,17}(?:不清楚|不確定|不知道)/.test(q);
 const select=q.match(/(?:;|；)財務銷毀團體:(soc|guild)$/)?.[1];
 const outcome=(summary,steps,refs,opts={})=>({direct:true,guarded:true,category:'會計檔案｜保存與銷毀',title:'先確認文件可否銷毀，不能只看年數',summary,steps,refs,questionState:{focus:'financial-record-disposal'},...opts});
 const privateRef=src('個人資料保護法第5、20條：目的與必要性','I0050021');
 const notPost=['含個資的原卷不貼群組','依法有必要提供時，只給得提供的範圍，遮蔽非必要的電話、地址、帳號與簽名；保留正本供授權者依程序查核。'];
 const social=['一般協會帳簿、憑證及報表','從年度決算程序辦理終了後至少保存十年。未結會計事項或依法須永久保存的資料，不因到十年就能銷。年限屆滿且無例外，經監事會點驗後才得銷毀。'];
 const under=/九年十一個?月|9年11個?月|差一個?月(?:才|到)?(?:滿)?十年|快十年了?但還差一個?月|未滿十年|不到十年|還沒到十年/;
 const nowMature=/(?:已|實際|今天|剛)(?:經|實際)?(?:滿|屆滿)(?:十|10)年/;
 const incomplete=/(?:查核|核銷|補助|會計事項|爭議|訴訟)[^,。;!?]{0,14}(?:還沒|尚未|未)(?:結|完|核銷)|(?:還是|仍|尚)未結/;
 const secondCorrection=prior?.sameSocialBatches===true&&/^(?:更正|只改|補充)/.test(q)&&/只改(?:第)?二批|只改第二批/.test(q)&&!/換題|另問|改問/.test(q);
 if(secondCorrection&&!/假如|假設|不確定|尚未點驗|還沒點驗|沒有點驗|沒有經過監事會|未經監事會|還未滿/.test(q)&&nowMature.test(q)&&/監事會.{0,6}點驗/.test(q)&&/不屬永久保存|不是永久保存/.test(q)&&/其他不變|其餘不變/.test(q)){
  return outcome('第一批相關事項仍未結，相關帳證先留。第二批已滿十年且已經監事會點驗，若確無未結、永久保存或另延長保留的要求，才可以依法銷毀。',
   [social,['只處理確認屆期的那批','保留點驗與處理紀錄。若有補助機關、訴訟或其他依法保留要求，先不要銷毀相關資料。']],[socialRules],{financialDisposalContext:{sameSocialBatches:true}});
 }
 if(soc&&!guild&&/一批.{0,65}(?:另一批|第二批)/.test(q)&&/年度決算(?:的)?程序/.test(q)){
  const [a,b]=q.split(/另一批|第二批/,2);
  if(nowMature.test(a)&&incomplete.test(a)&&under.test(b)){
   return outcome('兩批先都不要銷毀。第一批即使滿十年，相關事項尚未結案；第二批仍未滿十年，即使已點驗也不能提前銷毀。',
    [social,['分批標記','將與未結案件有關的資料另外註記。第二批到期時再確認例外與監事會點驗結果，不一次把兩批處理掉。']],[socialRules],{financialDisposalContext:{sameSocialBatches:true}});
  }
 }
 if(!guild&&(soc||/交接|移交/.test(q))&&under.test(q)&&/交接|移交/.test(q)&&!/可以先做好交接後銷毀|能不能在交接後銷毀/.test(q)){
  return outcome('不需要先銷毀才交接。未到保存年限的帳冊先留，按清冊點交保管；未結案及依法應永久保存的資料也先留。',
   [...(soc?[social]:[]),['做清冊，不動原件','按年度、資料種類、存放位置與未結案件逐項點交；先確認團體類型及適用的保管期限。']],[...(soc?[socialRules,handover]:[])]);
 }
 if(soc&&!guild&&under.test(q)&&/(?:決算(?:的)?程序(?:都)?(?:辦理)?(?:辦完|終了|結束)|決算(?:都)?(?:做完|辦完)|(?:做完|辦完)(?:年度)?決算)/.test(q)&&!/一批|兩批|第二份|哪一批|先後不同/.test(q)){
  return outcome('不可以，這一批從年度決算程序完成算起還沒滿十年，請先保留。就算監事會已經點驗，也不能提前銷毀。',
   [social,['滿十年後再核對','要同時確認沒有未結、永久保存或其他法定保留要求，再經監事會點驗；不是按開立發票或交接日開始算。']],[socialRules]);
 }
 const industrial=['商業公會按每份文書分類','臨時性會計憑證依法保管五年；收支日報表三年；資產負債表永久。正式帳冊、傳票、憑證原則十年。對有年限的各份核對保管起點、是否屆期、有無依法延長或其他保留義務，屆期經監事會點驗才得銷。'];
 if(unknown&&!select){
  return outcome('現在先不要銷毀。單憑放了十一年不能確定能銷：請先核對立案類型、文件種類與是否有永久保存或未結事項。',[social,industrial,notPost],[socialRules,guildRules,privateRef],{choices:[{label:'一般協會／社會團體',question:q+'；財務銷毀團體:soc'},{label:'商業或工業同業公會',question:q+'；財務銷毀團體:guild'}],choiceHeading:'這批文件是哪一類團體的？'});
 }
 if(select)return outcome('即使團體類型已確定，仍先保留這批文件。請核對究竟是哪種帳冊或報表、有無永久義務，以及該份文件應從何時起算，不因十一年就全部銷掉。',[select==='soc'?social:industrial,notPost],[select==='soc'?socialRules:guildRules,privateRef]);
 if(correction&&/9年11|九年十一|不足十年/.test(q)&&/未結/.test(q))return outcome('甲的第一份只有九年十一個月、第二份仍未結，兩份都先留。乙的文件種類與處理原則不因甲的更正而改變。',[social,industrial,notPost],[socialRules,guildRules,privateRef],{financialDisposalContext:{both:true}});
 if(soc&&guild&&/甲/.test(q)&&/乙/.test(q)){
  let list=[social,industrial,notPost];
  if(/9年11|九年十一/.test(q))list.unshift(['先留甲不足十年的那一份','即使已結案，決算程序終了後只有九年十一個月，仍未達十年。']);
  if(/未結/.test(q))list.unshift(['甲未結或永久文件仍留存','即使已滿十一年，仍未結案的會計文件先留；依法永久保存的文件不得銷毀。已結且滿十年之一般憑證另核是否可點驗銷毀。']);
  return outcome('甲、乙的規定不同，先分開留存和核對，不要整批銷毀。',list,[socialRules,guildRules,privateRef],{financialDisposalContext:{both:true}});
 }
 const d=[...q.matchAll(/(20[0-9]{2})年([0-9]{1,2})月([0-9]{1,2})日/g)];
 if(soc&&!guild&&d.length===2&&/決算程序.{0,17}(?:辦完|終了|結束)/.test(q)&&/今天|截至/.test(q)){
  const valid=([,y,m,dd])=>{const x=new Date(Date.UTC(+y,+m-1,+dd));return x.getUTCMonth()===+m-1&&x.getUTCDate()===+dd?x:null;};
  const start=valid(d[0]),now=valid(d[1]);
  if(start&&now&&now>=start&&!(start.getUTCMonth()===1&&start.getUTCDate()===29)){
   const expiry=new Date(start.getTime());expiry.setUTCFullYear(expiry.getUTCFullYear()+10);
   if(now<expiry)return outcome('目前未滿十年，這份先不能銷。依題述的決算程序完成日，至 '+expiry.toISOString().slice(0,10)+' 才屆十年，屆期也要確認有無例外與點驗。',[social],[socialRules]);
  }
 }
 return null;
}

function route(q){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>535)return null;
 if(/投票|開票|參選|候選人|選務/.test(t)&&/監票|唱票|記票|發選舉票/.test(t)&&!/統一發票|電子發票|開(?:立|具)發票|會計憑證|收支憑證|支出(?:憑證|傳票)|年度決算|報帳|核銷|會計帳/.test(t))return null;
 const z=t.replace(/(?:不是|並非|不屬於)(?:一般|原本的)?(?:信用合作社|工商(?:同業)?公會|商業(?:同業)?公會|工業(?:同業)?公會|公會|合作社|協會)(?=$|[，,；;。])/g,'');
 if(/信用合作社|信合社|農會|漁會|工會|基金會|財團法人|管委會|政治獻金|公益勸募/.test(z))return null;
 const guild=/工商(?:團體|(?:同業)?公會)|商業(?:同業)?公會|工業(?:同業)?公會/.test(z);
 const coop=/合作社/.test(z);
 const assoc=/協會|社會團體|社團法人/.test(z);
 if(!(guild||coop||assoc))return null;
 if(guild&&(coop||assoc)&&!/(?:不是|並非)(?:問)?(?:一般)?協會/.test(t))return null;
 const compare=coop&&assoc&&/(?:跟|與|和|比照).{0,8}協會|協會.{0,8}(?:一樣|相同|不同)|一不一樣/.test(t);
 if(coop&&assoc&&!compare)return null;
 const name=guild?(/商業/.test(z)?'商業同業公會':/工業/.test(z)?'工業同業公會':'工商同業公會'):coop?'一般合作社':/社區發展協會/.test(z)?'社區發展協會':'協會';
 const namedFile=/(?:原始|原本|舊|紙本|電子|支用|支出)?(?:發票|憑證|憑據|單據|收據)|收支傳票|傳票|總帳|日記簿|會計帳冊|舊帳冊|每月報表|月報|資產負債表|簿冊|決算報表|(?:紙本|電子)正本|掃描檔/.test(z);
 const facts=z.replace(/(?:沒有|沒|並無)(?:要|想)?(?:報|申請|領)?補助(?:案|款)?|(?:不是|並非)(?:問|要|在問)?(?:補助案|補助|保存年限|銷毀)|(?:沒|沒有|不會|不要|不打算)(?:要|想)?銷毀/g,'');
 const auditor=/監事會.{0,10}(?:查|看|調閱)|(?:請|由|讓)監事會.{0,10}(?:查|看|調閱)|監事(?:想|要|來)(?:查|看)/.test(facts);
 const noDestroy=/沒(?:有)?要銷毀|不會銷毀|不是問保存年限|不是問.{0,5}銷毀/.test(z);
 const life=/保存|保留|保管|留多久|留幾年|留.{0,5}(?:年|多久)|留存|(?:三|五|十|3|5|10)年|從哪(?:天|日|時)|何時起算|開始算/.test(facts);
 const destroy=/銷毀|銷燬|掃描|刪(?:掉|除|檔)|丟掉|粉碎|清掉|掃了|不能銷/.test(facts)&&!noDestroy;
 const resolvedPart=/(?:訴訟|官司|查核|爭議|核銷|會計事項)(?:目前|現在)?(?:已經|已|確定已)(?:確定|正式|全部)?(?:結案|終了|結束|結清)/g;
 const withoutResolved=facts.replace(resolvedPart,'').replace(/(?:沒有|並無|無)(?:任何|其他|另有)?(?:未了債權債務|未結會計事項|未結案事項|應永久保存(?:的)?(?:文件|事項)?|需永久保存(?:的)?(?:文件|事項)?)(?:或(?:需|應)永久保存(?:的)?(?:文件|事項)?)?/g,'');
 const hasResolved=facts.replace(resolvedPart,'')!==facts&&!/(?:不是|並非|不代表|尚不能確認|尚未確認)[^,。;!?]{0,18}(?:結案|終了|結束|結清)/.test(facts);
 const pending=/未結|還沒結|沒結案|等答覆|查核中|正在查核|還在查核|還在審查|補助在審查|核銷.{0,5}(?:沒結束|未結束)|還沒核銷完|已核銷一半|打官司|訴訟|借款在法院/.test(withoutResolved);
 const clearOrdinaryClosed=assoc&&!coop&&!guild&&destroy&&namedFile&&hasResolved&&!pending&&/(?:沒有|並無|無)(?:任何|其他)?(?:未了債權債務|未結會計事項|未結案事項)(?:或|與|及|和)(?:需|須|應)永久保存/.test(facts)&&!/(?:不確定|不清楚|不知道|還沒確認|可能有|假設|萬一)/.test(facts);
 const matureFromClosing=/(?:^|[,。;!?])(?:該會計年度|該年度|該年|會計年度|年度)?決算(?:的)?程序(?:辦理)?(?:已)?(?:終了|完成|辦完|結束)(?:後)?(?:已經|已)?(?:超過|滿|屆滿|逾|過了)(?:1[0-9]|[2-9][0-9]|10[0-9]|十[一二兩三四五六七八九]?|[二兩三四五六七八九]十[一二兩三四五六七八九]?)年(?![前內])/;
 const explicitEarly=/決算(?:的)?程序(?:辦理)?(?:已)?(?:終了|完成|辦完|結束)(?:後)?(?:已經|已)?(?:才|只有|不到|未滿)(?:[1-9]|[一二兩三四五六七八九])年/;
 // A follow-up may refer to the accounting file only by its unsettled status.
 const impliedAccountingFile=assoc&&!coop&&!guild&&destroy&&pending
  &&/(?:十|10)年|會計事項|帳(?:目)?(?:都|仍)?(?:還沒|未)結/.test(facts)
  &&/監事會.{0,8}點驗|年度決算|會計事項|帳(?:目)?(?:都|仍)?(?:還沒|未)結/.test(facts);
 const file=namedFile||impliedAccountingFile;
 if(!file)return null;
 const subsidy=/補助|核銷|專案.*公所/.test(facts);
 const hand=/離任|前任|上任|上一任|換會計|換財務|前一任|前財務|會計交接|移交|交給誰|要接|該接/.test(facts);
 const caseUnit=/改選|新任理事長|換理事長|剛換理事長/.test(facts);
 const disclosure=z.replace(/(?:不是|並非|不用|不要|不打算|無須|沒有要)(?:要|問|向會員|對外){0,2}公開/g,'');
 const publicAsk=/公開|會員(?:可|要|能)|群組|給會員/.test(disclosure);
 if(!(life||destroy||auditor||hand&&subsidy&&pending))return null;
 if(/要先審|誰先審|要附什麼|稅籍登記|稅號|稅務查核|多少會費|選舉名冊|理監事會議出席費|捐贈物資漏報/.test(facts)&&!(life||destroy&&file))return null;
 const doc=t.match(/財務檔案確認:(收支憑證|年度書冊|未結或查核|不知道)/)?.[1];
 const ledgers=/帳冊|帳簿|總帳|日記簿|傳票|憑證|憑據|發票|收據|單據/.test(facts);
 const closure=/年度(?:預)?決算|資產負債表|年度預算|財產(?:清冊|登記簿)/.test(facts);
 const reports=/月報|每月報表|日報/.test(facts);
 const auditOnly=auditor&&noDestroy&&!life;
 const dates=assoc&&!coop&&!guild?'依社會團體財務處理辦法第21條，會計帳簿、會計憑證與會計報告表冊，都是自年度決算程序辦理終了後起算，至少保存十年；不是發票開立、購買或會計交接那一天起算。先查該年度決算實際完成日期。':
 guild?'工商團體財務處理辦法第31條按文件分類，不能都從一個日期掃描後銷掉，也不要把一般協會的起算規則直接套上。':
 '合作社財務報表及經費處理準則第5條將會計檔案整理、保管列為會計事務；合作社法第35、36條另規定備置簿冊和年度書表。這些條文沒有給每種原件同一個銷毀年限，不能把協會十年或工商公會月報三年套到一般合作社。';
 const steps=[];
 if(!auditOnly)steps.push(['先按團體類型及文書判斷保存年限',dates]);
 if(guild){
  steps.push(['年度預決算、正式支出憑證與月報分開',
   '年度預決算案、資產負債表等永久保管；一般收支帳冊、支出傳票、憑證、日記簿及總分類帳保管十年；臨時憑證及短期借貸等五年；日報表、月報表與留底三年。不要把正式支用憑據當臨時憑證或月報。']);
  steps.push(['屆期後經監事會點驗，掃描不等於可銷毀',
   '只有已屆規定年限的檔案，經監事會點驗後才可銷毀；不是理事長或監事本人同意即可。特殊原因延長，由理事會、監事會通過並報主管機關備查。查核或爭議所需的檔案，先保留並核對適用程序，不只憑掃描就丟正本。']);
 }else if(coop){
  steps.push(['還在查核或尚未確定適用規範，先留正本與電子檔',
   '請原登記主管機關，以及該案補助或稅務承辦（如適用），按合作社種類、實際文件及年度說明規則；不要因掃描、舊會計說法或他團體年限逕行刪除。'+(compare?'協會不同：依社會團體財務處理辦法第21條，自年度決算程序終了後至少十年，未結事項和永久文件例外。':'')]);
 }else if(!auditOnly){
  steps.push(['還沒結案或屆期，不要先刪原件',
   '不到十年不可銷毀；應永久保存的檔案，及未結會計事項相關資料，不適用屆期就銷毀。'+(pending?'您提到仍有核銷、查核或爭議，與該案相關的紙本正本、原電子憑證或唯一可讀掃描檔，先不要刪除、粉碎或丟棄。':'若有核銷、查核、借款或訴訟未結案，先保留相關檔案。')+'已到期且無例外，由監事會點驗後才可以銷毀，不是監事本人同意就夠。特殊需要延長，可經理事會與監事會或理監事聯席會議通過。']);
 }
 if(subsidy)steps.push(['正本已交補助機關，留能追查的團體存檔',
  '按核定函與補助承辦要求查原件應由誰保存；若已送出，在團體檔案保存可讀副本或電子憑證、傳票或編號、送件清單、收文號／回執、交件日期及原件所在。這些不是一律能取代正本的規定；原件不在時，向原補助承辦確認認可的留存或補正做法，未結案先不刪。']);
 if(hand||caseUnit)steps.push(['前任手上的資料，移交到團體管得住的地方',
  (caseUnit&&!coop&&!guild?'若是每屆改選的正式交接，依人民團體會務輔導辦法第18條造清冊，新任理事長就任後會同監交人於15日內接收。':'一般會計或工作人員交接，依職務與內規交給接任且有權處理的團體財務人員，勿把正式改選的15日套到所有離職。')+
  '分列原件、電子檔、保管位置、帳冊對應及未結項目。從個人手機妥為交付必要的團體檔案，先讓接任人驗收可讀、完整及已備份，再依團體程序處理私人裝置上的副本；不要求交個人手機、密碼或上傳小屏。']);
 if(assoc&&!coop&&!guild&&(auditor||publicAsk))steps.push(['監事會查帳與會員拿走原始資料是兩件事',
  '依第22條，由監事會在定期監事會議，必要時在臨時監事會議依職權查核。請財務人員備妥原始發票或單據及傳票、註記待查項目，在受控方式下給監事會查閱。第20條要求財務收支定期公告，並不因此要把所有原始憑證或個資貼到會員群組。會員若要調閱，另外核對章程、查閱範圍及涉及個資的處理方式。']);
 if(!steps.length)return null;
 const rawKnown=ledgers||closure||reports;
 const opts=!doc&&raw.length<300&&(coop&&!compare&&!pending&&!rawKnown||guild&&/資料|文件/.test(facts)&&!closure&&!reports&&!/傳票|憑證|月報/.test(facts));
 let summary=auditOnly?'您只問監事會查原始發票，不是補助或銷毀。可由團體財務人員備妥憑證給監事會依職權查核，不必把原始檔案貼到群組。':
  coop?'一般合作社的檔案規則不同，不直接套協會或工商公會的年限；仍在查核或未結案，請先保留。':
  guild?'工商公會文件分為永久、十年、五年和三年；掃描後不能一律銷毀。':
  '協會的會計憑證從年度決算程序辦理終了後起算，至少保存十年。'+(pending?'未結案相關文件先不要刪掉。':'發票日期不是起算日。');
 if(clearOrdinaryClosed&&matureFromClosing.test(facts))summary='題述已滿十年、相關案件已結，若沒有永久保存、延長保留或其他法定保留要求，可以在監事會點驗後依法銷毀；不要逕自丟棄。';
 if(clearOrdinaryClosed&&!matureFromClosing.test(facts))summary=(explicitEarly.test(facts)?'不到十年不能銷毀。':'結案不代表可以銷毀；先核對年度決算程序終了後是否已足十年。')+'即使屆期，也須無保留例外並經監事會點驗。';
 if(!namedFile&&impliedAccountingFile)summary='不可以。即使已滿十年且監事會已點驗，和未結會計事項有關的資料仍要保留；應永久保存的資料也不能銷毀。';
 if(guild&&doc==='年度書冊')summary='您選的是年度預決算或資產負債表：依第31條永久保管，不能當月報、到三年就清掉。';
 if(guild&&doc==='收支憑證')summary='您選的是日常收支憑證：正式支出傳票、憑證與日記簿原則保管十年；臨時憑證另有五年分類，先核對文件種類。';
 if(doc==='未結或查核')summary='仍在查核、核銷或爭議中的相關文件先保留；不要因一般年限屆滿就刪除唯一原始憑證。';
 return {direct:true,category:name+'｜會計憑證保存與查核',title:compare?'一般合作社與協會：分開看憑證保管':name+(auditOnly?'：監事會查原始憑證，和公開文件不同':'：會計憑證的保存年限、交接和銷毀'),summary,steps,
  refs:[...(guild?[guildRules]:coop?[coopRules,coopLaw,...(compare?[socialRules]:[])]:[socialRules]),...(hand&&caseUnit?[handover]:[]),...(subsidy&&/屏東|本縣|縣府|縣政府|公所/.test(facts)?[grantLink]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:opts?'clarify':'compound'},...(opts?{choiceHeading:'需要辨認哪一類資料？',choices:[['日常收支憑證','收支憑證'],['年度財務書冊','年度書冊'],['還在查核或未結案','未結或查核'],['不確定文件種類','不知道']].map(([label,key])=>({label,question:raw+'；財務檔案確認：'+key+'。'}))}:{})};
}
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.strictDisposal=strictDisposal;}
else {root.verifiedFinanceRecordRetention=route;root.verifiedStrictFinanceDisposal=strictDisposal;}
})(typeof window==='object'?window:globalThis);
