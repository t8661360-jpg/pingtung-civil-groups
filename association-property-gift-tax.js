(function(root){
'use strict';
const statute=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const landTax=[statute('土地稅法第5條：無償移轉', 'G0340096',5),statute('土地稅法第28條：各級政府受贈等例外','G0340096',28),statute('土地稅法第28-1條：特定公益用地要件','G0340096','28-1')];
const deed=statute('契稅條例第7條：贈與契稅由受贈人申報','G0340105',7);
const gift=[statute('遺產及贈與稅法第7條：納稅義務人','G0340072',7),statute('遺產及贈與稅法第20條：不計入贈與總額的條件','G0340072',20),{title:'財政部：法人贈與不屬自然人贈與稅範圍',source:'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/gift-tax/filing/v1JNlK6'}];
const titleRefs=[{title:'內政部：人民團體得否以自己名義辦理不動產登記',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220203'},{title:'內政部：單純受贈不動產與有負擔的情形須區分',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256709'},statute('土地登記規則第42條：法人及代表證明','D0060003',42),statute('土地登記規則第104條：籌備名義及程序','D0060003',104)];
const mortgageRefs=[statute('民法第867條：抵押權不因土地轉讓消失','B0000001',867),statute('民法第301條：債務承擔與債權人承認','B0000001',301),{title:'財政部：附有負擔的贈與扣除要件',source:'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/gift-tax/exemption-calculation/NGaK822'}];
const cfg={direct:true,category:'協會財產｜房地贈與、稅務與登記',questionState:{focus:'cross-property-gift-tax'}};
function answer(q,prior){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>800||/^(?:換一題|另問|新題|換個問題)/.test(s))return null;
 const pick=s.match(/;櫃檯房地受贈確認:(tax|title|mortgage)$/)?.[1];
 const property=/房地|房屋|房子|土地|不動產|建物|土增稅|土地增值稅|契稅/.test(s);
 const giftText=s.replace(/(?:不是|並非|並沒有|沒有)(?:無償)?(?:贈與|受贈|捐贈)(?!稅)/g,'');
 const donation=/贈與|受贈|捐給|捐土地|捐房|捐地|捐一塊地|捐了地|無償捐|捐的房地|要捐|想把.{0,16}捐/.test(giftText);
 const entity=/協會|社團法人|人民團體|財團法人|縣府|政府機關|各級政府/.test(s);
 const follow=!!prior&&/^(?:補充|更正|不是|對了|那|等等|剛看|只有)/.test(s)&&/抵押|還押|塗銷|債務|欠款|法院|法人登記|立案|地政|贈與稅|契稅|土增/.test(s)&&!/合作社法|理監事會|新成立協會|改選|大會通知/.test(s);
 if(!pick&&!(property&&donation&&entity)&&!follow)return null;
 if(/買賣|買下|賣給/.test(s)&&!/不是買賣|不買賣/.test(s)&&!/贈與|受贈|捐給/.test(s))return null;
 if(!pick&&/信用合作社|商業同業公會|工業同業公會|醫師公會|寺廟/.test(s)&&!/協會|社團法人|財團法人/.test(s))return null;
 const only=/只有(?:屏東)?縣府立案|僅(?:屏東)?縣府立案|只有立案|沒(?:有|辦)(?:向)?法院(?:辦)?(?:法人)?登記|尚未辦(?:法院)?法人登記|未辦(?:法院)?法人登記|沒辦(?:法院)?法人登記/.test(s);
 const has=!only&&!/不是(?:已(?:經)?)?社團法人|並非社團法人/.test(s)&&/我們社團法人|社團法人|有法人登記|已.{0,7}法院.{0,7}登記|有法院(?:法人)?證書/.test(s);
 const recipient=/捐.{0,8}給.{0,14}(?:政府機關|各級政府|縣政府|屏東縣府)|受贈.{0,4}(?:是|為)政府/.test(s)?'government':/捐.{0,8}給.{0,10}財團法人|受贈.{0,4}(?:是|為)財團法人/.test(s)?'foundation':'association';
 const mortgage=/抵押|還押|銀行押|塗銷|設定他項權利|房貸未還/.test(s)&&!/已(?:清償並|辦完)?塗銷|確認沒有抵押/.test(s);
 const status=only?'only':has?'has':follow?prior.status:'unknown';
 const ctx={status,recipient:follow&&recipient==='association'?prior.recipient:recipient,mortgage:mortgage||!!(follow&&prior.mortgage&&!/已(?:清償並|辦完)?塗銷|沒有抵押/.test(s)),house:/房地|房屋|房子|建物|契稅/.test(s)||!!(follow&&prior.house),land:/房地|土地|土增/.test(s)||!!(follow&&prior.land),donor:/公司.{0,8}(?:要|想)?捐|贈與人(?:是|為)法人/.test(s)?'corporate':/個人|自然人|會員本人/.test(s)?'individual':follow?prior.donor:'unknown'};
 const closed=pick==='title'&&status==='only'||status==='only'&&ctx.recipient==='association';
 const title=closed?'只有縣府立案：先確認法人資格，不能直接用協會名義過戶':ctx.mortgage?'有抵押的房地受贈：先查謄本和負擔，不要急著簽':ctx.recipient==='government'?'政府受贈土地與一般協會受贈，稅務不同':ctx.recipient==='foundation'?'基金會受贈也不是一律免稅：先看法定資格及用途':'捐房地給社團法人，不會自動免稅';
 const summary=closed?'一般協會只有縣府立案、沒有法院法人登記，原則上不能以協會自己名義登記房地。先向地政核對，依法取得法人資格後再辦一般移轉；不要借用理事長個人名義。':ctx.mortgage?'抵押權不會因贈與消失。還沒簽約就先查地政謄本、原債務與塗銷條件，不要只聽對方說貸款由他負責。':ctx.recipient==='government'?'若確實是各級政府受贈私有土地，依法有土地增值稅免徵規定；私人捐給一般社團法人不能套用。其他稅與文件仍按實際受贈人與財產核對。':ctx.recipient==='foundation'?'財團法人也不會只因登記就免稅。土地增值稅、房屋契稅與自然人贈與稅要分開，依用途、章程及其他法定條件由稅務機關核對。':'先分清楚三筆稅。私人贈與土地，受贈人原則是土地增值稅的納稅義務人；房屋贈與契稅由受贈人申報；自然人贈與的贈與稅原則由贈與人申報。';
 const steps=[
 ['土地增值稅：私人贈與通常由受贈人負擔','土地稅法第5條，無償移轉以取得所有權的人為納稅義務人。第28條各級政府受贈私有土地的免稅，不等於私人的土地捐給一般社團法人免稅。第28-1條只限符合財團法人資格、社會福利或依法設立私校用途、章程須載明解散賸餘歸當地地方政府，且捐贈人未因所贈土地取得利益等要件，不自行認定。向土地所在地地方稅機關確認申報。'],
 ['房屋贈與契稅：由受贈人申報','有房屋或建物時，贈與契稅由受贈人申報，向所在地地方稅機關確認；在開徵土地增值稅區域的土地不另課契稅。土地與建物的稅不要混作一筆。'],
 ['贈與稅：先確認贈與人及受贈團體種類','自然人贈與，依法原則由贈與人申報，有法定例外；普通社團法人不能因有公益宗旨就套第20條第1項第3款。依法登記且符合行政院標準的特定財團法人、或各級政府等才另核法定排除。法人贈與不屬自然人贈與稅範圍，但不表示其他稅免除；帶資料向國稅局確認。捐贈所得稅扣除與不計入贈與總額不同。'],
 ['稅務證明齊後，再到不動產所在地地政事務所','先核對贈與人權利、受贈主體、章程及代表資格，備書面契約與相應的稅務證明；地政確認謄本、法人及代表證明和移轉文件。通常由當事人依法會同，不要用立案證書或扣繳統編代替法院法人登記。']
 ];
 if(closed)steps.unshift(['先處理法定登記資格','一般協會先查原立案資料並依法向法院辦理法人登記，再依地政程序移轉。若真有特別法、舊案或依法註記的籌備名義，拿謄本和原文件請地政個別核對，不能把例外當一般方式。']);
 if(ctx.mortgage||pick==='mortgage')steps.unshift(['抵押與原借款責任分開','向地政核對最新土地／建物謄本、權利人、抵押與其他限制登記，再和抵押權人確認未清餘額、清償、塗銷及相關書面條件。原債務人與協會的債務承擔是否對銀行生效需依法核對，不能把移轉所有權等同接手借款，也不能拿謄本抵押額直接扣贈與稅。']);
 if(ctx.mortgage||pick==='title'||status==='unknown')steps.push(['是否要先開會，要看能否確定是單純獲利','內政部函釋所稱單純受贈且純獲法律利益，不以大會通過為必要。帶抵押、附條件或改變團體利益時，不能直接套用，應依章程、實際權利負擔及適用法令，由有權組織決議並先向原主管機關或專業窗口核對。']);
 const choices=!pick&&/想先選|先給選項|可以先選|要問稅還是/.test(s)?{choiceHeading:'先看您要確認哪一部分？',choices:[['tax','把房地捐給社團法人，就可以免贈與稅嗎？'],['title','是否能登記在協會名下'],['mortgage','帶抵押的房地要先查什麼']].map(([k,label])=>({label,question:raw+'；櫃檯房地受贈確認:'+k}))}:{};
 if(pick==='title'&&!closed){
  steps.unshift(['先看協會是否已在法院辦妥法人登記',status==='has'?'已是社團法人，可依規用法人名義申請；先準備法人及代表資格證明，向房地所在地地政核對謄本、移轉文件與稅務證明。':'若只有地方立案，一般要先辦法院法人登記，不能直接用協會法人名義過戶；不確定時先查法院登記與謄本。']);
 }
 const displayTitle=pick==='title'&&!closed?'房地能否登記到協會名下：先看法院法人資格':pick==='tax'&&ctx.recipient==='association'&&!closed?'捐房地給社團法人，不會自動免稅':pick==='mortgage'&&!ctx.mortgage?'簽約前先查是否有抵押或其他限制':!pick&&ctx.donor==='corporate'&&status==='unknown'?'公司捐房屋給協會：房屋契稅與贈與稅分開看':title;
 const displayedSummary=pick==='title'&&!closed?(status==='has'?'已經是社團法人，可按地政規定用法人名義申請，不用借理事長個人名義。請先核對代表、權利狀態和稅證。':'先確定是否已辦法院法人登記；僅有縣府立案或扣繳統編，不能當法人登記證明。'):pick==='mortgage'&&!ctx.mortgage?'先查地政謄本確認抵押、限制登記及權利人；真的有抵押再查清償、塗銷及可能負擔，不要先簽約。':summary;
 return {...cfg,title:displayTitle,summary:displayedSummary,steps,refs:[...landTax,deed,...gift,...titleRefs,...(ctx.mortgage||pick==='mortgage'?mortgageRefs:[])],propertyGiftContext:ctx,...choices};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedAssociationPropertyGiftTax=answer;
})(typeof window!=='undefined'?window:globalThis);
