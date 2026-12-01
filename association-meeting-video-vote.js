(function(root){
'use strict';
const law=(title,pcode,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n});
const po=n=>law('人民團體法第'+n+'條','D0050091',n);
const civil53=law('民法第53條：社團法人修章之會議或書面途徑','B0000001',53);
const el=n=>law('人民團體選舉罷免辦法第'+n+'條','D0050093',n);
const court={title:'士林地院：社團法人章程變更登記',source:'https://sld.judicial.gov.tw/tw/dl-17945-2ea191c6617d42ee877d10f35a851306.html#page=12'};
const minutes=law('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12);
const notice={title:'內政部：回歸章程與實體選舉規定',source:'https://www.moi.gov.tw/News_Content.aspx?n=9&s=279373'};
const elecNotice={title:'內政部：紙本或電子選票擇一',source:'https://www.moi.gov.tw/News_Content.aspx?n=145&s=311841&sms=9082'};
const refs=(arr)=>[...new Map(arr.map(x=>[x.source,x])).values()];
const common={direct:true,category:'一般協會｜開會與投票方式',questionState:{focus:'cross-video-voting'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
function route(question,prior=false){
 const raw=String(question??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>670)return null;
 const key=/;櫃檯確認投票方式:(motion|inperson|mail)$/.exec(t)?.[1];
 const selectedCorp=/;櫃檯法人確認:(registered|filed)$/.exec(t)?.[1];
 const startNew=/^(?:換個(?:新)?問題|換新問題|換一題|換題|另問|新問題|新題)/.test(t);
 const q=t.replace(/;櫃檯(?:確認投票方式|法人確認):[a-z]+$/,'').replace(/(?:非|不是|並非)工會(?:的)?(?=[，,、;。]|一般|社團|$)/g,'').replace(/(?:不是|並非|不是指)(?:一般|普通|商業(?:同業)?)?(?:合作社|協會|公會)(?=[,、;。]|$)/g,'');
 if(/信用合作社|信合社|工會|公會|農會|漁會|基金會|公職選舉|管委會/.test(q))return null;
 const coop=/合作社|社員大會/.test(q);
 if(coop){
  if(!/社員大會/.test(q)||!/流會/.test(q)||!/通信表決|通訊表決|郵寄表決|書面表決/.test(q)||/選舉|改選|補選/.test(q))return null;
  const twice=/流會(?:達|已|滿|累計)?(?:兩|二|2|三|3)(?:次|回)/.test(q);
  const once=/流會(?:只有|才|僅)?(?:一|1)(?:次|回)/.test(q);
  return {...common,trackVideoVote:false,category:'一般合作社｜流會後通信表決',title:'一般合作社：流會兩次以上才可按規定通信表決',
   summary:once?'目前只流會一次，還不能用合作社法第51條的通信表決。':(twice?'已流會兩次以上，可以由理事會以書面請全體社員就該議案表決，至少給十日。':'先核對流會紀錄：需要社員大會流會二次以上，才適用這個方式。'),
   steps:[['不要把流會後表決當成通信選舉','理事會把應議事項寫清楚，請全體社員在所定期限內表決；期限不得少於十日。設備採買本身是否由大會決定，要看章程、預算及既有大會決議；不以這條替代選舉程序。']],
   refs:[law('合作社法第51條','D0050112',51),law('合作社法第35條','D0050112',35)]};
 }
 const followCharter=!startNew&&!!prior?.videoCharter&&/^(?:那|我們|如果|所以|更正|補充|其實)/.test(q)&&/書面同意|書面投票|寫.{0,6}同意|簽名|修章|改章程|合計|合算|合併計票|補投/.test(q)&&!/借款|報名費|線上上課|核銷|其他團體/.test(q)&&!/不是(?:要)?(?:開會|修章|改章程)/.test(q);
 const correction=!startNew&&prior&&/^(?:更正|補充|其實)/.test(q)&&/視訊|表決|補投|選舉/.test(q);
 const negStatus=/(?:沒(?:有)?|未|還沒|尚未|不曾)(?:在|向)?(?:法院)?(?:申請|辦理|辦|完成|做)?(?:過)?(?:社團)?法人登記|(?:沒(?:有)?|未|還沒|尚未)到?法院(?:做|辦|完成)?登記|只有(?:縣府)?立案|僅(?:縣府)?立案|只是縣府立案/.test(q);
 const unspecific=/不確定.{0,12}(?:法院|法人)|不知道.{0,12}(?:法院|法人)/.test(q);
 const statedCorp=/(?:在|向|到)法院(?:辦好|完成|辦理完成)(?:社團)?法人登記|(?:已(?:經)?|有)(?:在|向|到|辦(?:理)?(?:了)?|做(?:了)?|完成){0,3}(?:法院)?(?:社團)?法人登記|(?:已(?:經)?|有)(?:在)?法院登記(?:成|為)(?:社團)?法人|(?:^|[;,。])(?:是|為)(?:一個|一般)?社團法人|(?:我們是|我們為)(?:非工會的)?(?:一般)?社團法人/.test(q);
 const explicitCorp=(statedCorp||/有法院登記|有去法院(?:辦)?登記|已(?:經)?(?:有|在|向|到)?法院(?:完成|辦理|辦)?(?:社團法人)?登記|已(?:經)?完成(?:法院)?(?:社團)?法人登記|已(?:經)?登記為社團法人|我們是社團法人/.test(q))&&!negStatus&&!unspecific;
 const corp=selectedCorp||(unspecific?'unknown':negStatus?'filed':explicitCorp?'registered':followCharter?prior.videoCharterStatus:'unknown');
 const video=/視訊|直播|聊天室|視像|遠端|線上(?:開會|會議|投票|簽到)|手機連線|在家.{0,10}(?:開會員大會|投票|簽到)|Google表單/i.test(q);
 const negElection=/沒有(?:要)?選舉|不是(?:要)?選舉|不辦選舉|只.{0,9}表決.{0,8}(?:決算|財報)|不改選/.test(q);
 const negMail=/不是.{0,8}通訊(?:投票|選舉)|並非.{0,8}通訊(?:投票|選舉)/.test(q);
 const inperson=/實體(?:會場|現場)|同一地點|在場人|現場/.test(q)&&/電子.{0,4}(?:投票|選票)|電子票/.test(q);
 const election=!negElection&&(/選理監事|選理事|選監事|選理事長|理事票|改選|補選|罷免|選舉/.test(q)||key==='inperson'||key==='mail');
 const mail=!negMail&&!negElection&&(/通訊選|郵寄選|紙本通訊|通訊.{0,4}選理/.test(q)||key==='mail');
 const charter=followCharter||/修章|改章程|修(?:改|訂|正)章程|變更章程|章程(?:變更|修正|修改)/.test(q)||/修正表/.test(q)&&/法院/.test(q)&&/同意|贊成/.test(q);
 const motion=charter||/決算|財報|議案|表決|報告|會後補投/.test(q)||key==='motion';
 const noCharter=/章程.{0,7}(?:沒寫|沒有寫|未訂|沒規定|未規定|不允許)|章程無視訊/.test(q);
 const yesCharter=!noCharter&&/章程.{0,10}(?:有寫|明文|允許|准許|已訂|明定|得採)/.test(q);
 const scope=/協會|社會團體|人民團體|理監事|會員(?:代表)?大會/.test(q)||correction||followCharter;
 const choicesAllowed=/線上投票|電子選票|電子投票|視訊投票|網路投票/.test(q)&&!inperson&&!mail&&!motion&&!election;
 if(!scope||!(inperson||video||key||followCharter)||(!inperson&&!key&&!followCharter&&!/大會|理事會|監事會|開會|表決|決算|投票|選舉|選理監事|直播/.test(q)))return null;
 if(/個資外洩|賣會員資料|直播賣|勸募|貸款|地政士|醫師|會議室租約/.test(q))return null;
 /* 理解把關第41輪：「會員大會可以視訊開會嗎」「視訊出席算人數嗎」這類短的一般問句，交給既有的視訊開會答案；本模組處理直播、補投、電子投票、表決等具體情境 */
 if(!key&&!followCharter&&!inperson&&q.length<=24&&!/直播|補投|電子|投票|選|決算|表決|章程|修章|議案|委託|名冊|公開/.test(q))return null;
 const explicitPhysical=/(?:不是|非|並非)(?:採|用)?視訊|(?:改成|是)實體(?:會議|開會)?/.test(q);
 const votingRatio=q.match(/(?:同意|贊成)(?:者|率|比例|票數)?(?:只有|僅有|僅|約|為|是)?(\d{1,3}(?:\.\d+)?)%|(?:(?:只有|僅|約)?(\d{1,3}(?:\.\d+)?)%(?:的人|的人數)?(?:同意|贊成))|(?:同意|贊成)(?:者|率|比例|票數)?(?:只有|僅有|僅|約|為|是)?百分之([六七八九])十(?![〇零一二兩三四五六七八九點\d])|百分之([六七八九])十(?:同意|贊成)|(?:同意|贊成)(?:只有|才|有|僅|了)?([六七八九6-9])成(?![〇零一二兩三四五六七八九點\d])|([六七八九6-9])成(?:同意|贊成)/);
 const numeral={六:6,七:7,八:8,九:9};
 const percentage=votingRatio?(votingRatio[1]||votingRatio[2]?Number(votingRatio[1]||votingRatio[2]):10*(numeral[votingRatio[3]||votingRatio[4]||votingRatio[5]||votingRatio[6]]||Number(votingRatio[5]||votingRatio[6]))):NaN;
 const meetingIsCharter=charter&&/(?:會員|會員代表)大會/.test(q)&&!election&&!mail&&!/會員代表大會|代表制|全體.{0,10}(?:書面同意|簽名)|合併|分立|財產處分|解散/.test(q);
 if(meetingIsCharter&&!/(?:不是|並非|不等於)(?:出席者的)?(?:贊成|同意)(?:比例|票數)?/.test(q)&&Number.isFinite(percentage)&&percentage>=0&&percentage<=100&&(corp==='registered'||corp==='filed')&&(video||explicitPhysical)){
   const registered=corp==='registered', enough=registered?percentage>=75:percentage*3>=200;
   const mode=explicitPhysical?'你已更正為實體會議，不套視訊規則。':'如果是視訊，先核對章程是否允許，並確認實際簽到、出席和會中表決；只看直播不算出席。';
   const steps=[['先確認通知、有效出席及同意票',mode+' 會員大會通常應於15日前通知；「臨時」不等於符合法定緊急例外。確認全體會員過半有效出席、委託限有效書面＋同團體其他合資格會員且每人最多代理一人。主席身分不增加一票，未出席者或未投票者不能事後補到原票數。'],
    ...(registered?[['書面同意不是會後加票','全體社員三分之二以上合法書面同意，是民法第53條另一條獨立途徑；分母是全體，不是到場者，不可把簽名直接合進這場票數。']]:[]),
    ['據實留存，再分縣府和法院',!enough?'未達表決門檻，不能把修章報成已通過。大會紀錄仍須據實記載，在閉會後30日內報原主管機關備查；'+(registered?'已送修正表不等於主管機關許可，不可據此直接送法院當成修章已通過。日後合法變更時，受設立許可的社團先依法取得主管機關變更許可，再向登記法院辦理。':'沒有法院法人登記，不另辦社團法人章程變更登記。'):'比率達標仍不代表程序已有效。合法通過後，大會紀錄閉會後30日內報備查；章程異動另於30日內報原主管機關核備。'+(registered?'受設立許可者另須取得主管機關對變更的許可，再依登記法院程序辦理；已送修正表不等於許可。':'只有立案，不用向法院辦社團法人章程變更登記。')]];
   return {...common,trackVideoVote:{videoCharter:true,videoCharterStatus:corp},title:registered?'社團法人修章：會議表決要出席者四分之三同意':'只有縣府立案：一般修章要出席者三分之二同意',summary:'如果 '+percentage+'% 是有效出席者中的贊成比例，'+(enough?'達到同意票門檻，但還要確認召集、出席及章程等程序。':'沒有達到同意票門檻，不能當作本次修章已通過。'),steps,refs:refs([po(25),po(26),po(27),po(42),po(54),minutes,...(registered?[civil53,court]:[]),...(!explicitPhysical?[notice]:[])])};
 }
 if(choicesAllowed&&!key)return {...common,trackVideoVote:true,title:'先確認這次要投議案、還是要選人',summary:'會議中的表決、實體會場的電子選票、紙本通訊選舉，是三種不同的程序。直播或自己填表不會自動算出席。',steps:[],refs:[po(25),el(3),el(6),el(23)],choiceHeading:'您要處理哪一種投票？',choices:[['會中表決議案','motion'],['實體會場用電子選票','inperson'],['理監事紙本通訊選舉','mail']].map(([label,id])=>({label,question:raw+'；櫃檯確認投票方式:'+id}))};
 const steps=[], cite=[];
 const live=inperson&&(!video||negMail||/不是遠端|不是視訊/.test(q))||key==='inperson';
 const onlyMail=key==='mail';
 const includeMeeting=!live&&!onlyMail;
 if(includeMeeting){
  cite.push(po(25),po(29),notice);
  const initial=noCharter?'章程沒有規定，未有適用的中央主管機關例外公告前，不能逕以遠端參與計入法定會議。可以提供旁聽直播，但不因此計入。':
   yesCharter?'章程已有規定，仍按章程確認適用會議、身分辨識、簽到及即時互動、表決方式。':
   '先核對有效章程有沒有允許這類視訊會議；天災等例外要確認中央主管機關的適用公告，而非僅憑團體方便或地方消息。';
  steps.push(['先分正式視訊出席與只看直播',initial+' 只收看、在 LINE 或聊天室留言但沒有參與正式會議，不因此算出席，也不能補作本次表決。用合法書面代理時，與本人出席分開核對，不重複計。']);
  if(motion){
   const annual=/決算|財報/.test(q);
   steps.push(['會中表決議案，不是會前或會後補投','符合章程及適用會議規則時，可用能確認參與與票數的會中表決方式；沒進會議的人事後填表，不當成本場出席或投票。'+(annual?' 年度決算先依規定審核及送大會。':'')]);
   if(charter){
    const meeting='會員大會依法召開且應出席會員過半數有效出席；';
    const nonCorp='只有立案、未辦法院法人登記時，依人民團體法第27條，以出席者三分之二以上同意修章。';
    const corpBoth='已辦社團法人登記的協會依民法第53條修章：走會議途徑時，出席者須四分之三以上同意；或另走全體會員三分之二以上的合法書面同意。書面是獨立途徑，不能加進會議同意票或當成會議出席。';
    steps.push(['改章程先分團體登記狀態與投票方式',meeting+(corp==='registered'?corpBoth:corp==='filed'?nonCorp+' 不把這個會議門檻當成書面取代會議的依據。':nonCorp+' '+corpBoth)]);
    steps.push(['通知、代理與紀錄分開做','核對章程及適用視訊規範是否容許該類議案。按規定依法召集與通知，會員大會通常十五日前通知並報請主管機關派員列席；如改期、改方式，核對實際通知及原委託是否限日期或會次。記本人、有效代理、有效出席及同意票數。用民法書面途徑時，另外保存同一修章版本及各人有效同意，不把聊天留言當然當作簽名。']);
    cite.push(po(26),po(42),...(corp!=='filed'?[civil53]:[]));
   }
   cite.push(po(27),...(annual?[po(34)]:[]));
  }
  if(/委託朋友|委託.{0,4}(?:親友|人|會員)|找朋友代/.test(q)){steps.push(['朋友不一定可以代出席','一般社會團體會員大會不能親到者可書面委託同一團體的其他合資格會員，一人最多代理一人；選舉另查選罷辦法第7條。']);cite.push(po(42),el(7));}
 }
 if(election&&(includeMeeting||live)){
  steps.push(['選的是人，跟會議議案不同',live?'實體集會可依規定在紙本或電子選票中擇一；核對選舉資格、無記名及選票規格，按規定開票和保存，無法符合就不能直接使用該工具。這不是讓會員不在會場用表單，不能因此算為實體集會。':'理監事選舉、補選或罷免，原則須依法在同一地點實體集會。家中的會員預先或會中填 Google 表單、手機簽到或按贊成，不能取代這項選務。實體集會依法可採紙本或電子選票擇一，並不等於遠端投票。']);
  cite.push(el(3),el(4),el(6),el(25),el(26),elecNotice);
 }
 if(mail){
  steps.push(['章程另定的紙本通訊選舉，是例外','一般協會章程可訂理監事通訊選舉；依法開票日前四十五日開理事會審定資格、名冊供閱，三十日前寄紙本選票。相關選務辦法須經理事會通過並報主管機關備查。這不是用網路表單，也不是讓沒有進會議的人補投普通議案。']);
  cite.push(el(23));
 }
 if(includeMeeting&&/錄影|費用|匿名/.test(q))steps.push(['費用、匿名與紀錄分開查','普通議案的表決方式依適用章程與規則，選舉依無記名規則；會議紀錄照規定留存，可辨識錄影不因開會就能對外公開。新增設備或平台費先確認團體預算、授權和憑證；不能用錄影或收費代替出席與投票紀錄。']);
 if(!steps.length)return null;
 const corpClarification=charter&&includeMeeting&&corp==='unknown'&&!followCharter&&!selectedCorp;
 const fundingSeparate=charter&&includeMeeting&&/補助|核定|講師/.test(q);
 if(fundingSeparate){
  const guide={title:'屏東縣政府對民間團體補助經費作業要點',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'};
  steps.push(['補助課程與會員大會分開','若核定函約定實體，先問原補助單位改成線上、改場次或講師是否須先書面核准，未確認不逕列補助核銷或偽補簽。據實保留課程、簽領或服務憑證及成果；大會則另外保存與報送依法需要的會議紀錄。']);
  cite.push(guide);
 }
 return {...common,trackVideoVote:charter&&includeMeeting?{videoCharter:true,videoCharterStatus:corp}:true,title:live?'實體會場可以依法採電子選票，但不是遠端投票':onlyMail?'理監事紙本通訊選舉：不是在家填網路表單':election?'視訊開會、表決議案和理監事選舉，要分開處理':'正式視訊出席與觀看直播不同；不能在會後補投',summary:live?'確定是實體會場且符合選罷規定，才可用電子選票。不用按通訊選舉寄紙本。':onlyMail?'只有章程訂定且照法定程序，才能辦理理監事紙本通訊選舉。':noCharter?'章程未訂且無適用的中央例外，就別把在家收看或填表的人列入出席及投票。':charter&&corp==='registered'?'如果是已登記的社團法人，修章的正式會議途徑須過半出席且出席者四分之三以上同意；書面同意是另一條路，不能把兩種票合算。':negElection?'依章程合法召開的視訊會議，可在會中依規則表決決算；未參與者不可會後補投。':'先把正式視訊出席、只看直播和投選舉票分開。'+(election?' 即使章程允許視訊開會，也不代表可以用遠端表單選理監事。':''),steps,refs:refs(cite),...(corpClarification?{choiceHeading:'協會是否已在法院完成社團法人登記？',choices:[['已在法院完成社團法人登記','registered'],['只有立案、未辦法人登記','filed']].map(([label,id])=>({label,question:raw+'；櫃檯法人確認:'+id}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationVideoVote=route;
})(typeof window!=='undefined'?window:globalThis);
