(function(root){
'use strict';
const law=n=>({title:'房屋稅條例第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0340102&flno='+n});
const ping={title:'屏東縣政府財稅局：官方網站',source:'https://www.pttb.gov.tw/'};
const hand={title:'財政部：房屋稅減免與應備文件',source:'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-saving-manual/local/house-tax/zx7AP85'};
const ownRef={title:'財政部：自住使用認定標準第2條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340135'};
const apply={title:'屏東縣財稅局：戶政併收自住房屋稅申報',source:'https://www.etax.nat.gov.tw/etwmain/announcement/news/Q1Lp3xl'};
const localDisaster={title:'屏東縣財稅局：災後地方稅減免',source:'https://www.etax.nat.gov.tw/etwmain/announcement/news/xmeN05n'};
const disasterForm={title:'我的E政府：災害損失房屋稅減免',source:'https://www.gov.tw/News_Content_2_513678'};
const contact={title:'屏東縣財稅局：地方稅服務電話',source:'https://www.etax.nat.gov.tw/etwmain/announcement/news/kD9Y1wx'};
function houseTax(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>190||!/房屋稅/.test(t)||!/減免|免[稅徵]|能免|都能免|減徵|優惠|自住|災損|受災|淹水|泡水|公益|辦公|房屋稅.{0,7}(?:申請|怎麼辦)/.test(t))return null;
 if(/查繳|補發繳款書|重印稅單|欠房屋稅|繳稅截止|分期繳納|建物滅失登記|拆除.{0,8}(?:註銷|稅籍)|契稅.{0,6}申報|土地增值稅.{0,6}申報|農會自用倉庫|申報所得稅|折抵所得/.test(t))return null;
 const disaster=/災損|受災|淹水|水淹|泡水|火災|火燒|地震|颱風|重大災害|災害損失/.test(t);
 const assoc=/協會|公益社團|已立案.{0,4}(?:社團|團體)|社會團體/.test(t)&&/會址|自有|辦公|會館|所有|名下|租借|免稅|免徵|減免|能免/.test(t);
 const same=/同一間|同一棟|同一處|一部分|一半|兼作|兼做|同時作|同時當|設在.{0,6}住家|住家.{0,8}(?:掛|設|登記).{0,6}會址|自宅.{0,8}(?:掛|設|登記).{0,6}會址/.test(t);
 const owner=/私人住宅|個人住宅|自家住|自住優惠|自住|遷戶籍|遷入戶籍|設籍|戶籍遷入|買了?房|買房|自家房子/.test(t)&&!(disaster&&!/自住稅率|自住優惠|遷戶籍|戶籍|私(?:人|宅)/.test(t));
 const nonLocal=/臺北|台北|新北|桃園|臺中|台中|臺南|台南|高雄|臺東|台東|花蓮|嘉義|基隆|宜蘭|雲林|彰化|新竹|苗栗|南投|金門|澎湖|連江|外縣市/;
 const propertyPlace=t.match(new RegExp('(?:(?:房屋|房子|住宅|會址|房產)(?:是)?(?:在|位於|坐落在?)|坐落於?)('+nonLocal.source+'|屏東)'))?.[1];
 const location=propertyPlace||t.match(nonLocal)?.[0]||(/屏東/.test(t)?'屏東':'');
 const local=!location||location==='屏東';
 const placePrefix=location?'房屋在'+location+'，':'';
 const contactText='房屋稅由房屋所在地的地方稅稽徵機關辦理，不是社會處或國稅局。'+(local?'房屋在屏東可洽屏東縣政府財稅局總機 08-733-8086，或用免付費專線 0800-000-321 轉2。':'請洽房屋所在地的縣市稅捐稽徵機關。')+'不用在小屏填地址、稅單號碼或證件。';
 const where=['去哪裡申請',contactText];
 const personal=['私人住宅：自住優惠稅率不是協會免稅','個人持有的住家，原則要沒有出租或營業，供本人、配偶或直系親屬實際居住且在該屋設籍；本人、配偶及未成年子女全國合計在3戶以內。符合條件而申報使用情形變更，應於當期開徵40日以前辦理；逾期降低稅額的申報，自次期開始適用。'+(local?'屋主本人到屏東縣的戶政事務所辦理遷入，可以請戶政併收自住優惠申報，由財稅局審核；只由配偶或親屬遷入，不適用這項併收服務，屋主仍可向房屋所在地稅捐機關申報。':'是否有戶政併收服務，依房屋所在地的規定。')];
 const organization=['協會自有辦公房屋：另查公益社團免徵條件','房屋稅條例第15條第1項第5款，政府核准的非營利公益社團，自有並作辦公使用的房屋，才可能依該款申請免徵；不能只因協會有立案或登記為會址就免徵。借用或租用的私人房屋不符合該款「自有」條件。受益對象限同業、同鄉、同學或宗親者原則不免，條文另有依法組成工會、報請地方政府核准之例外。可備申請書、公益社團核准文件及產權證明等，由房屋所在地稅捐機關核認。'];
 const sameStep=['若其實是同一間房屋兼作住家與會址','不要把分開兩處的規則直接套到同一間。向地方稅稽徵機關說明產權、房屋各部分實際用途、有沒有獨立空間及是否對外營業；不能只憑會址登記判定整棟免稅或失去自住優惠。'];
 const separate=['兩處分開看，不是同一房屋混用','協會自有辦公房要核對公益團體資格；理事長私人住宅是不同產權，不能用協會的免徵身分。私人住宅若符合自住條件，可申報較低稅率，不代表免徵。'];
 const disasterStep=['災害受損：先保留照片，儘快辦理','安全許可時先拍照、再清理，保留受損日期、範圍和證明。'+(local?'屏東縣財稅局提醒應於災害發生日起30日內儘速申請；不同災種或案件的細部要件請向財稅局核對，不用等房屋稅開徵。':'各地實際申報方法及期限請向所在地稅捐機關確認，不用等房屋稅開徵。')+'房屋稅條例第15條規定，重大災害毀損占整棟面積5成以上且須修復才能使用，得免徵；3成以上未達5成得減半，須由稅捐機關查核。淹水如另有住宅救助名冊或地方專案，與上述整棟受損比例不同。'];
 const other=/低收入|低收戶|中低收入|身心障礙|公益出租人|原住民|合法工廠|寺廟|教堂|宗祠/.test(t);
 const chosen=disaster||owner||assoc;
 const title=disaster?'災損房屋稅：向房屋所在地地方稅機關申請':assoc&&owner?'公益社團自有辦公房與私人住宅，按不同條件申請':owner?'房屋稅自住優惠：先看使用及設籍，再向地方稅機關申報':assoc?'協會會址的房屋稅：非營利公益社團自有辦公房才適用該款':'房屋稅減免要向稅捐稽徵機關申請，不是社會處';
 const summary=(disaster?'房屋受災請先留照片；'+(local?'房屋在屏東，請在災害發生日起30日內儘速向財稅局申請。':'請向房屋所在地稅捐機關確認申請期限。'):assoc&&owner?(same?'同一處房屋有住家和會務兩種用途，須按產權及實際使用判斷，不能整棟一概免稅。':'兩處要分開。協會自有辦公房查公益社團免徵資格，理事長的私人住宅查自住優惠，不是兩處都免。'):owner?'向房屋所在地的地方稅稽徵機關申報自住優惠，不是去社會處。':assoc?'不是每個協會會址都免房屋稅。先核對團體是否為政府核准的公益社團、房屋是否由協會所有並用於辦公。':'向房屋所在地的地方稅稽徵機關申請；自住優惠、災損和公益團體辦公用房的條件不同。')+(!chosen&&local?'房屋在屏東可洽屏東縣政府財稅局 08-733-8086。':'');
 const choices=!chosen&&!other?[
  {label:'私人住宅改用自住優惠',question:placePrefix+'個人住家要申請房屋稅自住優惠，怎麼辦？'},
  {label:'房屋淹水或其他災損',question:placePrefix+'房屋淹水受災，怎麼申請房屋稅減免？'},
  {label:'公益社團自有辦公房屋',question:placePrefix+'公益社團自有供辦公的房屋，可以申請免徵房屋稅嗎？'}
 ]:[];
 return {direct:true,category:'業務分流',questionState:{focus:'compound'},title,summary,
  steps:[where,...(assoc&&owner?[same?sameStep:separate]:[]),...(disaster?[disasterStep]:[]),...(assoc?[organization]:[]),...(owner?[personal]:[]),...(!chosen&&other?[['其他房屋稅減免條件','不同原因的文件及審核條件不一樣，不因福利身分或稱為公益就一律免稅，請向所在地財稅機關核對資格。']]:[])],
  refs:[...(local?[ping,contact]:[]),...(owner?[law(7),ownRef,...(local?[apply]:[])]:[]),...(assoc||disaster?[law(15)]:[]),...(disaster?[...(local?[localDisaster]:[]),disasterForm]:[]),hand],
  ...(choices.length?{choiceHeading:'您要辦哪一種房屋稅優惠？',choices}:{})};
}
const propertyTaxChoice=/^櫃檯確認協會用房:(office|lease|borrow)$/;
const uses={office:'協會自有，只供辦公',lease:'協會自有，出租或混合使用',borrow:'私人所有，借給協會'};
const land={title:'土地稅減免規則：地價稅另行核認',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340098'};
const scope={title:'財政部：公益社團辦公房屋免稅的適用範圍',source:'https://law-out.mof.gov.tw/LawContent.aspx?id=GL002517'};
function associationPropertyTax(question,previous){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>285)return null;
 const selection=raw.match(propertyTaxChoice)?.[1];
 const source=selection?previous?.q:raw;
 if(!source)return null;
 const t=source.replace(/(?:不是|並非|沒(?:有)?|不會|不用)(?:拿來|用來)?(?:當|作|是|做|供)?(?:教會|寺廟|宗祠|合作社|工會)/g,'');
 if(/合作社|工會|私人基金會|公司名下|受災|火災|淹水|地震|房屋滅失|補發稅單|已欠房屋稅|租金補貼|自住優惠|自住稅率|無償供政府|國有財產|房地合一|土地增值稅|先過戶|已出售|買賣契稅/.test(t))return null;
 const assoc=/協會|社會團體|公益社團|社團法人/.test(t);
 const own=/自有|自己(?:擁有|的房子)|名下|我(?:們|會)(?:的)?房子|已登記.{0,7}(?:協會|所有)/.test(t);
 const rentOut=!/協會(?:名下|自有|自己|擁有)?的(?:房子|房屋|會館|辦公室)/.test(t)&&/(?:房東|屋主|我|家裡|自家|私人).{0,8}(?:租|出租|租用)(?:房子|房屋|店面|辦公室)?給.{0,4}協會|(?:租|出租)(?:房子|房屋|店面|辦公室)給.{0,4}協會|^(?:把|將)?(?:房子|房屋|店面)(?:租|出租)給.{0,4}協會/.test(t); /* 巡檢 2026-12-26：「我想租房子給協會」的屋主是私人，不是協會名下的房子 */
 const privateUse=rentOut||/私人(?:所有|名下|的房子)|(?:屋主|所有權人|理事長|會員).{0,9}(?:自己的房子|私有|私人|出借|借給)|不是協會(?:自己)?擁有|並非協會自有|只是(?:借|租)用|借給協會|借來(?:做|當|辦公)|借做據點/.test(t);
 const mix=/出租|租給|租商家|有分租|樓[上下].{0,14}(?:社福|辦公|住家|營業)|一部分.{0,12}(?:住家|辦公|營業)|混用|混合使用|部分.{0,10}(?:出租|營業)|有商家|拿去營業/.test(t);
 const office=/只供辦公|自己辦公|(?:作|當|做|供|用來)辦公|辦公室|會務辦公|事務所|免費做社福|辦公使用/.test(t);
 const tax=/房屋稅|房子(?:要|需).{0,4}(?:繳稅|繳多少)|房屋是否免稅/.test(t);
 const nar=previous?.q&&/^(?:更正|補充|那|只|其實|不是協會)(?:.{0,12})/.test(t)&&!/(?:另問|換題|新題)/.test(t)&&/(?:不|沒有)是協會(?:自有|擁有)|私人.{0,9}(?:出借|借給)|有.{0,6}住家|轉作營業/.test(t);
 if(!tax&&!nar||!assoc&&!nar||!(own||privateUse||mix||office||/會址|據點|社團法人/.test(t)))return null;
 const activeChurch=/寺廟|教會|宗祠/.test(t);
 if(activeChurch)return null;
 const mode=selection||(privateUse?'borrow':mix?'lease':own&&office?'office':'');
 const askedLand=/會跟著免|地價稅|田賦|土地稅/.test(t);
 const refs=[law(4),law(15),hand,ping,scope];
 const steps=[['誰是房屋稅納稅義務人','原則是房屋所有權人，並非只是借用、承租或把會址登記在那裡的協會。個案仍依房屋稅籍與法定例外核對。'],['公益社團自有房屋的免徵條件','依房屋稅條例第15條第1項第5款，不以營利為目的、經政府核准的公益社團，自有供辦公使用之房屋，才可能依這一款申請免徵。辦公相關的附屬空間可按財政部核釋核對，不是只要登記為會址或拿到協會立案證書就自動免稅；同業、同鄉、同學、宗親等受益限制及特別例外另依條文。']];
 if(mode==='borrow'||!mode)steps.push(['私人房屋借用，所有權沒變','即使屋主不收租，借來作據點、辦公或做公益，不因此變成協會自有房屋，不能用公益社團自有辦公這一款免徵。若部分仍為住家、部分辦公，依實際使用向地方稅機關核對，不直接認定全棟相同。']);
 if(mode==='lease'||!mode)steps.push(['出租、辦公或免費做社福的地方要分開看','出租給商家營業使用的房屋或部分，不適用自有辦公免徵這一款；自用部分是否屬合格辦公或可認定的場所，請附產權及用途證明由地方稅稽徵機關認定。不因公益服務免費就自動將整棟免稅；不同處房屋各查。']);
 if(askedLand){steps.push(['地價稅的減免要另外確認','房屋稅核免不會讓地價稅自動免。地價稅以各筆土地的權利人、實際使用與《土地稅減免規則》第8、22條等條件另行核對，由所在地稅機關認定。']);refs.push(land);}
 steps.push(['用核准文件、產權與實際用途向地方稅機關確認','向房屋所在地的地方稅稽徵機關申請或確認。房屋在屏東縣，就找屏東縣政府財稅局。可準備公益社團核准文件、產權資料及各樓層／空間用途、出租範圍等必要資料。不要在小屏貼地址、完整稅單或個人證件。']);
 const give=rentOut?'租給':'借給';
 const lead=mode==='borrow'?'私人房子'+give+'協會，不能用「公益社團自有辦公房屋」免稅；房屋稅原則仍由房屋所有權人負擔。':mode==='lease'?'協會的房子不是一律免稅。出租營業部分不適用公益社團自有辦公免徵；自用部分要按實際用途和資格另核。':mode==='office'?'經核准的非營利公益社團，自有並作辦公使用的房屋，符合條件才可申請免徵，不是協會登記後就自動免。':'通常要課，符合特定免徵條件才可以申請。單看「協會名下」還不夠，要看是不是政府核准公益社團、房子如何使用。';
 return {direct:true,category:'協會財務｜房屋稅與用途',title:mode==='borrow'?'私人房子'+give+'協會：不能用公益社團自有辦公免徵，房屋稅原則由屋主負擔':mode==='lease'?'協會的房子出租營業的部分不能免徵房屋稅，自用辦公部分另依條件核對':mode==='office'?'協會自有辦公房屋：政府核准的非營利公益社團，符合條件才可申請免徵，不是自動免':'協會名下的房子要不要繳房屋稅：原則要課，政府核准的公益社團自有辦公房屋才可申請免徵',summary:lead+(askedLand?'地價稅是另一項，不會跟著免。':''),steps,refs,associationPropertyTaxContext:{q:source},questionState:{focus:'cross-association-property-tax'},
  ...(!mode?{choiceHeading:'這間房屋目前是哪種情況？',choices:Object.entries(uses).filter(([k])=>k!=='borrow'||!own).map(([k,label])=>({label,question:'櫃檯確認協會用房:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={houseTax,associationPropertyTax};return;}
root.verifiedHouseTaxReferral=houseTax;
root.verifiedAssociationPropertyTax=associationPropertyTax;
})(typeof window!=='undefined'?window:globalThis);
