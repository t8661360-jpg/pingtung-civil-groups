(function(root){
'use strict';
const ref=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>ref('人民團體法','D0050091',n),g=n=>ref('人民團體會務輔導辦法','D0020094',n),e=n=>ref('人民團體選舉罷免辦法','D0050093',n);
const common={direct:true,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
function activityOversight(t){
 if(!/協會|社會團體|人民團體|社團法人/.test(t)||/合作社|商業同業公會|職業工會|工業會|農會|漁會|基金會/.test(t))return null;
 const activity=/活動|業務|招生|授課|售票/;
 if(!activity.test(t))return null;
 const privateOnly=/(?:不是|並非|沒有).{0,8}(?:主管機關|局處).{0,5}(?:發函|來函|來文)/.test(t)&&/非會員|民眾|個人/.test(t)&&/第19條|會務輔導辦法/.test(t);
 if(privateOnly)return {...common,guarded:true,questionState:{focus:'verified-association-activity-oversight'},category:'協會活動｜發函查核',title:'個人不能依第19條要求協會交資料',summary:'不能。這一條授權主管機關或目的事業主管機關通知團體提出資料，不是給民眾直接要求協會提供未公開財務報告的權利。',steps:[['其他管道另看身分及資料','若是申請政府機關已持有的資料，或依法主張會員查閱權，需另外依相關規定判斷。請不要把未公開報告或無關個資直接貼到網路。']],refs:[g(19)]};
 const authority=/目的事業主管(?:機關|單位)|活動主管(?:機關|單位)|管(?:這個|這項|該)(?:活動|業務)的(?:機關|局處|單位)/;
 const official=/來函|來文|發函|公文|原來發文|正式通知/;
 const materials=/計畫|執行情形|做到哪|花費|財務|收支/;
 if(!authority.test(t)||!official.test(t)||!materials.test(t))return null;
 const permit=/許可|公開招生|收費授課|售票/.test(t);
 const steps=[['先按原函確認並回覆','核對發文機關、業務事項、需要的資料、期限及收件方式。依原函向發文機關呈送所需的活動計畫、執行情形或財務報告；不要只交社會處代替回覆。權責或資料範圍不清楚，就向發文機關確認並留存回覆紀錄。']];
 if(permit)steps.push(['團體立案不替代業務許可','公開招生、收費授課或售票如果依該項目的事業法令須立案或核准，還要依該法令向對應機關辦理。團體立案證書不等於已有該項許可，也不宜只看到收費就說所有活動都要申請。']);
 return {...common,guarded:true,questionState:{focus:'verified-association-activity-oversight'},category:'協會活動｜發函查核',title:'管這項活動的機關也可以依法發函',summary:'可以，不是只有原立案的團體主管機關。目的事業主管機關也可以依職權通知協會在指定期限內提供活動資料。'+(permit?'如果該項業務依法另須許可，協會立案不能代替。':''),steps,refs:[g(19),...(permit?[g(20)]:[])]};
}
function dualFiling(question,previous){
 const t=String(question??'').normalize('NFKC').replace(/\s+/g,'');
 const activityAnswer=activityOversight(t);if(activityAnswer)return activityAnswer;
 if(!t||t.length>285||/合作社|社員大會|工會|公會|工業會|農會|漁會|基金會|股東|管委會|成立大會|銀行開戶|罷免|遞補|補選|撤銷|選票|出席不足|法院訴訟|會址.{0,8}(?:搬|變更|異動)|公開.{0,7}名冊|實際未召開/.test(t.replace(/(?:不是|並非)(?:商業(?:同業)?|工業|職業)?公會|(?:不是|並非)(?:要)?解散/g,'')))return null;
 if(/(?:已)?解散|清算/.test(t.replace(/(?:不是|並非)(?:要)?(?:協會)?解散/g,'')))return null;
 const reset=/^(?:換題|換一題|換個問題|新題|新問題|另問)/.test(t);
 const carry=!reset&&previous?.dualFiling&&/^(?:更正|補充|那|所以|如果)/.test(t)&&/理事長|負責人|法院|銀行|印鑑|章程沒改/.test(t);
 const org=/協會|社會團體|人民團體|社團法人/.test(t);
 const assembly=/(?:會員(?:[（(]?代表[）)]?)?|全體會員)大會|(?:年度|定期)?大會(?:紀錄|已(?:經)?(?:閉會|散會|開完|結束)|閉會|散會|開完|結束)/.test(t);
 const closed=/散會|閉會|結束|已開完|確實開過|開完|選(?:出|了)?理事/.test(t);
 const changed=/(?:推選|互推|互選|選定|選出|選任|選了|選新|改選|換|新).{0,8}(?:理事長|負責人)|(?:理事長|負責人).{0,10}(?:異動|名冊|換人|才定|變更)/.test(t);
 const record=/大會紀[錄录]|大會記錄|會議紀[錄录]|兩份|兩個時點|分兩次|各自/.test(t);
 const filing=/報|送|函|備查|核備|登記|起算|哪天算|何時|多久|期限|逾期|日子|誰收|各由誰|一起算/.test(t);
 if(!(org&&assembly&&closed&&changed&&record&&filing)&&!carry)return null;
 const legalCue=/已.{0,10}(?:法院|依法人|依民法).{0,8}登記|已(?:向法院)?辦過法院法人登記|已經是社團法人|法院(?:已|也)?登記|已登記.{0,5}社團法人|登記為社團法人|民法登記的社團法人|是社團法人|不是只有縣府立案/.test(t);
 const notCorp=/(?:只有|僅|只是)(?:主管機關|縣府)立案|沒(?:有)?(?:辦|向法院辦)?(?:法院)?法人登記|未辦(?:法院)?法人登記|尚未辦法人登記/.test(t.replace(/(?:不是|並非)(?:只有|僅|只是)(?:主管機關|縣府)立案/g,''));
 const legal=legalCue&&!notCorp?true:notCorp?false:carry?previous.legal:null;
 const bank=/銀行|印鑑|帳戶|留印/.test(t);
 const docs=[
 ['第一份：會員大會紀錄，從實際閉會開始','向原立案主管機關備查。依會務輔導辦法第12條，會員（代表）大會紀錄於實際閉會後30日內報送；若月初才另開理事會，不把兩場的期限一起往後算。'],
 ['第二份：負責人名冊，從實際異動開始','依人民團體法第54條，負責人名冊或選任職員簡歷冊有異動，自實際異動日起30日內報原立案主管機關核備。先用章程及實際互選、就任紀錄確認生效日；若新理事長在另一天才依法選定並生效，從該異動日算，不從大會閉會或縣府回函算。兩份可否併送依主管機關受理方式，但不能因此延後任何一份的期限。']
 ];
 if(legal===true||legal===null)docs.push(['另有法院法人登記，核對應變更的法院項目',legal===true?'已經辦過法院法人登記，若登記中的代表人或其他應登記事項有變更，另向原登記法院辦變更登記，不用重新成立。依其最新書表核對主管機關核備公文、選任紀錄及印鑑等附件的要求；不要為等法院或銀行而延後主管機關的報送。':'若已辦法院法人登記，登記的代表人變更須另向原登記法院辦理，不等於主管機關已核備；僅行政立案者，不因此向法院做法人變更。']);
 if(bank)docs.push(['銀行印鑑另確認，不代替報備','請帳戶的往來銀行核對實際換印鑑、負責人、經手人授權所需文件。未確定的銀行文件不要一律說必須等或不必等縣府回函；先依期限報送主管機關，並保留交接紀錄。']);
 const ci={title:'民法第31條：登記事項變更',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=31'};
 return {direct:true,guarded:true,category:'一般協會｜大會紀錄及負責人異動',title:'大會閉會與負責人異動，是兩個起算日',summary:'兩份都向原立案主管機關辦理，但期限各自算：大會紀錄從實際閉會後30日內備查；負責人名冊從實際異動日起30日內核備。不能用後選出理事長的日期一併延後。',steps:docs,refs:[g(12),p(54),...(legal!==false?[ci]:[])],associationDisclosureRecordContext:{dualFiling:true,legal},questionState:{focus:'verified-association-dual-filing'}};
}
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>235||!/協會|社會團體|人民團體/.test(t)||/合作社|社員大會|公會|工會|農會|漁會|股東|管委會|公司|基金會|學校家長會/.test(t))return null;
 if(/會議紀錄|大會紀錄|決議紀錄/.test(t)&&/報縣府|送縣府|報主管機關|備查|核備/.test(t)&&/上網|公開|公告|張貼|貼群組/.test(t)&&/簽到(?:表|簿)|簽名|出席名單|簽到資料/.test(t)&&!/已外洩|已被外流|申訴|求償/.test(t)){
  const assembly=/會員(?:代表)?大會|全體會員大會/.test(t)&&!/不是會員(?:代表)?大會/.test(t);
  const board=/理事會|監事會|理監事聯席/.test(t);
  const which=assembly&&!board?'assembly':board&&!assembly?'board':null;
  const filing=['報給主管機關，不是對外公布',which==='assembly'?'這是會員（代表）大會：會議紀錄在閉會後30日內報主管機關備查。是否要附出席名單或簽到表，依該案受理規定；只依合法要求提供必要文件，不能把報送當作網上公開授權。':which==='board'?'這是理事會、監事會或理監事聯席會議：紀錄原則上由團體留存供會員（代表）查閱。只有依法須報核的議案另附文件辦理，不能一律套會員大會30日送件。':'依會務輔導辦法第12條，會員（代表）大會紀錄閉會後30日內報主管機關備查；理事會、監事會及聯席會議紀錄通常留存，依法須報核的事項另檢文件。是否附簽到表、依什麼管道送件，以該案規定為準。'];
  return {...common,category:'協會會務｜會議紀錄、備查及公開',title:'會議紀錄報縣府，不等於可公開未遮蔽的簽到表',summary:'不要把有姓名、簽名或聯絡資料的簽到原表和決議一起公開上網。依法報備、會員查閱和對外公開是三件事。',steps:[filing,['原始資料保留，公開版另做','原始簽到表應保留並管控查閱權限。依個資法第20條，協會利用個人資料通常限於原蒐集目的必要範圍；具備目的外利用合法要件才另論。若要公告決議，可另做公開版，去除姓名、簽名、聯絡方式和其他可辨識資訊，列必要決議摘要或出缺席人數。不在小屏貼原件。']],refs:[g(12),ref('個人資料保護法','I0050021',20)],...(!which?{choiceHeading:'是哪一類會議紀錄？',choices:[{label:'會員（代表）大會',question:'一般協會會員代表大會的會議紀錄要報縣府，原始簽到表是否可以公開上網？'},{label:'理事會／監事會／聯席',question:'一般協會的理事會或監事會會議紀錄需要報縣府嗎，簽到表是否可以公開上網？'}]}:{})};
 }
 const inaugural=/(?:第[一1]屆|新成立|成立大會)/.test(t)&&/理監事|理事(?:、|和|及|與|與監)?監事/.test(t)&&/任期/.test(t)&&/從哪|哪(?:一)?天|哪(?:一)?日|何時|起算|怎麼算|開始算/.test(t);
 if(inaugural&&!/國際性|理事長.{0,8}(?:就任|上任)|法院|補助|罷免|出缺|補選|任期.{0,8}(?:幾年|多久)|會計年度|帳戶/.test(t)){
  const filing=/立案.{0,15}(?:送|報|交|附|準備|文件|資料|紀錄)|(?:送|報|交|附|準備).{0,12}(?:文件|資料|紀錄).{0,6}立案/.test(t);
  const term=['第一屆理監事任期：實際召開第一次理事會那一天','依人民團體選舉罷免辦法第28條，從本屆第一次理事會召開日起算。若成立大會和第一次理事會依法同日舉行，日期才會一樣；兩天不同，就用第一次理事會的實際召開日期，不用成立大會選舉日、立案核准日或領證日。'];
  const file=['立案是另一個程序，從成立大會起算','人民團體法第10條：成立大會後30日內，檢具章程、會員名冊及選任職員簡歷冊，向主管機關報請核准立案。會議紀錄可先備妥第一屆第一次會員大會（成立大會）與第一屆第一次理事、監事會議紀錄；這些在內政部全國性社會團體流程列為附件。屏東地方性協會請以縣府受理書表為準，確認摘要、份數和其他附件。'];
  const track=['怎麼核對實際日期','先看第一次理事會紀錄，若以第一次理監事聯席會議辦理，確認該日確實有召開本屆第一次理事會並留有紀錄；不是只憑會議通知或另一場監事會日期。第一次會議的召開程序另依選罷辦法第12條。'];
  const moifile={title:'內政部：全國性社會團體成立、立案流程與附件',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'};
  return {...common,category:'一般協會｜第一屆理監事任期與成立立案',title:'第一屆理監事任期從第一次理事會召開日起算',
   summary:'不是用立案日，也不是一律用成立大會日。'+(filing?'立案送件的30日則是從成立大會後起算，兩個日期要分開。':'請核對第一次理事會實際召開日。'),
   steps:filing?[term,file,track]:[term,track],refs:[e(28),e(12),...(filing?[p(10),moifile]:[])]};
 }
 const date=/任期.{0,8}(?:從|起算|開始)|(?:就任|上任).{0,10}(?:何時|算|起算)|任期.{0,8}(?:哪天|哪日)/.test(t);
 if(!date||!/理事長/.test(t)||!/第一次理事會|第一次理監事會|首屆理事會|第1次理事會|會員(?:代表)?大會|閉會/.test(t)||/銀行|用印|帳戶|補選|出缺|國際性|直接選舉|罷免|停權|延期未改選|逾期未改選|兩屆.{0,6}重疊/.test(t))return null;
 return {...common,category:'一般協會｜當選、就任與任期',title:'大會選出理監事，本屆任期原則從第一次理事會開始',summary:'一般協會的會員（代表）大會選出理事、監事，不等於當天已由新理事長就任。依選罷辦法第28條，本屆理事、監事任期原則從本屆第一次理事會召開日開始，不是先前的大會日期。',steps:[['誰當理事長，核對實際互選與就任紀錄','一般協會依人民團體法第17條由理事依法互選理事長。另依第41條經核准有特殊制度的社會團體，按核准章程辦理。先核對第一次理事會實際召開、理事長互選及就任紀錄，不把選出理監事、互選理事長和證書送件日當成同一件事。兩場合法開在同一天，日期才可能相同。'],['第一次會議何時開，是另一個期限','選罷辦法第12條原則上在大會閉會第7日至第15日召開；要在大會當日召開，須在大會通知一併通知，當選不限於出席者時還要核對全體當選人同意的例外。另有國際性社會團體依法核准另訂起算日等例外，不能硬套。'],['交接看新任理事長就任日','依會務輔導辦法第18條，由新任理事長就任後會同監交人於15日內完成接收；這不是一律自會員大會或縣府報送日算。']],refs:[p(17),p(41),e(12),e(28),g(18),{title:'內政部：理監事任期起算日相關函釋',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256713'}]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,dualFiling};return;}
root.verifiedAssociationRecordsAndTerm=route;
root.verifiedAssociationDualFiling=dualFiling;
})(typeof window!=='undefined'?window:globalThis);
