(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const profiles={
 nurse:{name:'護理師／護士',guild:'執業所在地護理人員公會',nameLaw:'護理人員法',code:'L0020166',entry:8,join:10,local:{title:'屏東榮總：護理人員執登與入會資訊',source:'https://org.ptvgh.gov.tw/Personnel/News_Content.aspx?n=82F8F7F12F742A90&s=6EF47456F9912E0D&sms=4B62C7D54BB7E036'}},
 physician:{name:'醫師',guild:'執業所在地醫師公會',nameLaw:'醫師法',code:'L0020001',entry:8,join:9,local:{title:'屏東縣醫師公會：入會與執業登記書表',source:'https://web.ptmed.org.tw/zh/article/16f1106c-35d6-1172-d2ec-3a122bc5e0dc/PageContainer'}},
 social:{name:'社會工作師',guild:'執業所在地社會工作師公會',nameLaw:'社會工作師法',code:'D0050125',entry:9,join:31,local:{title:'衛福部《社會工作師執業指引手冊》：先入會再向所在地社會局（處）申請',source:'https://sa.hl.gov.tw/Upload/202509111056103672221.pdf'}}
};
const pt=n=>law('物理治療師法','L0020044',n);
const ptSupport={title:'高雄市衛生局：醫事人員報備支援',source:'https://health.kcg.gov.tw/News_Content.aspx?Create=1&n=8CF1F49068CAC256&s=BC21970BF2CA38DA&sms=3FE743A108050725'};
const ptGov={title:'衛福部：醫事系統入口網',source:'https://ma.mohw.gov.tw/maportal/'};
function physicalTherapyPractice(q){
 const raw=String(q||'').trim();
 const t=raw.normalize('NFKC').replace(/\s/g,'');
 if(t.length>360||!/物理治療師|物理治療生|物治師/.test(t)||/(?:不是|並非)(?:物理治療師|物理治療生|物治師)(?:[，。！、]|$)|職能治療師|社工師|社會工作師|護理師|醫師|醫生|針灸|收費定價|懲戒|開業執照|開設.{0,10}治療所|改選|罷免|公會理事|年費/.test(t))return null;
 if(!/執業|執登|支援|公會|執照|變更.{0,6}登記/.test(t))return null;
 const selection=t.match(/補充[:：]已確定是(短期支援|更換主要執業處所|首次執業登記)[。.]?$/)?.[1];
 const uncertain=/還沒決定|不確定|分不清|還未決定/.test(t);
 const notMove=/不是要搬|不是.{0,8}(?:改|搬|換)(?:主要|工作|登記)|(?:不打算|不準備|不會|沒有要|沒有打算).{0,4}(?:變更|更換|搬|改)|原本.{0,6}(?:仍|還是)主要/.test(t);
 const move=!notMove&&/(?:改到|搬到|換到|轉到).{0,10}(?:全職|長期執業|主要)|(?:變更|更換|轉換).{0,5}(?:主要)?(?:執業處所|執登|執業地|主要登記)|(?:搬|改|轉|換).{0,12}主要(?:執業|工作)|長期改到|正式轉移/.test(t);
 const support=/支援|週末.{0,16}幫忙|周末.{0,16}幫忙|每週.{0,10}幫忙|第二(?:個|處).{0,6}執業/.test(t);
 const first=/首次|第一次|剛.{0,5}拿到證|還沒.{0,5}(?:執登|登記|執照)|沒(?:有)?執業執照/.test(t);
 const base={direct:true,category:'醫事人員｜物理治療師執業',questionState:{focus:'compound'},refs:[pt(7),pt(9),pt(10),pt(11),ptSupport,ptGov]};
 const core=['執業登記與公會是兩件事','有物理治療師證書仍需在執業所在地辦執業登記、領執業執照，並加入對應的所在地公會。執業原則限一處及法定合格機構，不用戶籍決定受理地。'];
 if(selection==='短期支援'||!selection&&!uncertain&&support&&!move&&!first)return {...base,title:'主要執業地不變：先確認是不是合法支援',summary:'在原處繼續執業、週末到其他機構幫忙，不等於另設第二個常態執業處所，也不因合法支援就改主要執業登記或公會。先由兩邊機構確認支援程序。',steps:[
   ['不是口頭同意就可以開始','依第9條，機構間之支援或經事先報准者是執業一處的例外。請原執業機構與受援機構就合格場所、工作內容、頻率及期間，向原執登地和受援地衛生局確認適用的是機構間支援，還是須先申請核准；需要核准者未核准先不執業，不先承諾固定排班。'],
   ['跨縣市：確認由哪一方送件','一般由合作機構先整理支援安排、確認受理衛生主管機關及衛福部醫事系統的送件權限；單靠自己加公會或補一張收據不完成支援。找衛生局醫政窗口，不是受理人民團體會務的社會處。'],core
 ]};
 if(selection==='更換主要執業處所'||!selection&&!uncertain&&move)return {...base,title:'改到新縣市全職：辦正式執業變更，不用支援代替',summary:'短期支援不能代替變更主要執業處所。先由原機構及新機構確認變更、舊執照處理與新地公會會籍證明，向新執業所在地衛生主管機關辦登記。',steps:[
   ['依第10條，變更執業處所準用執業規定','例如從屏東改到高雄全職，由高雄的衛生主管機關受理新地執業登記；另向屏東原發照機關及原公會確認原登記與會籍銜接。核對新執照何時生效，未辦妥前不自行在新址以支援名義執行物理治療業務。'],core
 ]};
 if(selection==='首次執業登記'||!selection&&!uncertain&&first)return {...base,title:'第一次執業：先核機構、公會，再申請執照',summary:'準備執業所在地對應的公會證明與合格機構資料，向所在地衛生主管機關辦執業登記；有證書或已入公會不等於有執業執照。',steps:[core]};
 if(!uncertain||!move&&!support&&!first)return null;
 const already=/原同一(?:醫療)?機構|已.{0,7}(?:執業登記|執登)|原.{0,10}登記執業|原(?:登記|執登|執業)(?:處所|地)|目前.{0,12}主要執業/.test(t);
 return {...base,title:already?'先分短期支援或正式更換執業處所':'先分短期支援、正式換地或第一次登記',summary:'一處原則仍適用。把主要執業地留在原機構，和改到另一縣市全職，是不同手續。可先選接近的安排。',steps:[core],choiceHeading:'現在是哪一種情況？',choices:[
  ['主要執業地不變，短期支援','短期支援'],['要更換主要執業處所','更換主要執業處所'],...(already?[]:[['第一次申請執業登記','首次執業登記']])
 ].map(([label,mode])=>({label,question:raw+'；補充：已確定是'+mode+'。'}))};
}
function guildPractice(q){
 const physical=physicalTherapyPractice(q);
 if(physical)return physical;
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>185||/地政士|建築師|律師|藥師|牙醫師|中醫師|獸醫師|物理治療師|職能治療師|外籍|外國人|懲戒|改選|罷免|任期|理事長|解散|工會|工業同業公會|信用合作社|社員|全國聯合會|全聯會|上級(?:團體|公會)/.test(t))return null; /* 1211：公會加入全國聯合會是團體層級，交給 professionalUpperJoin */
 const news=/執業|執登|執照|執行業務|加入|入會|公會.{0,4}(?:拒絕|退件)|上班/.test(t);
 const qualifiers=/何時|先|要不要|需要|資格|一定|可以|能否|能不能|能.{0,3}不|有沒有|沒(?:有)?加入|未加入|還沒|拒收|拒絕|怎麼|如何|要.{0,4}辦|應不應|得不|可否|沒入會/.test(t);
 if(!news||!qualifiers)return null;
 /* 交叉巡檢第33輪：會員退出要不要退入會費、會費，不是入會審查題 */
 if(/會費/.test(t)&&/退出|退會|出會|退還|退費/.test(t))return null;
 const selected=Object.keys(profiles).filter(k=>({nurse:/護理師|護士|護理人員/,physician:/醫師(?!護士)|(?<!護理)醫生/,social:/社會工作師|社工師/})[k].test(t));
 const company=/商業同業公會|商業公會/.test(t)&&/拒絕|拒收|申請|入會|加入/.test(t)&&!(/(一定要|一定得|必須|必需|要不要|需不需要|強制|非.{0,3}不可|不加入|不入會)/.test(t)&&!/(拒絕|拒收|不讓|不准|刁難|抵制)/.test(t));/* 第243輪：「一定要入會嗎」問的是公司行號有沒有義務入會，不是公會能不能拒絕，交給「原則上要加入」答案 */
 if(!selected.length&&!company)return null;
 if(/事務所開業|(?:成立|開設|設立).{0,7}事務所|開業執照|診所開業|(?:成立|開設|設立).{0,5}診所/.test(t))return null;
 if(!company&&/退會|換照|歇業|停業|復業|支援報備|終止會員資格/.test(t))return null;
 const steps=[],refs=[];
 const supplement=/先送|先申請|再補|後補|補件/.test(t);
 const awaiting=/先上班|先執業|領到之前|還在等|還沒領|還沒發|能上班|可以上班|先開始/.test(t);
 const location=/屏東/.test(t);
 for(const k of selected){
  const d=profiles[k],social=k==='social';
  steps.push([d.name+'：先入公會，再辦執業登記','取得相應資格後，先加入'+d.guild+'並取得會員證明，再向'+(social?'執業所在地直轄市或縣（市）社會主管機關（社會局／處社工業務）':'執業所在地直轄市或縣（市）衛生主管機關')+'申請執業登記，領到執業執照後才能執業。'+d.nameLaw+'第'+d.join+'條規定，具會員資格者，公會不得拒絕入會。執業登記所需的公會會員證明，依'+(social?'社會工作師法施行細則':'醫事人員執業登記及繼續教育辦法')+'第4條第1項第5款辦理。'+(location?'在屏東執業，可依下方屏東或官方資料確認受理流程。':'')]);
  refs.push(law(d.nameLaw,d.code,d.join),law(d.nameLaw,d.code,d.entry),law(social?'社會工作師法施行細則':'醫事人員執業登記及繼續教育辦法',social?'D0050126':'L0020181',4),...(social||location?[d.local]:[]));
 }
 if(company){
  steps.push(['商業同業公會：會員是公司、行號','依商業團體法第12條及內政部函釋，商業同業公會不得拒絕或抵制符合資格的公司、行號申請；應先核對登記、營業區域及實際業別，與專業人員以個人身分入會、辦執業登記不同。登記證照符合且已開業，同區域公司、行號原則在開業後一個月內加入該地區商業同業公會。依施行細則第8條，入會申請書及登記證照影本二份送理事會審查；未開始經營該登記業務者，第9條另有得決議暫緩入會的規定。']);
  refs.push(law('商業團體法','D0050100',12),law('商業團體法施行細則','D0050101',8),law('商業團體法施行細則','D0050101',9),{title:'內政部：商業團體不得拒絕合法公司、行號申請',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219392'});
 }
 if(selected.length&&(awaiting||supplement)){
  steps.push(['尚缺會員證明或執照，不等於已能執業','公會會員證明是法定應備文件，不能把先送件視為已完成登記。'+(supplement?'想先送件再補，請向前述受理機關確認能否補件和期限；本櫃檯不能保證會受理。':'')+'未領到執業執照前，不得以該專業身分執業；受僱、報到與是否能執行法定專業業務是不同問題。']);
 }
 const title=company&&selected.length?'同業公司入會與專業人員執業，要分開看':company?'商業同業公會不得任意拒絕符合資格的公司、行號':selected.map(k=>profiles[k].name).join('、')+'：先入公會，再辦執業登記';
 const summary=company&&selected.length?'兩類公會都不能任意拒絕合格申請，但資格與程序不同：商業同業公會看公司、行號資格；專業人員須以本人身分取得會員證明並完成執業登記。':company?'符合區域、實際營業及登記資格的公司、行號，公會不得任意拒絕；依規定不符合或尚未經營該項業務則另行審查。':'必須加入相應公會並領到執業執照；還沒辦妥前，不得執業。具會員資格者，公會不得拒絕入會。';
 return {direct:true,category:'公會入會與執業登記',questionState:{focus:'compound'},title,summary,steps,refs:[...new Map(refs.map(x=>[x.source,x])).values()]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={guildPractice};return;}
root.verifiedGuildPractice=guildPractice;
})(typeof window!=='undefined'?window:globalThis);
