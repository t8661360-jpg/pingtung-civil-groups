(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const l=n=>ref('公益勸募條例','D0050138',n), rule=n=>ref('公益勸募許可辦法','D0050147',n);
const tags={permitted:'已取得公益勸募許可',private:'個別主動捐贈／會員捐贈',unlicensed:'公開募集但沒有許可'};
const emergencyText={title:'衛福部修正發布：公益勸募許可辦法第2條',source:'https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg027165/ch08/type1/gov70/num21/Eg.pdf#page=1'};
function filingWindow(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>325||/^(?:換|另問|另外問|不問勸募)|政治獻金|選舉募款|宗教活動|香油錢|政府補助|縣府補助|教育補助|合作社|信用合作社|寺廟|違規處罰|已拿到許可.{0,12}(?:延長|改期)|已取得許可.{0,12}(?:延長|改期)/.test(t))return null;
 const passive=/(?:沒有|不曾|未曾)(?:向外|對外|公開)?(?:發起|呼籲|號召)?(?:勸募|募款|募集)|只(?:是|有).{0,14}(?:主動捐|自願送|自己.{0,5}捐)|主動捐贈.{0,12}(?:沒有|沒有對外)/.test(t);
 if(passive)return null;
 const carry=prior?.filing&&/^(?:同樣情況|同樣是|那|補充|我只補充|更正|如果|文件|董事會紀錄|理事會紀錄)/.test(t);
 const fundraising=/勸募|募款|募捐|對外募|公開募|開放.{0,7}捐款|請大家捐款/.test(t);
 const filing=/(?:21|二十一)(?:天|日)|先.{0,6}(?:申請|開.{0,4}(?:理事會|董事會)|收錢|收款|收捐|開放捐|募)|(?:申請|許可).{0,12}(?:日|天|文件|紀錄|會議)|文件.{0,8}(?:補|趕不及)|(?:紀錄|文件).{0,9}(?:來不及|還沒|補件|補附|不齊)|申請.{0,9}先|免.{0,4}(?:日|天|申請)|補件/.test(t);
 if(!filing||!fundraising&&!carry)return null;
 const ordinary=/(?:不是|並非|不屬|沒有)(?:要|因|為)?(?:緊急)?(?:救災|災害)|(?:一般|定期|年度)(?:的|非緊急)?(?:公益)?(?:勸募|募款|募集)|不屬緊急/.test(t.replace(/(?:不是|並非)(?:一般|定期)(?:公益)?(?:勸募|募款|募集)/g,''));
 const urgentExplicit=/緊急救災|急著救災|急募救災|災後急募/.test(t);
 const urgentPossible=/(?:水災|颱風|風災|地震|災後|洪水|救災|災民|震災)/.test(t);
 const mode=ordinary?'normal':urgentExplicit?'emergency':urgentPossible?'possible':carry?prior.filing:null;
 if(!mode)return null;
 const isSchool=/公立學校/.test(t), isAdmin=/行政法人/.test(t), isPrivateSchool=/私立學校|私校/.test(t);
 const notEntity=/(?:沒有|沒有辦|未辦|未完成|還沒|尚未).{0,8}(?:法人登記|登記為法人)|只有.{0,10}(?:縣府|主管機關)立案|只立案|不是法人/.test(t);
 const corp=!isSchool&&!isAdmin&&!notEntity&&/公益(?:性)?社團法人|已(?:辦|完成).{0,5}法人登記|財團法人/.test(t);
 const kind=isPrivateSchool?'non':notEntity?'non':isSchool?'school':isAdmin?'admin':corp?'corp':carry?prior.kind:'unknown';
 const steps=[], refs=[rule(2),emergencyText,l(5),l(7)];
 const title=mode==='normal'?'一般公益勸募仍應提前 21 日申請':'緊急救災不受提前 21 日限制，但仍要申請許可';
 const summary=kind==='non'?'只有立案未完成法人登記的一般協會，不能以自己名義發起公益勸募；私立學校也不屬本條例列的公立學校。可先找依法具資格的勸募團體確認合作方式。':mode==='normal'?'一般公益勸募應在活動開始 21 日前申請許可。只有因緊急救災申請才不受這個提前送件期限；不能只因來不及備件就當成救災。':mode==='possible'?'如果主管機關認定這次確實是緊急救災，申請不受提前 21 日限制；但仍要申請並取得許可，不能先向公眾收錢。':'不用提前 21 日送件，但仍須申請許可，取得許可後才開始對外募款。能補指定文件，不等於能先收款。';
 if(kind!=='non'){
  const docs=kind==='school'?'報經該校行政會議同意的會議紀錄或文件':kind==='admin'?'有理（董）事會的行政法人按法人文件辦；未設理（董）事會者，準備監督機關同意的會議紀錄或文件':kind==='corp'?'法人登記證書及理（董）事會同意發起的會議紀錄':'法人備登記證書與理（董）事會同意紀錄；公立學校備行政會議同意文件；未設理（董）事會的行政法人備監督機關同意文件';
  steps.push(['先準備申請書及應備文件','申請書先載明活動計畫、募得財物使用計畫及經費概算等。第2條第1項第2款：'+docs+'。'+(mode==='normal'?'一般案件須依規定附齊，不套救災五日補附。':'緊急救災僅這一款的文件可自主管機關受理日起 5 日內補附，逾期未補將駁回。先核實活動與資料是否符合，不是所有文件都能後補。')]);
  steps.push(['哪裡送、多久會有回覆','單一縣市向勸募活動所在地縣市政府申請，跨越直轄市、縣市向中央主管機關（衛福部）申請。'+(mode==='normal'?'一般件自受理之日起 21 日內處理，必要時得延長 14 日，與活動前的申請期限不同。':'緊急救災案件自受理日起 7 日內核復，並非第 7 日就自動許可。是否屬緊急救災必要時由主管機關會商認定。')]);
 }
 if(/收據|單據|開立|捐款證明/.test(t)){steps.push(['捐贈收據另辦','依法收受勸募所得須開正式收據，載明許可文號、捐贈人、金額或物品及日期。不能以先開收據代替取得勸募許可。']);refs.push(l(16));}
 if(/延長|改活動日期|改起迄/.test(t)){steps.push(['延長或改活動日期不是緊急申請','若原活動仍在許可期間，依第3條另核活動上限及事前申請；先取得適用的會議或監督機關同意，於變更前 7 日敘明理由報請許可。未獲許可不要自行延長。']);refs.push(rule(3),l(12));}
 return {direct:true,guarded:true,category:'公益勸募｜許可申請與緊急救災',title:kind==='non'?'先確認能以哪個團體名義申請':title,summary,steps,refs,fundraisingUseContext:{filing:mode,kind},actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-fundraising-filing-window'}};
}
function route(q,prior){
 /* 第326輪巡檢：募款被私用／侵占問的是違規後果，不是用途變更，交給規則層 */
 if(/(?:理事長|總幹事|會計|出納|幹部|有人|負責人).{0,10}(?:挪用|挪去|私用|私吞|侵占|吞掉)|(?:挪用|私吞|侵占).{0,10}(?:理事長|總幹事|會計|出納|幹部)/.test(String(q??'').replace(/\s/g,'')))return null;
 const safeRegion=root.verifiedFundraisingRegionSafe?.(q,prior);if(safeRegion)return safeRegion;
 const filing=filingWindow(q,prior);if(filing)return filing;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>465)return null;
 const pick=raw.match(/^櫃檯確認捐款來源:(permitted|private|unlicensed)$/)?.[1];
 const t=pick?prior?.q??'':raw;
 if(!t||/信用合作社|回饋金可以發給|捐血/.test(t))return null;
 const subsidyOnly=/沒有要向民眾募款|只(?:問|是|有)政府補助|只是縣府補助|純粹是補助|不涉及勸募/.test(t);
 if(subsidyOnly&&/補助/.test(t)&&/用在哪|餘款|剩的補助|改用途|變更|挪|七天|七日|7日/.test(t)){
  return {direct:true,category:'補助｜用途與餘款',title:'只有政府補助，不套公益勸募用途變更期限',summary:'不套公益勸募的七日規定。若這筆錢只是政府補助、不是勸募所得，先看補助核定函和計畫；要改用途或處理餘款，先問原補助機關能否變更、是否須繳回，未確認前別另花。',steps:[['先拆開不同經費來源','同一活動若另有捐款或勸募專款，分開查原條件，不把補助和捐款互相挪用。各項補助的變更與結報要看原核定條件，不猜統一期限。']],refs:[l(7),rule(6)],questionState:{focus:'cross-subsidy-not-fundraising'}};
 }
 if(subsidyOnly)return null;
 const unlicensed=/公開.{0,10}(?:募款|勸募|募集).{0,12}(?:沒申請|沒許可|沒有許可|未取得|未經許可)|(?:沒拿到|未取得|未經|沒有)許可.{0,15}(?:對外|公開|社群).{0,8}(?:募款|勸募|募集)/.test(t);
 const privateGift=/不是公開勸募|不是許可勸募|沒有公開募款|熟人.*捐給|^(?!.*有拿到勸募許可).*主動捐|只向會員募|只有會員捐|個別指定捐款/.test(t)&&!/公開催募但沒申請|公開募款但沒許可/.test(t);
 const permitted=/取得.{0,4}勸募許可|拿到.{0,4}勸募許可|有.{0,4}勸募許可|許可字號|核准.{0,8}(?:勸募|使用計畫)|原本有許可|許可勸募/.test(t)&&!privateGift&&!/還沒(?:拿到|取得)|有沒有.{0,4}勸募許可|沒許可|未取得/.test(t);
 const fund=/捐款|捐贈|捐的人|募款|勸募|募得|善款|捐給|募來|修繕款/.test(t);
 const purpose=/挪|(?:變更|改|換|移).{0,9}(?:用途|計畫|用途|買|活動|支付|用在)|用途.{0,7}(?:換|變更|改)|改成|改作|轉做|撥.*(?:活動|費)|指定|異議|捐的人不同意|捐款人不(?:同意|答應)/.test(t);
 const bought=/改成|改作|挪|換用途|改用途|重新分配|理事會決議改|改掉|挪做|拿去付|從.{0,10}款撥|同類|不同意/.test(t);
 const rest=/剩下|賸餘|餘款|剩款|剩錢|還有餘額|結案有剩/.test(t)&&/修好|執行完|結案|沒用完|計畫完成|做完/.test(t);
 const follow=!pick&&prior?.group&&/^(?:那|如果|補充|更正|原來)/.test(t)&&!/換題|另問|新題|只問補助/.test(t)&&(purpose||rest);
 if(!pick&&!follow&&!(fund&&(purpose&&bought||rest)))return null;
 const category=pick||(unlicensed?'unlicensed':privateGift?'private':permitted?'permitted':follow?prior.group:null);
 const refs=[],steps=[];const add=(h,b,...rs)=>{steps.push([h,b]);for(const x of rs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!category){
  summary='先不要挪用這筆錢。已許可的公益勸募、個別指定用途的捐款，以及縣府核給的補助，不是同一套規則。';
  add('先確認款項來源','有勸募許可文或專案，就查原核准的使用計畫；沒有的話先查捐款收據、當初募集方式及約定。若曾對不特定民眾公開募集卻沒有許可，不要把它當個別主動捐贈；先核主管機關程序。',l(6),l(7),l(22));
 }else if(category==='unlicensed'){
  summary='若確實對外公開募集卻沒有許可，不能當成個別主動捐贈，也不能靠理事會改用途就使用這筆款。先停止公開募集、保留收支資料，向勸募所在地主管機關確認依法返還的程序。';
  add('把返還和申請許可分開','公益勸募未經許可，已募得的財物原則應返還捐贈人；難以返還須經主管機關認定，不能逕拿來支付其他費用。以後要公開募集，先確認是否須取得許可，不能預設之後拿到許可就涵蓋先前進帳。',l(7),l(22));
 }else if(category==='private'){
  summary='如果確實是個別主動捐贈，不是更改已許可的公益勸募計畫，不直接套「決議後 7 日內報許可、至少 1 個月異議」的程序。原先有指定用途，也不要自行改用。';
  add('先留書面同意和資金紀錄','先核對捐贈約定或附帶負擔，相關捐贈人同意變更時保留證明，依章程與團體核銷程序處理。若是公益勸募團體接受外界主動捐贈，仍須開收據、定期公開徵信、按指定用途使用，並依身分類別辦理年度備查。',l(6),ref('民法','B0000001',412));
 }else if(rest||pick&&prior?.rest){
  summary='原許可計畫確實完成才叫賸餘。要做同類公益用途，須在計畫執行完竣後 3 個月內擬具賸餘使用計畫，報主管機關同意後才能支出；再執行最長 3 年。';
  add('賸餘與原案結案分開','勸募所得包含孳息，先核原計畫與帳上剩餘。原案計畫執行完竣後 30 日內，使用情形提理事會或董事會通過、公告與公開徵信，再檢附成果和支出明細報備；依法獲准可延長最多 30 日。賸餘不依規處理不能自行留下。',l(19),l(20),l(22),ref('公益勸募條例施行細則','D0050146',2));
 }else{
  summary='不能先把已許可的勸募款挪去付原計畫以外的費用。要改原許可使用計畫，理事會同意後 7 日內報主管機關許可，新的用途沒有獲准前不要先支出。';
  add('同時告知捐贈人，保留異議與退款紀錄','同時通知捐贈人或公告，留至少 1 個月讓捐贈人提出異議；期限內異議者須返還所捐財物。公告要可辨識是什麼計畫、改了什麼及異議方法，不假定只發一則社群貼文就一定符合該案要求。',rule(6));
  add('先核新用途是否符合，再做帳及徵信','查原許可計畫及公益用途規定；交通費等項目不能只因內部決議就算合格。留原許可、變更文件、理事會紀錄、通知／公告日期、異議退款、憑證和專案帳。計畫結束後依規定辦理公開徵信和結報。',l(8),l(17),l(19),l(20));
 }
 return {direct:true,category:'公益勸募｜變更用途與賸餘',title:'捐款要換用途，先查是哪一種款項',summary,steps,refs,fundraisingUseContext:{q:pick?prior.q:raw,group:category,rest},questionState:{focus:'cross-fundraising-use'},...(!category?{choiceHeading:'這筆款項從哪裡來？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認捐款來源:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedFundraisingUseChange=route;
})(typeof window!=='undefined'?window:globalThis);
