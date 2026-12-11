(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const org=law('人民團體法','D0050091',12),biz=law('商業團體法','D0050100',12),industry=law('工業團體法','D0050103',13),doctor=law('醫師法','L0020001',9);
const social=['一般協會：先查現行章程，不只看戶籍','有些協會依章程看戶籍、實際居住、服務範圍或會員類別，並不是每個協會都要求設籍屏東。人民團體法第12條要求章程載明組織區域及入會規則；不要把「非屏東人」自動等同不符條件。社區發展協會另核對該會的社區範圍與會員類別。'];
const business=['商業同業公會：會員通常是同業公司或行號','依商業團體法第12條，先按公司或行號的業別、登記或營業地與適用組織區域核對；公司或行號另派會員代表。負責人的私人戶籍不等於公司的所在地，也不把一般協會個人入會方式套進去。'];
const factory=['工業同業公會：以法定資格的會員工廠為主','依工業團體法第13條，先看工廠登記、業別與公會組織區域；以工廠入會，另派會員代表，不以代表人的戶籍作為工廠所在區域。個案有無跨區例外另核法規。'];
const licensed=['專業職業公會：查該職業的專法及所在地','例如醫師執業依《醫師法》第9條加入所在地醫師公會，先看執業所在地和法定資格，不用一般協會戶籍判斷。其他職業不一律照醫師法；請確認職業、公會全名及執業地。'];
const branchOpinion={title:'法務部：同一行政區域的分公司及連鎖店入會',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype3&id=FE075592&kw=&type=E'};
const branchSpecial={title:'內政部函令：不動產經紀業分公司的登記與入會',source:'https://www-ws.gov.taipei/001/Upload/305/relfile/11499/337678/3122613522171.pdf#page=137'};
const noGuild={title:'內政部：縣內未設該業商業同業公會時加入當地商業會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219736'};
const lookupCompany={title:'經濟部：商工登記公示資料查詢',source:'https://findbiz.nat.gov.tw/'};
const lookupGuild={title:'屏東縣政府：人民團體名冊',source:'https://data.gov.tw/dataset/142753'};
const localChamberOpinion={title:'內政部：縣內無對口公會，公司應加入商業會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
function resolvedPingtungBranch(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>320||!/屏東/.test(t)||!/分公司/.test(t)||!/入會|加入|加哪|進縣商會|逾期|應向哪(?:個|一個)(?:組織|團體)辦/.test(t))return null;
 if(/工業|工會|合作社|社團法人|基金會|連鎖加盟|特許|外國公司|不動產|保險|金融|多業別|兼營|會費|選舉|退會|另有一個|另有一間|整個公會本身|公會本身還|會員代表/.test(t))return null;
 if(!/(?:總公司|總部).{0,14}(?:外縣|外地|別縣)|外縣(?:市)?(?:的)?總公司/.test(t))return null;
 const facts=t.replace(/不是(?:沒|沒有|未)辦分公司(?:登記)?/g,'已辦分公司登記')
   .replace(/不是(?:縣內|屏東縣內|屏東|當地)?(?:找得到|有)(?:對口|相符|對應)(?:的)?(?=(?:商業同業)?公會)/g,'確無相符的');
 if(/不確定|不知道|尚未核對|還沒查|不清楚|(?:不是|並非)(?:確)?(?:沒有|無)(?:對口|相符|對應)|未(?:辦|作|設立|獨立)?登記|沒(?:有)?(?:正式)?(?:辦)?(?:分公司)?登記|未開業|沒開張|還沒營業|如果|假如|可能/.test(facts))return null;
 const knownRegistration=/已(?:經)?(?:有|正式|合法|依法)?(?:辦(?:妥|好)?)?(?:分公司)?登記|有正式辦分公司登記|正式(?:辦)?分公司登記|分公司正式登記|依法登記/.test(facts);
 const knownOpen=/已(?:經)?(?:正式|實際)?(?:開始|在屏東)?(?:開業|營業|開張)|而且(?:實際)?(?:已|已經)?(?:開始)?(?:開張|開業|營業)|也(?:正式)?開張/.test(facts);
 const noCounter=/(?:確認|確定|確實|確)?(?:無|沒有|沒)(?:任何|對口|相符|對應|該業|這行|當地|縣內){0,3}(?:的)?(?:商業同業公會|同業公會|商業公會|公會)/.test(facts);
 if(!knownRegistration||!knownOpen||!noCounter)return null;
 return {direct:true,guarded:true,resolvedPingtungBranch:true,category:'商業團體｜屏東分公司入會',title:'已登記及開業、縣內確無對口公會：向屏東縣商業會辦理',
  summary:'按你說的情況，依法登記且已開業的屏東分公司，縣內確無相符的商業同業公會，應向屏東縣商業會辦理入會，期限原則自實際開業後一個月。總公司只在外縣市入會，不會當然涵蓋屏東。',
  steps:[['先核實際開業日與會籍範圍','以所在地、公會組織區域和實際業別核對，不用總公司外縣入會日或登記核准日一概替代開業日。若兩邊其實落在同一組織區域，需查原會籍涵蓋，不在同一公會重複入會。'],['向縣商業會備資料','可用分公司登記、營業業別、開業及原會籍資料核對。這是問公司入會，不是會議代理。若日後確認反而有相符地區與業別的同業公會，改依該公會的入會程序。']],
  refs:[biz,law('商業團體法','D0050100',55),law('商業團體法','D0050100',62),localChamberOpinion,branchOpinion],questionState:{focus:'pingtung-branch-no-corresponding-guild'}};
}
function businessBranch(raw){
 const q=String(raw??'').trim(),t=q.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>275||/職業工會|產業工會|企業工會|工業同業公會|工業會|合作社|社團法人|基金會|社區發展協會|戶籍|外國公司|境外|保險|金融|分會|支會|選舉|理事長|欠費|罷免/.test(t))return null;
 if(!/分公司|分店|直營店|門市|分支機構|分設營業處所|加盟店|屏東店/.test(t))return null;
 if(!/商業同業公會|商業公會|公會|商業會|商會|入會|還要.{0,3}各.{0,4}加入|加入一次/.test(t)&&!(/總公司|公司總部/.test(t)&&/還需要辦|還要辦|還要再辦/.test(t)))return null;
 if(!/要|需|應|可以|怎麼查|如何查|是否|哪個|哪一|算不算|同一家|另外|重複/.test(t))return null;
 const same=/同一(?:個)?(?:縣市|縣|市|行政區域|區域)|(?:總公司|總部).{0,5}(?:也|同樣)在屏東|總公司(?:和|跟|與)分公司都在屏東/.test(t);
 const own=/(?:同一|同個)家公司|同一公司|直營|總公司項下|總公司(?:的)?分公司|總公司(?:和|跟|與)分公司/.test(t)&&!/(?:自己|獨立).{0,6}登記的行號|不同(?:家)?公司/.test(t);
 const ambiguity=/不確定|還不知道|不清楚|不知道/.test(t);
 const summary=same&&own?'同一家公司在同一縣市做同一業別，若已加入當地同業公會，不因多開一間直營門市就重複入會。':'要看屏東店的登記和實際營業。若它是依法登記、在屏東實際經營該業的分公司，原則上應自開業後一個月內加入所在地的商業同業公會；總公司若只在外縣市入會，不當然涵蓋屏東。';
 const steps=[
  ['先確認屏東店的登記和經營主體','用公司全名或統編查商工登記，分清楚是有分公司登記、總公司的直營營業點，還是另一家有自己登記的加盟業者。只有門市招牌或稅籍資料，不能直接認定是依法登記的分公司；也不能因此一概說免入會。'],
  ['再確認業別與公會轄區','核對實際經營業別及公會章程的組織區域。同一公司在同一區域、同業已入會，依據法務部意見，不因地址不同另入同一公會；跨區則須重新核對，不是因分公司沒有獨立法人資格就免辦。屏東沒有該業商業同業公會時，依商業團體法第55條及內政部函釋，符合條件者加入屏東縣商業會。'],
  ['準備資料，再找對窗口','可先拿分公司或商業登記資料、實際業別及原會籍證明，向屏東縣政府社會處或當地公會核對。特許行業另外看專法；例如不動產經紀業，內政部函令區分單獨領登記且實際營業的分公司，與未單獨領登記的營業處所。']
 ];
 return {direct:true,guarded:true,category:'商業公會｜分公司及門市入會',title:same&&own?'同一公司同縣市同業：不重複加入同一公會':ambiguity?'先查分公司登記與所在地公會':'先分屏東店的登記、業別與所在地',summary,steps,refs:[biz,law('商業團體法','D0050100',55),branchOpinion,branchSpecial,noGuild,lookupCompany,lookupGuild],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q){
 const store=resolvedPingtungBranch(q)||businessBranch(q);if(store)return store;
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>225||!/協會|社會團體/.test(t)||!/公會/.test(t)||!/外縣市|不是屏東人|非屏東人|屏東人|非本地|在外縣|不住|沒住|居住|住在|戶籍|設籍/.test(t)||!/入會|加入|當會員|會員資格/.test(t)||/合作社|工會|聯合會|罷免|除名|欠費|退會|退費|雙廠|監票|收款/.test(t))return null;
 const kinds=[/商業同業公會|商業公會|商會/.test(t),/工業同業公會|工業公會|工業會/.test(t),/醫師公會|專業公會|職業公會|自由職業公會|專業職業公會/.test(t)];
 const kind=kinds.filter(Boolean).length===1?kinds.findIndex(Boolean):-1;
 const choices=[{label:'商業同業公會',question:'我不是屏東人，加入協會或商業同業公會的資格一樣嗎？'},{label:'工業同業公會',question:'我戶籍不在屏東，加入協會和工業同業公會的資格一樣嗎？'},{label:'自由職業／專業公會',question:'我戶籍不在屏東，加入協會和專業職業公會的資格一樣嗎？'}];
 const s=kind===0?'商業同業公會看公司或行號的業別及所在區域，不直接按負責人戶籍判定。':kind===1?'工業同業公會看工廠登記、業別及區域，不直接按工廠代表的戶籍判定。':kind===2?'專業公會要看該職業的專法與執業地，不能把醫師等單一專法套到所有職業。':'公會要先辨類別：商業、工業或專業職業公會，不能直接套協會規定。';
 return {direct:true,category:'人民團體｜協會與公會入會資格',title:'戶籍在外縣市：先分協會與公會的入會資格',summary:'一般協會先核對章程與實際情況，不是只看是否為屏東人。 '+s,steps:kind<0?[social]:[social,[business,factory,licensed][kind]],refs:kind<0?[org]:[org,[biz,industry,doctor][kind]],questionState:{focus:'compound'},...(kind<0?{choiceHeading:'您想問哪一類公會？',choices}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationGuildJoinLocation=route;
root.verifiedResolvedPingtungBranch=resolvedPingtungBranch;
})(typeof window!=='undefined'?window:globalThis);
