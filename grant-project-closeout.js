(function(root){
'use strict';
const law=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const county={title:'屏東縣政府對民間團體補助經費作業要點第8、8之一及10點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const assoc=law('人民團體會務輔導辦法第27條','D0020094');
const civil=law('民法第28、37–42、739條','B0000001');
const coop=law('合作社法第4、60–65條','D0050112');
const asset=/設備|財[物產]|機器|物品|東西|器材|桌椅|電腦|列管|冷氣|冰箱/;
const borrowed=/借(?:來|的|用|給)|跟.{0,8}借|向.{0,8}借|借(?:公所|縣府|機關)/;
const money=/剩(?:餘|下|款|的錢)|帳上還有|餘款|餘額|沒用完|沒花完|未(?:支用|用)/;
const wrong=/(?:報|申報|核銷)(?:錯|重複)|錯報|浮報|虛報|重複(?:報|核銷)|不合規.{0,3}(?:憑證|單據)|(?:憑證|支出).{0,5}退件|錯(?:的)?[單帳]|發票.{0,4}錯/;
const pending=/還沒(?:請款|核銷)|未(?:請款|核銷|結案)|沒請款|待(?:請款|核銷)|沒完成.{0,5}核銷|沒核銷|核銷.{0,4}(?:還沒|未完成)/;
const scopeOnly=/只(?:是|要|有|辦)?[^。！？]{0,12}(?:補助|活動|計畫)[^。！？]{0,12}(?:到期|結束|做完|結案|核銷)|(?:不是|不會|沒有|並未|不必|不想|不用|不打算|沒有要|不會辦|不要|沒要|不)(?:要|辦|真的){0,2}解散|(?:協會|團體|合作社|社區).{0,7}(?:繼續(?:運作|做|開)|還在運作|照常運作|照常開|繼續經營)/;
const close=/結案|到期|結束|做完|剛辦完|執行完畢|收尾|怎麼結/;
const death=/解散|清算/;
const owner=/社團法人|協會|社會團體|人民團體/;
function parse(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>480||/^新題/.test(t))return null;
 const reduced=t.replace(/(?:不是|並非|而非)(?:一般)?(?:合作社|協會|社團法人)/g,'');
 if(/信合社|信用合作社|農會|漁會|工會|公會|管委會|財團法人|破產|公益勸募|土地|房屋|不動產/.test(reduced))return null;
 if(/(?:沒有|並無|未領|不涉及)(?:任何|政府)?補助.{0,12}自籌/.test(reduced))return null;
 const isCoop=/合作社/.test(reduced), isAssoc=owner.test(reduced);
 if(isCoop&&isAssoc)return null;
 const only=scopeOnly.test(reduced), exit=death.test(reduced)&&!only;
 const regNo=/未(?:辦|經|完成)(?:法院)?(?:法人)?登記|只有(?:縣府)?立案|只立案|沒有(?:辦)?(?:法院)?(?:法人)?登記/.test(reduced);
 const regYes=/已(?:經)?(?:向法院)?(?:辦理|完成|辦)?(?:法院)?(?:社團)?法人登記|已登記(?:的|為)(?:公益)?社團法人|法院登記的社團法人|有(?:辦|做)(?:法院)?(?:社團)?法人登記/.test(reduced);
 const follow=prior&&(/^(?:確認(?:一下)?|更正(?:一下)?|其實|補充(?:一下)?|不是|沒有要|不(?:是|要)解散|只(?:是|要|結)|這筆|剛剛|還是|而是)/.test(reduced)&&(only||exit||isCoop||isAssoc||regYes||regNo||borrowed.test(reduced)||/補助購買/.test(reduced)));
 const prev=follow?prior:{};
 const explicitGrant=/補助|核銷/.test(reduced);
 const uncertainGrant=!explicitGrant&&!follow&&isAssoc&&only&&close.test(reduced)&&wrong.test(reduced)&&pending.test(reduced)&&money.test(reduced);
 const hasAsset=asset.test(reduced.replace(/(?:個人|自己)(?:的)?財產/g,''));
 const asksLiability=/個人.{0,4}(?:賠|還|責任)|自掏(?:腰包|錢)|自己.{0,4}(?:賠|還)|誰.{0,5}負責/.test(reduced);
 const matchMixed=hasAsset&&money.test(reduced)||wrong.test(reduced)&&pending.test(reduced)||wrong.test(reduced)&&money.test(reduced);
 const matchExit=exit&&(matchMixed||hasAsset&&(borrowed.test(reduced)||pending.test(reduced))||asksLiability||/誰(?:接手|處理|負責|還|賠|扛)|縣府.{0,5}法院|清算人/.test(reduced)&&(/補助|核銷/.test(reduced)));
 if(!follow&&!uncertainGrant&&!(explicitGrant&&(matchExit||(only||close.test(reduced))&&matchMixed)))return null;
 const org=isCoop?'coop':isAssoc||regYes||regNo?'assoc':prev.org||null;
 const still=(re,k)=>re.test(reduced)||!!prev[k];
 const same=!prev.org||!org||prev.org===org;
 return {uncertainGrant,org,reg:org==='assoc'?(regNo?'no':regYes?'yes':same?prev.reg:null):null,
  mode:only?'project':exit?'exit':prev.mode||null, asset:hasAsset||!!prev.asset, borrowed:still(borrowed,'borrowed'),
  cash:still(money,'cash'), wrong:still(wrong,'wrong'), pending:still(pending,'pending'),
  bought:still(/(?:補助(?:款|有)?買|補助(?:款)?購(?:置|買)|補助設備|核定買|設備補助|原計畫.{0,7}買)/,'bought'),
  liable:asksLiability||still(/自己賠|賠嗎|賠錢|自己還|個人|自掏腰包|誰.{0,5}負責|保證|賠償|股金|代墊|自掏(?:錢|腰包)/,'liable'),
  limited:org==='coop'&&(/有限責任/.test(reduced)||same&&prev.limited), guarantee:still(/另(?:外|行)?簽.{0,5}保證|契約保證|保證人|背書/,'guarantee'),
  local:still(/屏東|縣府|縣政府/,'local')};
}
const countyRules={title:'屏東縣政府對民間團體補助經費作業要點第 7、8、8-1 點',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'};
// A verified Pingtung closeout branch: a member's private gift is not a second government grant.
function memberGiftCloseout(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>320||/公益勸募|勸募許可|公開募款|合作社|信用合作社|公會|基金會|解散|清算|高雄|臺北|台北|新北|臺中|台中|臺南|台南|臺東|台東|鄉公所|鎮公所/.test(t))return null;
 const gift=/(?:會員|會友).{0,12}(?:個別|自己|私下|捐|贊助).{0,10}(?:捐|贊助|拿來|給|一筆|的錢|有到)|(?:會員|會友)(?:個別|私下)?捐款/.test(t);
 const fix=prior?.memberGift===true&&/^(?:更正|補充|其實|剛才|那)/.test(t);
 const local=/屏東|縣府|縣政府/.test(t)||fix;
 const grant=/補助|縣府.{0,7}(?:核定|先撥|已撥|還沒撥|尚未撥|有沒有撥|是否撥)|公家的錢/.test(t);
 const stop=/停辦|取消|撤案|沒辦下去|沒辦完|只做到一半|不能繼續/.test(t);
 const clean=t.replace(/(?:不是|並非)(?:兩個|二個|不同)(?:機關|單位)(?:補助|補)?/g,'');
 if(!local||!grant||(!gift&&!fix)||(!stop&&!fix)||/另一個政府機關|兩個機關|改期|延期|改到下|繼續照辦|不是補助/.test(clean)||(!fix&&!/協會|社會團體|人民團體|本會|我們/.test(t)))return null;
 // Money words may follow one another while referring to different sources.
 // Only clauses explicitly about public funds can establish grant receipt.
 const clauses=t.split(/[，,、；;。！？?!：:]/).filter(Boolean);
 const publicClauses=clauses.filter(c=>{
  const publicAt=c.search(/縣(?:府|政府)|公家的錢|補助(?:款|經費)?/);
  const giftAt=c.search(/會員|會友|私捐|捐款|個別贊助/);
  return publicAt>=0&&(giftAt<0||publicAt<giftAt);
 }).map(c=>c.split(/(?:但|還有|另(?:有|外)?|以及|和)?(?:會員|會友|私捐|捐款|個別贊助)/)[0]);
 const ambiguous=/(?:不知道|不確定|還不知道|尚未確認|是否|有沒有|如果|假如)/;
 const clear=publicClauses.filter(c=>!ambiguous.test(c)&&!/(?:不是|並非|沒有說|以為).{0,10}(?:已入帳|已收到|已經入帳|已撥)/.test(c));
 const pending=clear.some(c=>/(?:尚未|未|還沒|沒有|沒)(?:撥(?:款|付)?|收到)(?!完|尾款)|一毛(?:錢)?都沒/.test(c)&&!/(?:尾款|後續|其他|其餘|部分|一半)|第[二三四234]期/.test(c));
 const paid=clear.some(c=>/(?:補助|縣(?:府|政府)|公家的錢).{0,14}(?:已經入帳|已入帳|已經有拿到|已收到|錢收到了|已經收到|先撥|已撥|撥了一部分)|(?:一部分|一筆)補助已收到/.test(c));
 const unknown=publicClauses.some(c=>ambiguous.test(c)&&/(?:撥|入帳|到帳|收到)/.test(c)&&!/(?:尾款|其餘|後續)/.test(c));
 const state=unknown||pending&&paid?'unknown':pending?'unpaid':paid?'paid':'unknown';
 const summary=state==='unpaid'?'沒有收到縣府補助，就沒有已撥款可繳回；不要拿已收到的會員私捐替代補助繳回。':state==='paid'?'已收到的縣府補助，依原機關指示結算；適用屏東縣通案要點時，未支用的補助餘款應繳回。會員個別捐款不因用途相同就一併繳給縣府。':'先不要把兩筆錢一起繳回。只有實際撥入的縣府補助才可能有應退餘款，會員個別捐款另依捐贈用途處理。';
 const steps=[
 ['先請原核定機關確認停辦與結案','保留核定函、匯款明細、停辦經過、實支憑證。依原機關指示核對可列支項目、應繳金額、方式和期限，先停止動支，不自行把縣府款留作下一案。'],
 ['會員私捐單獨處理','另列捐款實收、用途及支用明細。若捐款指定原活動，活動取消時先核對約定並向捐款人確認改作其他用途或退款，不當成第二筆公款。'],
 ['一筆支出不要重複列全額','兩種來源各自記帳；如原機關容許分攤，按實際金額註記各自負擔，合計不能超過支出；保留原憑證及分攤、退款紀錄。']
 ];
 const out={direct:true,category:'屏東縣補助｜停辦、退款與會員捐款',title:'縣府補助與會員私捐分開對帳',summary,steps,refs:[countyRules,law('社會團體財務處理辦法第5、20、21條','D0050097')],questionState:{focus:'compound'},memberGiftCloseoutContext:{memberGift:true},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(state==='unknown')return {...out,choiceHeading:'縣府補助實際有沒有入帳？',choices:[{label:'已收到全部或部分補助',question:'更正，縣府補助已經入帳'},{label:'縣府尚未撥款',question:'更正，縣府還沒撥款'}]};
 return out;
}
function unpaidCancellation(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const scoped=t.replace(/(?:不是|並非|不等於|沒有要|沒打算|不打算|不會|未|沒|不)(?:協會|團體|本會)?(?:要|辦|真的)?(?:解散|清算|停業|停止業務)(?:處分)?/g,'');
 if(!t||t.length>440||/公益勸募|企業贊助|保險金|貸款|補助爭取|家庭急難|租屋補助/.test(t)||/解散|清算/.test(scoped))return null;
 const outside=/高雄|臺北|台北|新北|臺中|台中|臺南|台南|桃園|花蓮|臺東|台東|澎湖|臺澎|金門|連江/.test(t);
 const hasGrant=/補助/.test(t);
 // Pingtung single-award cancellation: isolate payment assertions from guesses, negation and a second award.
 const sameCorrection=prior?.county===true&&prior?.unpaidCancellation===true&&/^(?:更正|我更正|其實|補充)/.test(t);
 const singleLocal=/屏東|縣府|縣政府/.test(t)||sameCorrection;
 const excluded=/兩(?:筆|案)|另(?:一)?(?:筆|案)|公所|其他機關|私捐|捐款|物資|個資|名冊|法院|會員大會|理監事|合作社|工會|公會|基金會|如果|假設|換題|另問|(?:不是|並非|沒有要|沒有|未)(?:停辦|取消)|改期|延期|只換教室|公司|報名費|下一(?:場|年|案)/;
 const cashSpeech=t.replace(/(?:不是說|並非|沒有說|不是)(?:縣府的)?(?:錢|款|補助款?)?(?:早就|已經|已)(?:拿到|收到|入帳|進帳)/g,'');
 const cancelled=/(?:活動|講座|研習)(?:還是|這次|已經|確定|決定|要|先|已)?(?:停辦|取消|喊停|不辦了|不做了)|(?:取消|停辦)(?:這次|這場|原訂的)?活動/.test(cashSpeech);
 const refundQuestion=/退(?:錢|款|給)|繳回|還錢|匯(?:錢)?回|退嗎/.test(t);
 const inferredGrant=/公文(?:准了|核准|核定)/.test(t)&&/領款收據|請款文件/.test(t);
 if(singleLocal&&!outside&&(hasGrant||inferredGrant)&&cancelled&&refundQuestion&&!excluded.test(t)&&(/協會|社會團體|人民團體/.test(t)||sameCorrection)){
  const unresolved=/(?:不清楚|還不知道|不知道|不確定|還沒確認)[^,。；]{0,23}(?:有沒有|是否|收到|撥入|入帳|進帳)/.test(cashSpeech);
  const partial=/尾款|分期|一半|部分|第[二三四234]期/.test(cashSpeech);
  const unpaid=/(?:還沒(?:有)?|尚未|未|沒(?:有)?)(?:進(?:協會)?帳(?:戶)?|入帳|到帳|撥(?:款)?|拿到|收到)|(?:一毛|一塊|分文)(?:錢)?都沒(?:拿到|收到|進帳)/.test(cashSpeech);
  const paid=/(?:補助款?|補助(?:款)?(?:已經|已)(?:經)?(?:全額|全部))(?:(?:確定|其實|已經|已|確實|有|都|全額|全部)){1,6}(?:入(?:到)?(?:協會)?帳(?:戶)?|到帳|進帳)|(?:已經|已)收到(?:縣府的)?補助/.test(cashSpeech);
  const noEligible=/(?:沒有|無)(?:任何)?(?:符合核銷的|可核銷的|可核支的|可認列的)(?:支出|費用)/.test(cashSpeech);
  const state=partial?null:unresolved||unpaid&&paid?'unknown':unpaid?'unpaid':paid?'paid':null;
  if(state){
   const summary=state==='unpaid'?'這筆補助尚未實收，沒有已撥款可繳回。活動停辦，先通知原核定機關。':state==='paid'?(noEligible?'補助已入帳且沒有可核銷的支出，先停止動支，依原核定機關通知辦理繳回實收款。':'補助已入帳，先停止動支，向原核定機關確認可核銷的實支與應繳回餘額。'):'先查：這筆補助實際有入帳嗎？核定不等於實收，不能直接叫協會繳錢。';
   const steps=[['把停辦及請款狀態一併告知原核定機關','備妥核定函、入帳或尚未撥款資料與實際支出。如已送領款收據或請款文件，也一併說明，依原機關指示撤案、補正或結案；未發生的支出不報。']];
   if(state==='paid')steps.push(['不自行保留或改用途','請原機關確認繳回的金額、方式與期限，不自行留給下年度或挪作其他活動。']);
   if(/場地|場租|租約|租金|訂金/.test(t))steps.push(['場地租約另外確認','補助未撥或活動取消，不等於租約自動解除。先查取消、改期及訂金條款，與場地方確認並保留書面紀錄；費用是否能核銷另問原核定機關。']);
   return {direct:true,guarded:true,isSingleUnpaidEvent:true,category:'活動補助｜停辦與實撥對帳',title:'先看補助是否真的入帳，再辦停辦或繳回',summary,steps,refs:[countyRules],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],unpaidCancellationContext:{unpaidCancellation:state==='unpaid',county:true}};
  }
 }

 const dual=t.match(/甲(?:案)?(?:是|為)[^。！？?!]{0,90}?[；;,，]乙(?:案)?(?:是|為)[^。！？?!]{0,65}/);
 if(dual&&/兩案|兩件|不同案|分開/.test(t)&&!/如果|假設|不確定/.test(dual[0])){
  const [a,b]=dual[0].split(/[；;,，](?=乙(?:案)?(?:是|為))/);
  if(b&&/(?:已撥|已收到|已入帳)/.test(a)&&!/(?:尚未撥|未收到|未入帳)/.test(a)&&/(?:餘款|剩錢|有剩|沒用完)/.test(a)&&/(?:尚未|還沒|未|從未)(?:實際)?(?:撥|領|收到|入帳)/.test(b)&&/取消|停辦|撤案/.test(b)){
   return {direct:true,guarded:true,category:'活動補助｜已撥與未撥兩案分開',title:'甲案核對實收與餘款；乙案未收款，沒有已領款可退',
    summary:'兩案分開。甲已收款且有剩餘，按甲的核定函辦結案；適用屏東縣通案要點第8點之一時，剩餘補助須繳回原核定機關。乙已取消且從未收到補助，沒有已領款可退，但要據實通知乙的原核定機關辦停辦或結案。',
    steps:[['甲案先依原核定函確認變更及核銷','不自行挪為設備或改到另一活動。若要改原核定用途、金額或科目，先通知並依核定單位要求取得核准。各來源的核定及實收、實際支出、自籌與餘款要分別列清楚；同一筆憑證不能兩邊各報全額，只有核定許可的分攤才可依各機關要求據實分列。'],
    ['乙案不填未發生的支出','停辦實況、是否曾請款、是否有任何實付費用，按自己的核定函向原核定機關說明；未發生費用不報，不把未執行資格或預算移到別的計畫。']],
    refs:[countyRules],notes:[],docs:[],laws:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
  }
 }
 const unknownPaid=/(?:不清楚|不知道|還不確定|還沒確認)(?:補助(?:款|費)?|縣府)?(?:有沒有|是否|究竟有沒有)(?:實際)?(?:撥|領|收到|進帳|匯)/.test(t);
 if(hasGrant&&/已(?:經)?核定|補助有核定|核定/.test(t)&&unknownPaid&&/還錢|退(?:款|錢)|繳回/.test(t)&&!/借款|不是同一案|兩案/.test(t)){
  return {direct:true,guarded:true,category:'活動補助｜先確認是否實際撥款',title:'核定不等於已領款，現在不能判定要退款',
   summary:'核定不等於已撥款。若完全沒有實收，就沒有已收的補助可繳回；若已收到，才依核定函確認實際支用、餘款及是否需辦理繳回。請先確認：這筆補助實際有入帳嗎？',
   steps:[['先找原核定機關','核對實際入帳及活動有無完成。若活動停辦，仍須據實通知原核定機關辦停辦或結案，未實際發生的費用不申報。若適用屏東縣通案要點第8點之一，剩餘款應予繳回。']],refs:[countyRules],notes:[],docs:[],laws:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
 }
 const noCancel=/(?:不是|並非|而非|並未|沒(?:有)?(?:要)?|未)(?:真的|要)?(?:停辦|取消|撤案|停課|停(?!止撥))|(?:不|不用|不必)(?:停辦|取消|撤案|停課)/g;
 const operative=scoped.replace(noCancel,'').replace(/取消費/g,'');
 const ends=/停辦|取消|撤案|不辦了|不能辦|不開課|活動.{0,7}沒辦|沒上課|課程.{0,4}沒辦|活動要停|課程不開|不再辦/.test(operative);
 const locationAlias=/(?:活動|課程|講座|研習).{0,8}(?:改|換)(?:上課)?教室|教室.{0,5}(?:改(?:到|成)?|換(?:到|成)?|移(?:到|往)?).{0,6}(?:隔壁|樓上|樓下|另一間|別間|旁邊)|(?:活動|課程|講座|研習).{0,8}改(?:晚|遲)|(?:改到|換到|搬到|移到)(?:隔壁|樓上|樓下)(?:的)?教室/;
 const announcesChange=/(?:活動|課程|講座|研習).{0,13}(?:延期|延到|推遲|改期|往後(?:挪|延)|延(?:一|兩|幾|半|[0-9]+)[天週個]|換(?:個|一間|到)?教室)|(?:只|僅)(?:是|要)?(?:換|調整|改)[^，。；！？]{0,8}(?:教室|上課日期|活動日期)|(?:活動|課程).{0,12}改到/.test(operative)||locationAlias.test(operative);
 const negative=/未撥(?:款|付)?|尚未撥(?:款|付)?|沒撥|沒有撥|未入帳|未收到.{0,7}補助|沒收到.{0,7}補助|未收補助|沒拿到.{0,5}補助|尚未(?:匯款|匯入|到帳)|還沒(?:有)?(?:匯款|匯入|入帳|到帳|打進來)|從沒(?:匯|撥)|沒(?:有)?匯錢|零(?:元)?入帳|(?:一毛|一塊|分文)(?:都)?(?:沒(?:有)?(?:進來|到帳|領到|收到)|未收到)|完全沒(?:撥款|匯款|入帳)/.test(t);
 const actual=/(?:已經|已|有|先)(?:撥|入帳|收到|領了|領到)(?:了)?(?:第?[一二三123]期|一半|部分|一部分|一些|部分補助|補助款)|(?:部分|一半|第?[一二123]期).{0,5}(?:已|先)(?:到帳|撥|入帳|收到)|(?:已經|已|先)撥(?:款|付)(?=$|[,、;。?!])|尚未撥完|未撥完|還沒撥完|只撥了|其餘未撥|尾款.{0,6}(?:未撥|沒撥)/.test(t);
 const continuing=prior?.unpaidCancellation&&/^(?:那|補充|更正|我更正|其實|剛才|剛剛|如果)/.test(t)&&!/換個問題|另問|換題|再問別的/.test(t)&&/補助|訂金|場地|發票|憑證|收據|尾款|取消費|結案|撤案/.test(t);
 const townshipReceived=/(?:鄉|鎮|市)?公所[^,。！?;、]{0,14}(?:另(?:外)?(?:給|核|撥)|那一?筆|一筆|補助|款)[^,。！?;、]{0,13}(?:已(?:經)?(?:領|到|撥|收|入帳|進來)|先(?:領|收|撥)|領了|款已到|已入帳)|公所另(?:外)?(?:核|給|撥)[^,。！?;、]{0,13}(?:領了|已到|已進來)/.test(t);
 const countySpeech=/縣(?:府|政府)(?:這|那)?(?:一)?(?:筆)?[^,。！?;、]{0,14}(?:還沒|還未|沒|尚未|未)(?:下來|撥下來|撥|到帳|進來|入帳)|縣(?:府|政府)[^,。！?;、]{0,11}(?:錢|款)[^,。！?;、]{0,7}(?:還沒|未|沒)(?:下|到|入|撥)/.test(t);
 const intermediary=/(?:只是|僅|只負責)(?:代收|代送|代轉報|轉報|轉撥)|不是.{0,3}(?:另案|第二筆)|同一筆.{0,6}(?:轉報|轉撥)/.test(t);
 const restated=prior?.dualReschedule&&/^(?:那|補充|再問|所以)/.test(t)&&/(?:公所|縣府|哪一筆|這筆)/.test(t)&&/場租|租金|教室|訂金|押金|講師|請領|核銷/.test(t)&&!/換題|另問|下一個問題|取消|撤案|沒辦|不是補助|不是兩筆|還沒核定|沒有領|未領/.test(t);
 const independent=restated||townshipReceived&&countySpeech&&!intermediary&&/協會|社區|團體|研習|講師|課程|活動/.test(t);
 const countyKnown=restated?prior.countyKnown:independent&&/縣(?:府|政府)[^,。！?;、]{0,8}(?:已(?:經)?核定|已(?:經)?核准|核了|核定|只核)(?![銷算])/.test(t.replace(/(?:還沒|沒有|尚未|未)(?:正式)?核(?:定|准)?/g,''));
 const grantContext=hasGrant||independent||/(?:縣府|縣政府).{0,8}(?:核定|核准|有核).{0,12}(?:尚未撥|未撥|沒撥|未入帳)/.test(t);
 const twoSources=/(?:公所|其他機關).{0,10}(?:另|核|給|有|補助|已領|已撥)/.test(t);
 const dataLeak=/(?:名冊|電話|個資|聯絡資料).{0,14}(?:外流|外洩|誤傳|轉給|轉寄|非會員|外人)|(?:不小心|誤).{0,10}(?:傳|寄|貼).{0,10}(?:名冊|電話|個資)/.test(t);
 // Recognize an explicit same-case correction without treating the earlier unpaid statement as current.
 const paidNow=/(?:補助(?:款)?|(?:這|那)筆款|款項|款)(?:其實|確實|都)?(?:已經|已|早就)(?:有)?(?:入(?:到)?(?:協會|本會|我們|團體)(?:的)?(?:帳戶|帳上)|入帳|到帳|撥入|匯入|打進來)|(?:已經|已|確定)(?:有)?收到(?:了)?(?:這筆|全筆|整筆|縣府的)?補助(?:款)?/.test(t);
 const conflicting=/(?:尾款|部分|一半|另筆|另一筆|另外一筆|公所|多筆|兩筆|分期|第一期|第二期|如果|還沒確認|不確定|不知道|退款已入帳|以為|誤認|(?:不是|並非|沒有說).{0,7}(?:已到帳|已入帳|已經入)|(?:已到帳|已入帳|已經入.{0,8}帳戶).{0,8}(?:不對|說錯|剛剛講錯))/.test(t);
 const correction=prior?.unpaidCancellation===true&&/^(?:補充|更正|其實|剛才|剛剛|我更正)/.test(t)&&!/換題|換個問題|另問|另外想問|不同案|不是同一筆/.test(t);
 const explicitStop=hasGrant&&ends&&/協會|社會團體|人民團體/.test(t);
 if(paidNow&&!conflicting&&!twoSources&&!outside&&!dataLeak&&!announcesChange&&(correction||explicitStop)&&!/合作社|基金會|公會|原訂還是照辦|仍會照辦|不是補助/.test(t)){
  const noSpent=/(?:未|尚未|還沒|沒有)(?:動用|使用|支用|支付|花)|一塊都沒花/.test(t);
  const refs=(prior?.county===true||/屏東|縣府|縣政府/.test(t))?[countyRules]:[];
  return {direct:true,category:'活動補助｜停止動支與繳回',title:'補助已入帳：停辦後不要自行留用或轉用',summary:noSpent?'你已更正補助款到帳且尚未動用，不是沒有款可退。先停止動支，持原核定函、入帳資料通知原核定機關，依其書面指示辦撤案及繳回。':'既然補助已入帳，先停止動支，向原核定機關確認撤案、實際可認列支出和應繳回餘款。不能當成仍未撥。',steps:[
    ['帶核定函及撥款資料找原承辦','列出核定文號、實際入帳與停辦原因，將已支用、已承諾或未支用的款項分開。若全筆未動用且無可認列支出，就依原機關通知按實際已收款辦繳回，請該機關確認金額、期限及帳務程序。'],
    ['不要把這筆留到明年或拿去補另一場','未先依原核定機關的書面決定辦妥變更，不自行跨年度保留、不挪給別的活動，也不混用其他補助或用未實際支出的憑證核銷。']
   ],refs,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],guarded:true,unpaidCancellationContext:{unpaidCancellation:false,county:refs.length>0}};
 }
 if(grantContext&&(negative||independent)&&(announcesChange||restated)&&!ends&&!dataLeak){
   const local=!outside&&(restated?prior.county:/屏東|縣府|縣政府/.test(t));
   const steps=[
    ['先向原核定機關確認怎麼變更','拿核定函和原計畫，寫明原訂及擬改的日期、教室或講師，並說明預算、通知和已經履約的情形。先請原補助承辦確認需書面同意、變更計畫或只需通知；未確認前不自行假定原核定可照用。'],
    ['已付或已簽的分開留證','保留場地訂金、付款證明、講師契約及改期往來，先確認能否轉到新日期、有無額外費用。可以對帳不等於可以核銷，不先拿原單據請領未執行的活動費，也不補造憑證。'],
    ['原通知已發而資訊有變，就補發更正','先告知參加者不要依原通知前往；新日期或地點確認後再補發，註明以哪版為準。只換上課教室，不等於團體地址遷移。']
   ];
   if(independent)steps.push(['縣府與公所的兩筆不要混算', '已領的公所款，向公所該案承辦確認是否要申請變更及能核銷的項目。'+(countyKnown?'縣府已核未撥，找縣府原核定承辦確認改案及請款；未到帳的款不是帳上餘款。':'「縣府款還沒下來」先分有無核定：有核定函就找縣府原承辦確認變更及請款；仍在審核就不要當成確定會撥。')+'同一活動符合不同方案，須分別列項目和金額，不重複申報同一筆支出；不自行抵扣兩邊款項。如果發現公所僅轉報同一案，以實際核定機關為準。']);
   else if(intermediary)steps.push(['公所僅代轉報不另外算一筆','這筆依核定函的發文機關辦理。既是縣府核定，問縣府原承辦要如何變更與請款；公所若是原送件窗口，可以確認轉送方式，但不把代轉當公所另撥。']);
   else if(twoSources)steps.push(['縣府與公所的兩筆不要混算','各看核定函與實際撥款，兩邊分別確認變更及核銷。縣府尚未撥不是已收餘款；公所已領的款按公所規定對帳，不自行抵扣或把同一筆支出重複核銷。']);
   return {direct:true,category:'活動補助｜日期及場地變更',title:'只是延期或換教室，先確認變更，不當作停辦',summary:independent?'不用把換教室或改期當成撤案。公所已領的那筆先找該公所承辦；縣府這筆另找縣府原窗口，依有無核定與實際撥款處理。兩邊分別確認，不挪用或重複核銷。':'是改辦理方式，不是撤案。先找原核定機關確認日期、教室及經費怎麼改；尚未撥款不代表可以直接照原案核銷，該筆確定未撥就沒有已收款可繳回。',steps,refs:local?[{title:'屏東縣政府對民間團體補助經費作業要點第 8 點（計畫執行及實支憑證）',source:countyRules.source}]:[],questionState:{focus:independent?'cross-grant-reschedule-two-sources':'compound'},...(independent?{unpaidCancellationContext:{dualReschedule:true,countyKnown,county:local}}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(!(hasGrant&&negative&&ends)&&!(continuing&&(actual||negative||/訂金|取消費|收據|發票/.test(t))))return null;
 if(actual&&!continuing)return null;
 const cost=/訂金|定金|押金|取消費|清潔費|違約金|場地費|場租|付款|先墊|自付|自墊|費用|印刷|發票|收據/.test(t)||!!prior?.hasCost&&continuing;
 const transfer=/下一(?:場|期|案|張計畫|份計畫)|下場|另外一場|另一(?:個|場)活動|新(?:的)?活動|新(?:的)?計畫|同一張.{0,5}(?:單據|發票)/.test(t);
 const attendeeRefund=/報名費.{0,7}(?:退|還)|(?:退|還|誤收).{0,5}報名費/.test(t);
 const recognized=hasGrant&&!outside||continuing&&!outside&&prior?.county!==false;
 const refs=recognized?[countyRules]:[];
 const result={direct:true,category:'活動補助｜停辦與結案',refs,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const steps=[
  ['先通知原核定機關，不把活動當已完成','用核定函文號，說明停辦原因、原活動日期、實際進度及是否已撥。請原承辦確認停辦、撤案或結案方式和須備文件。有領款收據或請款表已交，也一併說明並按指示更正。'],
  ...(cost?[['訂金或取消費另核，不從未收到的補助扣','保留契約、取消往來、付款證明及退款或應付款明細。確有發生不等於一定可用補助核銷，先請原機關按核定條件書面確認；沒有發生的費用不填報，也不把協會自付責任與補助混算。']]:[['沒有真實的支出不做核銷','先確認是否已對外承諾費用或有代墊。沒有發生的不造支出憑證；如有實付或應付，另依原核定條件處理。']]),
  ...(transfer?[['原單據先留，不自動轉給下一場','把原發票與退款證明留在原案備查。與原核定計畫無關的另一場活動，不直接拿同一張單據核銷。只有核定機關同意變更、且費用確實符合核定用途時，才按書面答覆辦，不重複報支。']]:[]),
  ...(attendeeRefund?[['報名費不是政府補助','另核對各筆實收與報名公告的退費條件，向受影響的報名人說明退款方式。誤收的款項應核對後退還，留退款及帳務紀錄；不要和未入帳的補助互相扣抵。']]:[]),
  ['只對實際已撥的款項核對餘額',recognized?'適用屏東縣通案要點時，第8點是實際支用及憑證核銷，第8-1點是補助經費有剩餘才繳回。未撥的錢不是已收餘款，不自行請領或扣抵。':'先分辨已收到的金額和未撥款，依原核定機關規定辦結；不要套用其他縣市的作法。']
 ];
 return {...result,title:actual?'已撥部分與還沒撥的尾款要分開':'補助未撥、活動停辦：沒有已收款可繳回',
   summary:actual?'既然已經收到一部分，先對帳：只就已撥款依原機關指示核對應退餘額，沒有收的尾款不繳回。不自行扣掉訂金或用未執行的項目請領。':'若確定還沒收到任何補助，沒有已撥款可繳回。先跟原核定單位辦停辦、撤案或結案，不自行開領款收據請領未執行的補助。',
   steps,guarded:true,isSingleUnpaidEvent:!actual&&!dataLeak,unpaidCancellationContext:{unpaidCancellation:!actual,hasCost:cost,county:recognized}};
}
function route(q,prior){
 if(prior?.uncertainGrant&&/^(?:確認|補充|更正|不是|其實|沒有)[^。！？]{0,20}(?:沒有政府補助|沒有補助|只用自籌|全是自籌|全額自籌|我們自己出|團體自籌)/.test(String(q??'').normalize('NFKC').replace(/\s/g,''))){
  return {direct:true,category:'活動結案',title:'自籌活動的帳要據實更正，不走補助核銷',summary:'沒有政府補助，就不要套用政府補助的繳回規則。把錯報的發票、已付款但尚未申報的費用和活動餘額分開列，保留原單據與更正紀錄，由團體財務經手人依內部授權核對。理事長不因職稱就要自己賠，仍要看有沒有個人造成的損害或另外的法律、契約義務。',refs:[law('社會團體財務處理辦法第5、20、21條','D0050097'),civil],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const s=parse(q,prior);if(!s)return null;
 if(s.uncertainGrant)return {direct:true,category:'活動結案',title:'先核對單據，別把活動結束當作團體解散',summary:'先保留發票與付款紀錄，分開列出誤報、已付款但未請領的支出和餘額。是否要繳回、向誰更正、理事長是否有個人責任，不能只看有沒有經手。',grantCloseoutContext:s,questionState:{focus:'compound'},choiceHeading:'這筆活動經費是哪一種？',choices:[{label:'有政府補助，團體繼續運作',question:'確認是政府補助，只結這筆補助案，不解散'},{label:'團體自籌，沒有政府補助',question:'確認沒有政府補助，團體自籌活動帳如何結算？'}],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const steps=[], refs=[county];const {mode,org,reg}=s;const exit=mode==='exit';
 steps.push(['補助剩款先對明細，不跟團體存款混算','把原核定、實際支出和撥款明細交原補助機關對帳。若適用屏東縣通案要點第8點之一，未支用的補助餘款要繳回；由承辦確認應繳金額、期限和方式。不自行把它留給下一案，也不是把團體銀行帳戶的所有餘額都繳回。']);
 if(s.wrong)steps.push(['錯報的單據要通報、留原件，再補正','先保留原憑證和報送紀錄，列出錯在什麼欄位、金額或是否重複，儘速向原補助機關說明，依指示更正及繳回不應領取的款項，不塗改或另找單據補數。屏東通案要點第10點對虛報、浮報及其他違規有追繳規定；不能只憑「報錯」就判定是故意。']);
 if(s.pending)steps.push(['核准但還沒請款，要看實支及核銷期限','列出符合核定用途、已實付但未請領的項目，備核定文件、領款收據、實支明細及原始憑證；符合計畫核銷條件才請領。若適用屏東通案要點第8點，計畫執行完畢後20日內辦核銷。超過期限立即問原機關可否補件；不能保證仍可領，也不要和要退的款自行相抵。']);
 if(s.asset&&s.bought)steps.push(['用補助款買的設備要看補助核定函','查核定函、財產清冊、所有權、用途、使用年限與移轉限制。適用屏東通案要點第8點的設備補助，核銷還應附納入團體財產的證明。未查清前先列冊保留，不自行分送、變賣或報廢；也不因計畫結束就假定一律要繳回。']);
 if(s.asset&&!s.bought&&!s.borrowed)steps.push(['物品先查來源和所有權','先列清冊、留核定函或借用單；向原機關核對是用補助買的還是借來，兩類處理不同，先不要移交或報廢。']);
 if(s.borrowed)steps.push(['向公所借來的設備另外清點歸還','核對借用單或契約，聯絡原出借單位安排點交，保留歸還證明。別把借用設備當團體自有或當成可用補助餘額。']);
 if(exit&&org==='coop'){
   refs.push(coop);
   steps.push(['合作社解散後，由清算人接手尚未了結的補助案','依合作社法第60、61條，沒有章程另定或社員大會另選時，由理事擔任；依法不能定清算人時才由法院選派。把餘款、憑證、設備、債權債務一併移交。由清算人向原補助機關核對個案，並向合作社主管機關辦理清算相關報告，法院選派者另依規定向法院呈報。無限制的剩餘財產也要等債務清償後才處理。']);
 }
 if(exit&&org==='assoc'){
   refs.push(assoc,civil);
   if(reg==='yes')steps.push(['社團法人解散有三個不同窗口','由有權的清算人向原補助機關（例如原核定的縣府單位）結案；另向原立案主管機關辦解散會務。理事長如果沒有清算人資格，應交付資料，不單憑原職稱代清算人辦理。民法第37、38條原則由董事擔任清算人，除非章程另定或總會另有決議，不能確定時由法院選任。依章程或總會決議解散時，董事依民法第42條於解散後15日內向法院報告，不是在縣府辦完補助核銷就算辦完。']);
   if(reg==='no')steps.push(['未辦法人登記的協會，按章程或大會決議交清算','會務輔導辦法第27條：依章程或會員（代表）大會決議；章程無規定或大會無法召開時，由理事長或章程所定代理人擔任，不能產生時由主管機關選任。由清算人聯絡原補助機關結案，並向團體主管機關確認申報；不套用已登記社團法人的法院解散登記。']);
 }
 if(mode==='project')steps.push(['只有補助案到期，就不走解散清算','以原受補助團體名義，由現在有權辦理的人帶核定函、撥款紀錄和清冊向原補助機關處理；已知錯報或疑似超期先聯絡，不必等全部單據整理好才通知。']);
 if(s.liable){
   if(org==='coop'&&!refs.includes(coop))refs.push(coop);
   if(!refs.includes(civil))refs.push(civil);
   steps.push(['團體退款和個人賠償是兩回事','不能只因擔任理事長、理事或曾經手，就認定要自己墊付或賠償。實際要看誰是受領人，及個人有無造成損害的違法行為、法律或契約義務。'+(s.limited?'有限責任合作社的社員以認購股額為其社員責任上限（合作社法第4條），已繳股金不等於可立即領回。':'')+(s.guarantee?' 另行簽的保證是不同的契約義務，請把保證文件和金額交由法律專業核對有效性與範圍，不因社員身分就推定無效。':'')]);
 }
 const out={direct:true,category:'補助結案與團體清算',title:mode==='project'?'只結補助案，不必辦團體解散':exit?'團體要解散，補助款項和物品先分類交接':'補助案結束，先把錢和物品分開處理',summary:mode==='project'?'團體會繼續運作。先找原補助承辦對帳；補助款剩多少、單據有沒有錯、設備是買的還是借的，分開確認。':exit?'補助機關的核銷和團體的清算是兩件事。已有權接手的人先保留憑證、點清錢和物品，不要先關帳戶或分財產。':'先向原補助機關核對實支、未用款和物品清冊。補助計畫結束，不代表團體也要解散。',steps,refs,grantCloseoutContext:s,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const choose=(choiceHeading,pairs)=>({...out,choiceHeading,choices:pairs.map(([label,question])=>({label,question:'確認'+question}))});
 if(!mode)return choose('這次是只結束補助案，還是團體也要解散？',[['只結束這筆補助','只結這筆補助案，不解散'],['團體也要解散','團體真的要解散']]);
 if(exit&&(!org||org==='assoc'&&!reg))return choose(org?'協會有向法院辦法人登記嗎？':'團體是哪一種？',[
  ['協會已辦法院法人登記','協會已辦法院法人登記'],['協會只有縣府立案','協會只有縣府立案'],...(!org?[['一般合作社','一般合作社']]:[])]);
 if(s.asset&&!s.bought&&!s.borrowed)return choose('這些物品是哪一種？',[['用補助購買的物品','物品是補助購買'],['向公所或機關借的物品','物品是向公所借用']]);
 return out;
}
if(typeof module==='object'&&module.exports)module.exports={route,unpaidCancellation,memberGiftCloseout};
else {root.verifiedGrantProjectCloseout=route;root.verifiedMemberGiftGrantCloseout=memberGiftCloseout;root.verifiedUnpaidGrantCancellation=unpaidCancellation;}
})(typeof window==='object'?window:globalThis);
