(function(root){
'use strict';
const ref=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const el=n=>ref('人民團體選舉罷免辦法','D0050093',n), co=n=>ref('合作社選舉罷免辦法','D0050022',n), pd=n=>ref('個人資料保護法','I0050021',n);
const gd=ref('人民團體會務輔導辦法','D0020094',10);
const pdpc={title:'個人資料保護委員會籌備處：現行第12條與修正生效狀態',source:'https://www.pdpc.gov.tw/News_Html/100/'};
const incidentLaw={title:'內政部合作及人民團體個資安維辦法第2至4、8條與官方通報表',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020085'};
const moj={title:'法務部：人民團體名冊利用的章程、目的與必要範圍',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype5&id=FE281211&type=E'};
const moi={title:'內政部：主管機關收受資料與對外提供不同',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256715'};
function reviewTiming(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(t.length>330||!/協會|社會團體/.test(t)||/合作社|公會|工會|農會|漁會|公職|外洩|流出|匿名|證號|群組|公開網站/.test(t))return null;
 if(!/理監事改選|選新理監事|理事改選|監事改選|理、監事選舉|理監事選舉|改選理監事|選理監事/.test(t))return null;
 if(!/名冊|造冊|會員資格|會員能投票|審定資格/.test(t)||!/審定|敲定|才看到|重印|才印|審核資格/.test(t))return null;
 if(!/趕上|來得及|期限|太晚|逾期|遲|還來得及|補救/.test(t))return null;
 const number=v=>/^\d+$/.test(v)?Number(v):({'十':10,'十一':11,'十二':12,'十三':13,'十四':14,'十五':15,'十六':16,'十七':17,'十八':18,'十九':19,'二十':20})[v];
 const dates=[...t.matchAll(/(?:會前|選前|開會前|離投票(?:日)?剩|改選前(?:只)?剩)(\d{1,2}|[一二三四五六七八九十]{1,3})(?:個)?[日天]/g)];
 if(!dates.length)return null;
 const uncertain=/(?:只知道|只看到|才看到).{0,23}(?:不知道|不確定|還不清楚|還沒查).{0,12}(?:何時|哪天|審定|造冊)|(?:不知道|不確定).{0,8}(?:哪天|何時).{0,5}(?:審定|造冊)/.test(t);
 const confirmed=dates.flatMap((m,i)=>{
  const n=number(m[1]),b=t.slice(m.index+m[0].length,dates[i+1]?.index??t.length).split(/[，,。；;！？]/)[0];
  const yes=/(?:審定|敲定|審核資格|造冊)/.test(b)&&!/(?:沒|未|不)(?:有|曾)?(?:審定|敲定|審核資格|造冊)|(?:是否|有沒有|何時|哪天).{0,4}審定/.test(b);
  return yes&&Number.isSafeInteger(n)&&n>=0?[n]:[];
 });
 const unchangedPrint=/只是重印|僅印出|只是在那天印|只是重印原冊|純粹重印|名單沒改/.test(t)&&!/不是(?:只(?:是|在)?)?(?:重印|印出)|不只重印/.test(t);
 const review=!uncertain&&confirmed.length===1?confirmed[0]:null;
 if(review===null&&!uncertain&&!unchangedPrint)return null;
 const notVoting=/沒選舉權|沒有選舉權|無選舉權|沒投票權|沒有投票權|不得投票|刪掉|刪除/.test(t);
 const summary=review===null?'先查理事會實際何時審定資格並造冊。只知道第一次看到或印出名冊的日期，不能直接認定逾期，也不能因此叫大家不要投票。':review<15?`理事會在會前${review}天才實際審定，少於法定十五天；不是只晚印，所以不能靠重印補回程序。`:`依提供資料，理事會在會前${review}天已完成審定與造冊，達十五日要求。後面只是原樣重印，不重算原審定日；若資格或名單後來實際變更，仍要另核。`;
 return {direct:true,category:'一般協會｜選舉名冊審定時點',title:'名冊資格審定與印發日期分開',summary,
 steps:[
 ['理事會在會議十五日前審定資格並造名冊','辦理理事、監事、會員代表的選舉或罷免時，不只要印出名冊，還要有實際的資格審定、造冊並提供會員閱覽。核對理事會決議、名冊版本和會議日期；不要事後倒填。'],
 ...(notVoting?[['還是會員但依法無選舉權：註明，不整筆刪除','依法無選舉權、被選舉權或罷免權者，在姓名下端註明相關限制；不要因為無投票權就當成已喪失會籍。資料依法提供閱覽，不等於把全份對外公開。']]:[]),
 ...(review!==null&&review<15?[['若已投票，不先自行宣布選舉無效','保留原理事會審定日期、名冊、選舉通知與實際會期，向原立案主管機關確認如何處理。重印不能補正原來的時間差，也不以本題直接判定個案選舉結果。']]:[])
 ],refs:[el(5)],questionState:{focus:'verified-election-roster-review-clock'}};
}
function route(q){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(/志工|義工|志願服務/.test(t)&&!/選舉|改選|投票|選票|候選|會員名冊/.test(t))return null; /* 巡檢 2026-12-26：「志工名冊要不要報縣府」不是選舉名冊 */
 if(!t||t.length>470||/信用合作社|信合社|保險合作社|商業同業公會|職業公會|工會|農會|漁會|政黨|公益勸募|捐款人|低收入戶/.test(t))return null;
 if(/公職|選舉委員會|立委選舉|縣長選舉|村里長候選|村長選舉|議員選舉/.test(t)&&!/不是公職|非公職/.test(t))return null;
 const roster=/名冊|名簿|簽到表|聯絡簿|全員簽名|選舉.{0,12}名單|選舉想.{0,10}名單|社員名單/.test(t);
 const filing=/主管機關.{0,14}(?:通知|只要|報|送|要求)|縣府.{0,12}(?:補報|要求|收)|(?:送|交|報|補件).{0,5}(?:主管機關|縣府)|當選.{0,5}簡歷|報備|核備/.test(t);
 const internal=/閱覽|查閱|核對|辦公室.{0,5}看|現場看|讓會員看/.test(t);
 const candidate=/候選人|群發工具|拉票|舊聯絡簿/.test(t);
 const distribute=/公開|讓大家看|下載|上網|網路|網站|網頁|LINE|轉傳|翻拍|拍照|影印|整份|電子檔/.test(t);
 const expires=/退會|刪除|刪掉|不想再收|不同意|退出|留多久|保存期限/.test(t);
 const id=/身分證|身份證|證號|簽名|電話|手機|地址|個資/.test(t);
 const discussedExposure=t.replace(/(?:還沒|尚未|並未|沒有(?!遮)|沒要|不曾|不是要|不要|擔心|避免|預防|想要|打算|準備).{0,14}(?:流出|外流|洩漏|泄漏|被傳出去|個資外洩|(?:貼|放|傳).{0,5}(?:網頁|網路|網站|粉專|群組|LINE))/ig,'');
 const dest='(?:公開)?(?:網頁|網路|網站|粉專|群組|LINE)';
 const publication=new RegExp('(?:有人|已經|已|昨晚|昨天|剛剛)(?:(?!打算|準備|想要|計畫|要把|可以|是否|能不能|假如)[^。；！？]){0,30}(?:貼|放|傳)(?:在|到|去|上)?'+dest+'|(?:貼|放|傳)(?:在|到|去|上)?'+dest+'(?:了|上了)','i');
 const currentPublication=discussedExposure.split(/[，,。；;！？]/).some(part=>publication.test(part)&&!/已遮蔽|已去識別|已遮好|遮掉.{0,9}(?:姓名|電話|手機|地址|證號)/.test(part)&&/名冊照片|名冊截圖|簽到表照片|未遮蔽|沒有遮|沒遮|(?:整份|整本).{0,4}(?:名冊|簽到表)/.test(part));
 const exposed=/流出|外流|洩漏|泄漏|被傳出去|個資外洩/.test(discussedExposure)||currentPublication&&(roster||id);
 const correction=/更正|有錯|是否正確|改正|寫信|抄錯/.test(t);
 const scope=/協會|合作社|人民團體|社會團體|社團法人|理事長|這一社|社員|當選.{0,5}簡歷/.test(t);
 /* 理解把關 2026-11-28：問退會後大會出席人數怎麼算，不是名冊對外分享 */
 if(/出席人數|應出席|成會|法定人數/.test(t)&&!distribute&&!exposed)return null;
 /* 交叉第35輪：候選人能不能當選舉大會主席，不是名冊分享 */
 if(/主席|主持/.test(t)&&!roster&&!distribute&&!exposed)return null;
 /* 交叉 2026-11-30 第17輪：候選人能不能當監票員，不是名冊分享 */
 if(/監票|唱票|發票員|記票|計票|選務人員/.test(t)&&!roster&&!distribute&&!exposed)return null;
 /* 每日巡檢 2026-12-17：「協會選舉可以拉票送禮嗎」問的是送禮拉票，不是名冊分享 */
 if(/送禮|送東西|送贈品|請吃飯|請客|賄|紅包|買票|給錢|送錢/.test(t)&&!roster&&!distribute&&!exposed)return null;
 /* 理解把關1201-29：搬家、會址或地址異動要不要報縣府，不是名冊個資 */
 if(!roster&&/搬家|搬厝|搬遷|遷移|遷址|會址|會所|地址.{0,2}(?:換|改|變|搬|遷)|(?:換|改|變更|搬|遷).{0,2}地址|新地址|(?:協會|本會|團體|社團)的?地址/.test(t))return null; /* 第294輪：搬地址／協會地址 */
 /* 理解把關1201-39：名冊是不是每年都要送縣府，是問報送義務，不是名冊個資分享 */
 if(roster&&/每年|逐年|年年|定期|平時|平常/.test(t)&&!(distribute||candidate||expires||exposed||correction||internal||id))return null;
 if(!scope||!(roster||(filing&&id)||(candidate&&/選舉|換屆/.test(t)))||!(distribute||filing||candidate||expires||exposed||correction)||/過世|死亡|遺產/.test(t))return null;
 if(!/選舉|投票|大會|改選|換屆|會員|社員|名冊/.test(t)&&!filing)return null;
 const inline=/補充[：:]是(?:一般)?(協會|合作社)/.exec(raw);
 const tagged=/；團體確認：/.test(raw)||!!inline;
 const ambiguous=!tagged&&(/不知道.{0,12}(?:協會|合作社)|不懂.{0,10}協會.{0,12}合作社|不確定.{0,14}(?:哪一種|協會|合作社)/.test(t));
 const coop=tagged?(/團體確認:一般合作社/.test(t)||inline?.[1]==='合作社'):/合作社|社員/.test(t)&&!/不是(?:一般)?合作社|非合作社/.test(t)&&(!/協會/.test(t)||/跟協會|與協會|比協會|不是(?:一般)?協會/.test(t));
 const common={direct:true,questionState:{focus:'compound',domain:'election-roster-sharing'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const count=t.match(/(?:本次|這次|這起)(?:事故)?(?:外露|露出|洩漏|外洩|受影響)?(?:共|是|有|達|約)?([\d,]+)筆/);
 const explicitCount=!count||/約|估/.test(count[0])?null:Number(count[1].replace(/,/g,''));
 const countAdvice=ambiguous||explicitCount===null||!Number.isSafeInteger(explicitCount)?'':explicitCount>=1000?'若您提供的是本次事故的實際筆數，就已達通報門檻。':'若確認本次事故未達1,000筆，僅因平常持有較多資料，不會觸發第8條這項書面通報門檻。';
 const incident=exposed?[
  ['已貼出或流出：先停止公開，再釐清影響','能管理該頁時，先撤下公開檔案、停用分享連結、收回可撤回權限；不是管理者，先通知團體或該頁管理人。安全保留必要的事故證據，勿再複製整冊，記下發現時間並確認露出的欄位、期間及本次影響筆數，請收到的人停止轉傳。'],
  ['主管機關通報和通知當事人，是兩件事',(ambiguous?'先核對實際團體類型與主管機關。若屬內政部合作及人民團體個資安維辦法涵蓋的人民團體、合作社或儲蓄互助社，':'各級人民團體、合作社與儲蓄互助社依內政部個資安維辦法第8條，')+'單次事故達1,000筆，應在發現後72小時內用官方格式書面通報主管機關。主管機關依團體管轄判斷；由縣市政府管轄時，向該縣市政府通報。這看本次受影響的資料筆數，不看平常共持有多少筆，也不是5,000筆的安維計畫門檻。'+countAdvice+'若筆數不清，先下架並盡快確認；未達1,000筆也不表示免通知。若違反個資法致洩漏，依現行第12條在查明後適當通知當事人；不要把名冊貼在群組當作通知。']
 ]:[];
 const incidentRefs=exposed?[incidentLaw,pd(12),pdpc]:[];
 if(ambiguous)return {...common,category:'名冊｜先確認團體',title:exposed?'名冊已公開：先停止分享，再確認團體':'先分協會與合作社名冊，再確認誰要查閱',summary:exposed?'不用等確認是協會還是合作社。如果你能管理該頁，先撤下未遮蔽名冊，關閉公開連結。':'名冊閱覽、送主管機關和向全網公開不一樣。先不要公開證號、身分證照片或完整名冊。',steps:[...incident,['先留住已知條件','選擇團體後，可再確認正確的公告、閱覽和通報窗口。']],refs:incidentRefs,needsRosterFacts:true,choiceHeading:'要查的是哪一類團體？',choices:[
 {label:'一般協會的名冊',question:raw+'；團體確認：一般協會。'},{label:'一般合作社的名冊',question:raw+'；團體確認：一般合作社。'}
 ]};
 if(coop)return {...common,category:'合作社｜選舉公告與社籍更正',title:exposed?'合作社已貼出未遮蔽名冊：先停止公開':'合作社選舉名冊公告，不等於公開所有電話與證號',summary:exposed?'先撤下未遮蔽的檔案、關閉分享連結並保全必要紀錄。依法應辦的選舉公告仍要辦，但不以原本暴露個資的版本重貼。':'一般合作社的選舉名冊依法公告十五日，不是照協會會員閱覽的相同規則；不用因此在網路公開全體社員的身分證號、電話或證件照片。',steps:[...incident,
  ['合作社的公告與更正程序','依合作社選舉罷免辦法第12條，理事會通過合格社員、出社社員及準社員名冊及候選人登記日期、方法後，應於投票日六十日前公告，公告十五日並報主管機關備查。對社籍有異議者，可以於公告期間內以書面向合作社請求更正。'],
  ['更正只提供必要資料','寫明合作社、該次選舉、本人身分可供核對的方法、哪欄錯誤及正確內容。按合作社正式受理程序交最少且必要的佐證；不把身分證照片公開附在公告，也不要把整份名冊或證號、電話、地址當網路下載附件。確切表件若未公告，先向合作社確認。'],
  ['協會規則不同','協會選理監事通常依人民團體選舉罷免辦法第5條於會議十五日前審定資格、造具名冊供會員閱覽；不能用這條替代合作社公告、備查和更正。']
 ],refs:[...incidentRefs,co(12),el(5),pd(5),pd(19),pd(20)]};
 const steps=[],refs=[el(5),gd,pd(5),pd(19),pd(20)];
 steps.push(['提供會員查閱是義務，不等於每人可帶走一份',
   '一般協會理事、監事或會員代表選舉、罷免，理事會在會議十五日前審定資格，名冊列姓名、聯絡電話、地址及選舉權等必要註記，提供會員合理可及的閱覽。會員大會應出席名冊另有會務輔導辦法第10條，列權利義務受限制情形。法律要求提供閱覽，不等於允許對整份拍照、轉傳、下載；可在辦公室或適當管道核對身分、提供實際可使用的閱覽。'+(correction||/自己的/.test(t)?' 本人要查自己留的電話、地址或請求更正，另可依個資法第10、11條辦理，和要求全員檔案是兩件事。':'')]);
 if(candidate){steps.push(['候選人需要聯繫，不代表可拿全員電子檔','先確認是協會內部選務、章程與原蒐集特定目的是否涵蓋及有無法律依據，並限真正必要及適用對象。閱覽權不會自動變成候選人取得完整電話地址、私下拉票或匯入私人群發工具的權利。未確認前不要複製或匯出聯絡簿；可依公開一致的選務規則評估由協會代轉選務訊息，避免直接給整份資料。']);refs.push(moj);}
 if(filing){steps.push(['送主管機關：按正式來文的文件及最少欄位','改選結果或當選人簡歷、實際簽到表與供會員查閱的選舉名冊不是同一份。若主管機關只要當選簡歷，就按正式方式交所要求的文件；不要為了保險多附全員簽名、手機、身分證字號或證件影本。若來文確實要求另附名冊或簽到表，先核對各欄位與傳送管道並妥善保管；收到資料不等於可公開。']);refs.push(ref('人民團體法','D0050091',54),moi);}
 if(distribute||candidate)steps.push(['LINE 群組、可轉傳連結與公開網站不是法定閱覽','無法確保接收人、轉傳與下載範圍的 LINE 群組或連結，不適合放整份會員名冊或簽到表；不要在公開網站開放下載姓名、電話、地址、簽名或證號。若只是說明成會與出席，可用不辨識個人的人數，或會員驗證後限閱覽必要欄位。不要把資料貼給小屏或未確認的外部服務。']);
 if(expires){steps.push(['退會、拒絕使用與刪除：依紀錄目的分開','依個資法第11條，原目的消失或期限過後，原則刪除或停止處理利用；履行法令或業務確有必要等例外要逐筆確認。歷史簽到、合法選舉原始紀錄不要為退會直接改寫；調整現行選舉或會籍名冊。需要保存舊資料，不表示可以繼續向退會者寄活動通知或給候選人，無獨立依據就停止使用。']);refs.push(pd(11));}
 if(exposed){steps.unshift(...incident);refs.push(...incidentRefs);}
 if(correction||/自己的/.test(t))refs.push(pd(10),pd(11));
 return {...common,category:'協會｜選舉名冊閱覽與個資',title:'協會名冊：分開看會員查閱、報送與對外分享',summary:exposed?'先停止外流。是否要讓會員核對名冊、報主管機關、提供候選人或公開下載，是四種不同用途。':expires?'退會不代表所有歷史紀錄都要抹除；保留必要資料，也不代表可以繼續拿來寄活動通知。':'會員要能查閱選舉名冊，但不因此可以拍照、取走全員檔案、放 LINE 或公開網站。',steps,refs:[...new Map(refs.map(x=>[x.title,x])).values()]};
}
function follow(q){const t=String(q??'');return t.length<150&&/^\s*補充[：:]/.test(t)&&/協會內部|合作社|閱覽|名冊|候選人/.test(t)&&!/另問|換一題|新問題/.test(t);}
if(typeof module!=='undefined'&&module.exports){module.exports={route,follow,reviewTiming};return;}
root.verifiedElectionRosterSharing=route;
root.verifiedElectionRosterReviewTiming=reviewTiming;
root.isElectionRosterSharingFactReply=follow;
})(typeof window!=='undefined'?window:globalThis);
