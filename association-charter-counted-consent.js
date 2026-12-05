(function(root){
'use strict';
const law=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>law('人民團體法第'+n+'條','D0050091',n);
const c=law('民法第53條：社團變更章程','B0000001',53);
const moi={title:'內政部：立案社團與社團法人修章',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'};
const court={title:'士林地方法院：社團法人章程變更登記',source:'https://sld.judicial.gov.tw/tw/dl-17945-2ea191c6617d42ee877d10f35a851306.html'};
const reps={title:'法務部法律字第11103502450號：社團法人會員代表制修章',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype1&id=FE357325&type=E'};
const org=/協會|社團法人|社會團體|人民團體/;
const newTopic=/^(?:換(?:個|一個)?(?:新)?(?:問題|題目)|另外問|不問這個了|再問另一個)/;
const out=/合作社|農會|漁會|公會|工會|財團法人|股東大會|管委會|分會|合併|分立|房貸|抵押|財產處分|除名|罷免|解散|補票|補簽|會後.{0,5}補|流會/;
const edit=/修章|修(?:改|正|訂)章程|(?:改|變更)章程|章程.{0,6}(?:變更|修改|修正)|改(?:變|一下|了|個)?(?:本會)?宗旨|(?:宗旨|章程).{0,5}改成/;
const procedural=/四分之三|三分之二|[34]分之[23]|[23]\/[34]|\d{1,7}(?:位|票|個|人|名)|書面|簽名|聯名|沒(?:有)?(?:召)?開(?:過)?(?:會員)?大會|沒有表決|法院變更|主管機關許可/;
const registration=/法院(?:的)?(?:法人)?登記|法人登記|社團法人|縣府.{0,3}立案|主管機關.{0,3}立案|有沒有.{0,6}登記/;
const negative=/還沒.{0,6}(?:法人)?登記|尚未.{0,6}(?:法人)?登記|未(?:辦|經|做|在|完成).{0,6}(?:法人)?登記|沒(?:有)?.{0,5}法人登記|只有.{0,8}立案|只(?:向|在)(?:縣府|主管機關|內政部)立案|僅.{0,5}立案|不是法院(?:的)?(?:法人)?登記|不是社團法人/;
const positive=/(?:已|有).{0,9}(?:法院(?:法人)?登記|法人登記|登記為(?:社團)?法人)|法院已登記|(?:^|[，,。；;、])(?:是|我們是)(?:已)?(?:在)?法院(?:辦妥)?(?:法人)?登記(?:的)?(?:普通|一般)?(?:協會|社會團體)|法院登記證書|(?:是|為|這個|我們)社團法人/;
const unknown=/不確定|不知道|不清楚|查不到|還要確認/;
function number(t,patterns){for(const p of patterns){const m=t.match(p);if(m)return +m[1];}return null;}
function readCounts(t){
 const total=number(t,[/(?:全體(?:會員|社員)?|應出席|會員總數|總共|共有|一共|大會(?=\d))[:：是共]?\s*(\d{1,7})\s*(?:位|個|人|名)/,/(\d{1,7})(?:位|名|個)?(?:正式)?(?:會員|社員)(?=中|[，,、。；;]|有|只|到|簽|來|$)/,/(?:全體|一共|共有|共|有|總共)(\d{1,7})(?:名|位|個|人)成員(?=[，,、。；;]|$)/,/(?:^|[，,、。；;]|(?:全[部體]|具表決權的|共有|總計))(?:(?:正式|有權)的?)?(?:會員|社員)(?:有|共|總數為|人數為)?[：:]?(\d{1,7})(?:個人|位|名|人)(?=中|有|[，,、。；;]|$)/]);
 const attended=number(t,[/(?:出席|到場|實到|來了?)[:：是有\s]*(\d{1,7})\s*(?:位|個|人|名)/,/(\d{1,7})\s*(?:位|名|人|個)(?:人|會員|社員)?\s*(?:有)?(?:出席(?!\d)|到場(?!\d)|到(?!期|\d)|來(?!了?\d)|與會|參加)/,/(?:^|[、，,；;：:]|(?:現場|實際))(\d{1,7})出席/]);
 const yes=number(t,[/(?:贊成|同意)(?:數|票數)?[:：是有\s]*(\d{1,7})\s*(?:票|位|個|人|名)/,/(\d{1,7})\s*(?:票|位|名|人|個)(?:人|會員|社員)?\s*(?:投)?(?:贊成|同意)/,/(?:修章|改章程)(?:這案|一案)?(?:只(?:拿|有|得)|拿到|獲得|得到|收到|有)(\d{1,7})票/]);
 const signed=number(t,[/(?:書面同意(?:者)?|聯署|連署|聯名|簽了|簽名(?:者)?)[:：是有\s]*(\d{1,7})\s*(?:位|個|人|名)/,/(\d{1,7})\s*(?:位|名|人|個)(?:人|會員|社員)?(?:都|都已|都有|有|已)?(?:(?:正式|有效)?書面|簽|聯名|連署|聯署)/]);
 return {total,attended,yes,signed};
}
const assumptions='以下只算修章門檻；還須核對有表決權的名冊、合法召集、實際出席與紀錄，不判定這場會議已有效。';
function charterMeetingRatio(raw,last){
 const input=String(raw||'').normalize('NFKC').replace(/\s+/g,'');if(!input||input.length>425)return null;
 const selected=input.match(/;櫃檯會費月份登記確認:(filed|member|representative)$/)?.[1];
 const t=input.replace(/;櫃檯會費月份登記確認:[a-z]+$/,'');
 const q=t.replace(/(?:並非|而非|不是|非)(?:(?:商業|工業)(?:同業)?公會|(?:一般|普通)?(?:工會|合作社|公會))(?:的)?(?=[，,。；;、]|一般|社團|是)/g,'');
 if(/合作社|公會|工會|農會|漁會|財團法人|基金會|管委會|會員代表大會|會員代表制|改選|罷免|解散|資產處分/.test(q))return null;
 const notVideo=/(?:不是|未採|沒有)(?:用|採)?視訊|是實體/.test(q);
 if(/視訊|直播|遠端|線上(?:會議|開會)/.test(q)&&!notVideo)return null;
 const correction=/^(?:更正|補充|其實|那|剛才)/.test(q)&&last?.mode==='charter-meeting-ratio'&&!/換一題|新問題|另問|改問|不是.{0,5}(?:修章|改章程)/.test(q);
 const filed=/(?:沒(?:有)?|還沒|還未|尚未|未曾|未)(?:在|向|到|去)?(?:法院)?(?:辦(?:理)?|完成)?(?:社團)?(?:法人)?登記|(?:只有|只是|只在|僅)(?:在)?(?:本縣|縣府|主管機關)?立案|不是社團法人/.test(q);
 const registered=!filed&&/(?:已|已經)(?:完成|辦妥|辦好|辦)法院(?:社團)?法人登記|(?:已(?:經)?|有|曾經)(?:在|向|到)?(?:法院)?(?:辦(?:理)?|完成)?(?:社團)?(?:法人)?登記|(?:法院)?登記為社團法人|已(?:是|成為)社團法人|(?:我們是|我們已有)社團法人/.test(q);
 const uncertain=/(?:不確定|還不清楚|不知道|還在找|尚待確認|待查|還在查|沒有把握|查不到).{0,16}(?:法人|法院|登記)|(?:法人|法院).{0,12}(?:還不清楚|還在查|尚待確認)/.test(q);
 const status=selected||(uncertain?'':filed?'filed':registered?'member':correction?last.status:'');
 const noFeeEdit=/(?:不是|不打算|不用|不想|不會)(?:要)?(?:修章|改章程)|只(?:是)?(?:催繳|延後寄|晚寄)通知|章程.{0,8}(?:沒(?:有)?寫|沒(?:有)?訂|未寫|未載).{0,10}(?:月|繳納方式)/.test(q);
 if(/^(?:更正[，,：:]?)?(?:不是|不打算|不用|不想)(?:要)?(?:修章|改章程)/.test(q))return null;
 const mon='(?:0?[1-9]|1[0-2]|[一二三四五六七八九十]{1,3})月';
 const feeDate=new RegExp('(?:年費|會費).{0,9}'+mon+'.{0,6}(?:繳|交|收)|(?:年費|會費).{0,9}(?:繳|交|收).{0,7}'+mon+'|'+mon+'.{0,6}(?:繳|交|收).{0,8}(?:年費|會費)').test(q);
 const dateEdit=new RegExp('(?:改(?:到|為|成)?|換到|調到|移到|挪到|延至|延到)'+mon).test(q);
 const feeMonthChange=/(?:改|變更|調整|挪|延後).{0,8}章程.{0,14}(?:會費.{0,7}月份|(?:繳|交).{0,4}會費.{0,4}月份)|章程.{0,13}(?:會費.{0,7}月份|(?:繳|交).{0,4}會費.{0,4}月份).{0,10}(?:要改|想改|調整|變更)/.test(q);
 const bylawFeeDate=!noFeeEdit&&(feeMonthChange||dateEdit&&/章程(?:上)?(?:說|是|寫|原本(?:明)?寫|原(?:來)?寫|載|規定|訂|明寫|明定|明列)/.test(q)&&feeDate);
 const followFeeDate=!noFeeEdit&&correction&&last.feeDate===true&&(last.uncertainFee===true||dateEdit||/(?:會員|這次|當天).{0,5}大會.{0,6}(?:同意|贊成|表決|[五六七八九]成)/.test(q));
 const direct=org.test(q)&&/會員大會|現場|開會|大會|當天/.test(q)&&(/修章|改章程|更改章程|修正章程|變更章程|章程.{0,6}(?:變更|修改|修正)|修章票/.test(q)||bylawFeeDate);
 if(!direct&&!correction||/全體(?:會員|社員)?.{0,10}(?:書面同意|書面簽名)/.test(q))return null;
 const m=q.match(/(?:同意|贊成)(?:者|率|比例|票數)?(?:只有|僅有|僅|才|為|是)?(\d{1,3}(?:\.\d+)?)%|(\d{1,3}(?:\.\d+)?)%(?:的人)?(?:同意|贊成)|(?:同意|贊成|現場投票|表決)(?:只有|僅有|僅|才|有|了)?([五六七八九5-9])成(?![〇零一二兩三四五六七八九點\d])|([五六七八九5-9])成(?:同意|贊成)/);
 const numeral={五:5,六:6,七:7,八:8,九:9};
 const verbal=q.match(/(?:同意|贊成)(?:者|率|比例|票數)?(?:改成|變成|是|為)?百分之(五十|六十|七十|八十|九十|一百)/);
 const perc={五十:50,六十:60,七十:70,八十:80,九十:90,一百:100};
 const ratio=m?(m[1]||m[2]?Number(m[1]||m[2]):10*(numeral[m[3]||m[4]]||Number(m[3]||m[4]))):(last?.uncertainFee===true&&followFeeDate&&verbal?perc[verbal[1]]:NaN);
 if(!Number.isFinite(ratio)||ratio<0||ratio>100)return null;
 const uncertainFee=(bylawFeeDate||followFeeDate)&&(uncertain||last?.uncertainFee===true);
 if(selected&&!uncertainFee)return null;
 if((!status||status==='representative')&&!uncertainFee)return null;
 if((uncertain&&!selected||status==='representative')&&uncertainFee){
   const insufficient=ratio*3<200;
   const summary=status==='representative'?'您選的是社團法人、會員代表制；不能直接把全體會員大會的四分之三換算成代表席次。請向原主管機關及原登記法院核對。':insufficient?'章程明訂的繳費月份有變，就是修章。如果 '+ratio+'% 是這次有效出席者的贊成比例，即使還不確定法人登記，也低於一般協會三分之二和法人全體會員大會四分之三；不要把修章當成已通過。':'章程明訂繳費月份，移動月份也是修章。僅主管機關立案的一般協會，開會同意門檻為出席者三分之二；已辦法院登記且採全體會員大會，為出席者四分之三。請先核對身分及有效出席，不只憑 '+ratio+'% 判定已通過。';
   const choices=(!insufficient&&!selected)?[['只有主管機關立案','filed'],['法院已登記，採全體會員大會','member'],['法院已登記，採會員代表制','representative']].map(([label,key])=>({label,question:String(raw)+'；櫃檯會費月份登記確認:'+key})):[];
   return {direct:true,category:'協會｜章程繳費月份與表決',title:status==='representative'?'會員代表制的門檻須另核對':'改章程的繳費月份，先對照兩種表決門檻',summary,steps:[
      ['原章程先照用','變更章程明訂的繳費月份，即使費用不變，也不是一般行政改期。請核對章程、召集、具表決權的人數、實際出席和比例分母。'],
      ['開會紀錄和章程變更要分開','會員大會紀錄仍應據實記載，閉會後30日內報主管機關備查；未通過的修章案，不以已通過送件。章程依法異動後另依人民團體法第54條辦理。'],
      ['先看證書再走適用程序','縣府立案與法院法人登記不同。書面同意不等於會後拿簽名補入本次票數；法人全體社員的法定書面方式，要以確認身分及適用程序為前提。']
   ],refs:[p(27),p(54),c,law('社會團體財務處理辦法第14條','D0050097',14),law('人民團體會務輔導辦法第12條','D0020094',12),...(status==='representative'?[reps]:[])],questionState:{focus:'cross-association-charter-fee-month'},charterConsentContext:{mode:'charter-meeting-ratio',status,feeDate:true,uncertainFee:true},...((choices.length&&status!=='representative')?{choiceHeading:'請確認是否已在法院完成法人登記',choices}:{})};
 }
 const corp=status==='member', pass=corp?ratio>=75:ratio*3>=200;
 const poorEvidence=/沒(?:有)?(?:保留|留)簽到|沒有簽到|代(?:理)?(?:了)?(?:兩|二|2|三|3)(?:位|個|人)|一人代.{0,4}(?:兩|二|2|三|3)|一個人代.{0,4}(?:兩|二|2|三|3)/.test(q);
 const summary=pass?(poorEvidence?'不能先認定修章通過。你說有重複代理或沒有保留簽到；應重新核對有效出席和票數，而不是只憑 '+ratio+'% 送件。':'如果 '+ratio+'% 是有效出席者的贊成比例，同意票數值上達門檻；還要確認是否合法召集及全體會員有效出席過半。'):'如果 '+ratio+'% 是有效出席者的贊成比例，未達'+(corp?'四分之三':'三分之二')+'，不能把這次修章記成已通過；章程寫普通過半也不能降低法定門檻。';
 const steps=[
 ...((bylawFeeDate||followFeeDate)?[['章程已寫繳費月份，改月份也是修章','社會團體財務處理辦法第14條規定，入會費及常年會費的標準與繳納方式應訂在章程。你說原月份已寫入章程，改成新月份就是修改條文；會費金額不變也一樣。決議未通過前，不以提案中的新月份取代原章程。']]:[]),
 ['先用有效的出席與票數核對','確認合法召集、該案有效出席過半及有效表決。不能親到的會員可書面委託同一團體的其他合資格會員，受託會員一人最多代理一人。若簽到或票數不足以證明，先保留現有原件查清，不自行補造或逕稱達標。'],
 ['會後簽名或群組同意不是這場的票','這場沒投的票不能會後補入。'+(corp?'民法第53條的全體社員三分之二以上書面同意是另一個依法辦理的途徑；分母是全體，不是出席的人，不能將會議同意票與事後簽名湊在一起。':'只有立案的協會，不能用會後簽名取代合法會員大會的修章決議。')],
 ['紀錄據實；未通過不以已通過送件','會員大會紀錄仍依會務輔導辦法第12條據實記載，閉會後30日內報原主管機關備查。合法修章後，另於30日內報主管機關核備。'+(corp?'受設立許可的社團法人另須主管機關許可，再依法向原登記法院辦理章程變更；收件不等於許可。':'沒有法院法人登記，不辦社團法人章程變更登記。')]
 ];
 return {direct:true,category:'協會｜會員大會修章和票數',title:corp?'法人修章：出席者四分之三，先排除不實出席與票數':'只有立案：現場修章要出席者三分之二同意',summary,steps,
 refs:[p(27),p(42),p(54),law('人民團體會務輔導辦法第12條','D0020094',12),...((bylawFeeDate||followFeeDate)?[law('社會團體財務處理辦法第14條','D0050097',14)]:[]),...(corp?[c,court]:[])],questionState:{focus:(bylawFeeDate||followFeeDate)?'cross-association-charter-fee-month':'association-charter-meeting-ratio'},charterConsentContext:{mode:'charter-meeting-ratio',status,feeDate:bylawFeeDate||followFeeDate},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q,last){
 const clean=String(q||'').normalize('NFKC').trim(); if(!clean||clean.length>250)return null;
 const match=clean.match(/[;；]櫃檯修章身分確認:(filed|member|representative)$/);
 const t=(match?clean.slice(0,match.index):clean).replace(/\s/g,'').replace(/(?:而非|並非|不是)(?:商業同業|工業同業|職業)?公會(?=$|[，,。；;、:：?!？！]|是)/g,'');
 const follow=!!(last&&!newTopic.test(t)&&/^(?:更正|補充|剛才|那|如果改|其實|不是法院(?:的)?(?:法人)?登記)/.test(t)&&procedural.test(t)&&(edit.test(t)||registration.test(t)||/書面同意|同一版|同個修正案|這個修正案/.test(t))&&!/換個題目|另一個協會/.test(t));
 if(out.test(t)||/牴觸|衝突|新制未核准|搬會址|遷址/.test(t)||(!follow&&!((org.test(t)||unknown.test(t)&&registration.test(t)&&/會員|社員/.test(t))&&edit.test(t)&&procedural.test(t))))return null;
 if(!follow&&!registration.test(t)&&!/四分之三|書面|簽名|聯名|改(?:變)?宗旨.{0,20}三分之二/.test(t))return null;
 const now=readCounts(t), recent=follow?last:{};
 const total=now.total??recent.total??null;
 // Reuse attendance only for an explicitly referenced same meeting with a corrected registration.
 // A new meeting or a written-consent follow-up must supply its own tally.
 const sameMeeting=follow&&registration.test(t)&&/同一場|同一個會議|這一場|剛才(?:那場|修章|的修章)/.test(t)&&!/書面|連署|聯署|另開|重開|另一次/.test(t);
 const attended=now.attended??(sameMeeting?recent.attended:null), signed=now.signed;
 const bare= sameMeeting ? number(t,[/(?:^|[，,、。；;]|修章)(\d{1,7})票(?=還|夠|是否|這|[，,、。；;？?]|$)/]) : null;
 const yes=now.yes??bare??(sameMeeting?recent.yes:null);
 const rep=/會員代表(?:大會|制)|代表大會/.test(t);
 let status=match?.[1]||(unknown.test(t)&&registration.test(t)?'':negative.test(t)?'filed':(positive.test(t)||/社團法人/.test(t)&&org.test(t)&&!/如果是|是?不是|還是/.test(t))?(rep?'representative':'member'):follow?recent.status:'');
 if(!match&&rep&&status==='member')status='representative';
 const written=/書面|簽名|聯名|連署|聯署|沒(?:有)?(?:召)?開(?:過)?(?:會員)?大會|沒開會/.test(t);
 const refs=[p(27),p(54),moi],steps=[];
 let summary='先確認是不是在法院完成社團法人登記。縣府立案與法院登記不同，這會改變修章門檻。';
 const goodTotal=Number.isInteger(total)&&total>0;
 const bad=total===0||(goodTotal&&((attended!==null&&attended>total)||(signed!==null&&signed>total)))||(attended!==null&&yes!==null&&yes>attended);
 if(status==='representative'){
   summary='已辦法院登記又採會員代表制，先向原主管機關和法院確認適用方式；不要用全體會員門檻直接換算成代表席次。';
   steps.push(['先核對代表制與修章程序','民法沒有會員代表制的專門規定。法務部函涉及人民團體法第28條與民法第53條如何適用；不能只憑目前票數判定。']);
   refs.push(c,p(28),reps,court);
 }else if(status==='filed'||status==='member'){
   const asCorp=status==='member';
   summary=asCorp?'已在法院登記且採全體會員大會：過半數出席、出席者四分之三同意，或採全體會員三分之二書面同意。':'只有主管機關立案：一般要經會員（會員代表）大會過半數出席、出席至少三分之二同意，不以會前聯名代替大會。';
   if(/宗旨/.test(t)){steps.push(['改宗旨就是修章','宗旨是章程必載項目；宗旨改變如果可能涉及團體性質、業務或主管機關，先洽原立案主管機關，不認定可自動轉換。']);refs.push(p(12));}
   if(bad){steps.push(['先核對人數','目前數字彼此不相容。請確認全體有表決權人數、實際出席、贊成人數或有效書面同意，不按不一致的數字作判斷。']);}
   else if(!written&&attended!==null){
     const minAtt=goodTotal?Math.floor(total/2)+1:null, minYes=Math.ceil(attended*(asCorp?3/4:2/3));
     if(attended>0)steps.push(['用你提供的人數試算',(minAtt!==null?'全體 '+total+' 人，至少 '+minAtt+' 人出席；實到 '+attended+' 人，'+(attended>=minAtt?'達出席門檻。':'未達出席門檻，不能決議。'):'實到 '+attended+' 人；未提供全體人數，還不能確認是否過半。')+' 按 '+attended+' 人計算，至少 '+minYes+' 票同意'+(yes!==null?'；你說 '+yes+' 票，'+(yes>=minYes?'達同意票門檻。':'未達同意票門檻。'):'。')+' '+assumptions]);
   }
   if(!written&&/群組|留言|事後回覆|後來回覆/.test(t)){
     steps.push(['缺席者的事後留言不能補進本次票數','只以本次合法出席及有效投票計算。'+(asCorp?'若要另走全體會員書面同意，須獨立核對同意同版內容及有效書面證明'+(goodTotal?'，全體 '+total+' 人，至少 '+Math.ceil(total*2/3)+' 人。':'；分母為全體，不是出席者。'):'只有立案的協會不以群組留言取代會員大會。')]);
   }
   if(/紀錄|記錄|幾日內|何時送|什麼時候送/.test(t)){
     steps.push(['會議紀錄照實另行報備','如實記錄有效出席、同意票數與異議；會員（代表）大會紀錄在閉會後30日內報原主管機關備查。未通過不得填為通過。']);
     refs.push(law('人民團體會務輔導辦法第12條','D0020094',12));
   }
   if(asCorp){
     if(written)steps.push(['書面同意是獨立的修章方式',(!bad&&goodTotal?'全體 '+total+' 人，至少要 '+Math.ceil(total*2/3)+' 人書面同意'+(signed!==null?'；若 '+signed+' 份都有效，'+(signed>=Math.ceil(total*2/3)?'達門檻。':'仍不足。'):'。'):'分母是全體會員，不是出席者。')+' 每份須能確認是有資格的會員同意同一版完整修正，不是簽到、只簽同意開會，或用事後簽名補舊票；未見實際文件，不能確認效力。']);
     steps.push(['先找原主管機關，再向原登記法院辦理','達門檻後，章程異動依人民團體法第54條於30日內向原主管機關辦理；受設立許可的社團，依民法第53條第2項須另確認主管機關對變更的許可。再按原登記法院要求辦章程變更登記，主管機關收件不等於許可，也不等於法院已登記。書面方式的證明文件請遞件前向主管機關及原登記法院核對。']);
     refs.push(c,court);
   }else{
     if(written)steps.push(['有簽名也不能直接當修章','先依章程、召集通知與議程提出修章案，經合法大會表決。不要把聯名、簽到或未開會的名單當修章決議。']);
     steps.push(['決議後報原主管機關','依《人民團體法》第54條，章程異動於30日內報原立案主管機關核備。事涉另有法定核准項目則另辦，不用向法院辦章程變更登記，除非已有法院法人登記。']);
   }
 }else{
   steps.push(['先看證書及開會制度','請確認是只有縣府或內政部立案，還是也有法院的法人登記證書；如果已登記，請再看是全體會員大會還是會員代表大會。不要在聊天貼會員名冊或簽名。']);
   refs.push(c);
 }
 return {direct:true,category:'協會｜修章表決與書面同意',title:status==='representative'?'社團法人代表制修章：先確認適用門檻':status==='filed'?'只有立案：修章應由大會表決':status==='member'?'社團法人修章：分開算會議與書面同意':'先確認法院法人登記，再算修章門檻',
 summary,steps,refs,questionState:{focus:'cross-association-charter-counted-consent'},charterConsentContext:{status,total,attended,yes},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(!status?{choiceHeading:'你們是哪一種情況？',choices:[['filed','只有主管機關立案'],['member','已辦法院登記，採全體會員大會'],['representative','已辦法院登記，採會員代表大會']].map(([value,label])=>({label,question:(match?t:clean)+'；櫃檯修章身分確認:'+value}))}:{})};
}

// Do not mix the meeting and written thresholds for a known member-based legal entity.
function combinedCharterConsent(raw){
 const rawText=String(raw??'').trim();
 const input=rawText.normalize('NFKC').replace(/\s/g,'');
 const choiceSuffix=/補充:我們(只有主管機關立案|已辦法院法人登記),採全體會員大會。$/;
 const selected=input.match(choiceSuffix)?.[1];
 const t=input.replace(choiceSuffix,'');
 if(!t||t.length>360||/會員代表|合作社|公會|工會|財團法人|股東|管委會|農會|漁會|基金會|(?:不是|不用|不問|不想)(?:要)?(?:改章程|修章)/.test(t))return null;
 if(!edit.test(t)||!/大會|出席|現場|到場|當天.{0,6}(?:投|表決)|會中/.test(t)||!/群組|LINE|書面|補簽|連署|聯署|事後.{0,5}簽/i.test(t)||!/加在一起|加起來|合併|合算|混算|湊|算一起|一起算|相加|補(?:足|夠|票|一票)|併入|算進|投票加(?:上)?書面/.test(t))return null;
 const filed=/(?:尚未|還沒|還未|未曾|沒有|未辦).{0,12}(?:法院(?:法人)?登記|法院辦|法人登記|登記為社團法人)|(?:只有|僅有|僅)(?:縣府|主管機關|內政部)立案|不是社團法人/.test(t);
 const uncertain=/(?:不知道|不確定|不清楚|尚待確認).{0,12}(?:法院|法人|登記)/.test(t);
 const registered=/(?:已|已經|有)(?:向|在|到)?(?:法院)?(?:辦(?:理|好|妥)?|完成)?(?:法院)?(?:社團)?法人登記|(?:已|已經)(?:經法院)?登記(?:的|為)社團法人|法院(?:的)?(?:社團)?法人登記(?:已|已經)(?:辦好|辦妥|辦完|完成)|(?:我們|本會)是社團法人|(?:已經|已|有)在法院登記/.test(t);
 const status=selected?(selected.startsWith('只有')?'filed':'member'):uncertain?'':filed?'filed':registered?'member':'';
 const action={label:'聯絡承辦',view:'contact',sub:''};
 const state={focus:'cross-association-charter-vote-checked'};
 if(status!=='member'){
  return {direct:true,guarded:true,category:'協會｜修章表決與書面同意',title:'大會表決不能用會後留言補票',summary:status==='filed'?'不能混算。只有主管機關立案的協會，要由合法召開的會員大會表決，事後留言或連署不能補成出席票。':'先不要把缺席者的會後留言或簽名加進大會票數。兩種登記身分的修章門檻不同。',steps:status==='filed'?[['依會員大會實際出席與表決計算','依人民團體法第27條，全體有表決權會員過半數出席，出席會員三分之二以上同意。照實記出席與票數，不把未通過的案子報為通過。'],['修章達門檻再向主管機關辦理','章程異動依法在30日內報原立案主管機關核備；僅立案不辦法院章程變更登記。']]:[['先確認有沒有法院的法人登記','只有縣府或內政部立案，不等於有法院法人登記。若採會員代表制，先核對章程與主管機關口徑，不要直接換算。']],refs:status==='filed'?[p(27),p(54)]:[p(27),c],actions:[action],questionState:state,...(!status?{choiceHeading:'你們是只有立案，還是已辦法院法人登記？',choices:[{label:'只有主管機關立案（全體會員大會）',question:rawText+' 補充：我們只有主管機關立案，採全體會員大會。'},{label:'已辦法院法人登記（全體會員大會）',question:rawText+' 補充：我們已辦法院法人登記，採全體會員大會。'}]}:{})};
 }
 const steps=[
  ['先把兩套門檻分開','會員大會要全體有表決權會員過半數出席，出席會員四分之三以上同意；只說「過半」還不能認定修章已通過。獨立採書面方式時，要全體會員三分之二以上書面同意，不能把未到場會員的事後同意加進會議票數。'],
  ['群組留言先留作紀錄','不能只憑群組留言認定是有效出席、有效會議表決，或已符合書面同意。要走獨立書面方式，先確認同意人資格、能否驗證本人、是否明確同意同一版修正，以及主管機關與登記法院可接受的文件。'],
  ...(/理事會.{0,5}通知|通知.{0,6}理事會/.test(t)?[['核對到底通知召開哪一種會議','如果通知只載召開理事會、未依法通知召開會員大會，不能直接把理事會當會員大會採認。若是由理事會決定發出正確的會員大會通知，則要看通知的會議名稱、召集程序及送達，不因發通知的是理事會就無效。']]:[]),
  ['先確認原主管機關，再向原登記法院辦理','先保留通知、議程、簽到、表決紀錄及章程修正對照表，確認已依法通過才辦章程異動。依人民團體法第54條於30日內向原主管機關辦理；原經許可設立者，章程變更另須原主管機關許可，再向原登記法院辦變更登記。']];
 return {direct:true,guarded:true,category:'協會｜修章表決與書面同意',title:'現場表決和事後留言不能合併算修章票',summary:'不能混算。已完成法院登記的社團法人，現場表決和全體會員的獨立書面同意是兩條路，要分別達到各自的門檻。',steps,refs:[c,p(54),court],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-association-charter-vote-checked'}};
}

// Interpret the facts separately from writing a response. Explicit uncertainty
// is never treated as "not registered", and a closed topic does not borrow facts.
const voteOption=/[;；]櫃檯查明修章身分:(filed|member|representative)$/;
function planCharterIdentity(t,prior,chosen){
 const unknownRe=/(?:不確定|不知道|不清楚).{0,12}(?:登記|法人)|(?:登記|法人).{0,9}(?:不確定|還在查|還沒查到)|(?:有沒有|是否有)(?:辦過)?(?:法院)?(?:社團)?法人登記/;
 const filedRe=/(?:還沒|尚未|未曾|未|沒有)(?:辦(?:理)?|向|去|在|完成){0,4}(?:法院)?(?:社團)?法人登記|(?:尚未|還沒)登記(?:為)?(?:社團)?法人|只(?:有|是)?(?:在)?(?:縣府|內政部|主管機關)?立案|僅(?:有)?(?:縣府|主管機關)?立案|(?:不是|並非)法院(?:發|核發|開)(?:給|的)?[、,。;]?(?:而)?是(?:縣府|主管機關)(?:發的)?立案證書/;
 const registeredRe=/(?:已(?:經)?|有)(?:在|向|到|去)?(?:法院)?(?:辦(?:理|了)?|完成|辦好|辦妥)?(?:法院)?(?:社團)?法人登記|(?:已(?:經)?)(?:辦|是|成為|登記(?:為|成))社團法人|(?:我們|本會|協會)是社團法人|法院(?:已|早已)?登記(?:的|為|成)?社團法人|已在法院登記的社團法人|已(?:經)?辦(?:理|妥)?法院社團法人(?=[、,。;]|$)|法院(?:已|早已)?登記的(?:一般|普通)?(?:協會|社會團體)|(?:已)?(?:有|取得|拿到|領到)法院(?:發|核發|開給)(?:的)?(?:社團)?法人(?:登記)?證書/;
 const negatedFiled=/(?:不是|並非|而非|並不只是|不只是|不只)(?:只(?:有|是)?|僅(?:有)?)?(?:在)?(?:縣府|內政部|主管機關)?立案/g;
 const narrow=t.replace(negatedFiled,'');
 const history=/(?:原本|之前|以前|先前|起初).{0,28}(?:不確定|不知道|不清楚|只有|僅有)/.test(narrow);
 const verified=narrow.split(/剛(?:剛)?(?:查過|查到|確認|核對)|現在(?:確認|查到)|查了才知道|查完確認|目前(?=已|確定)|現在(?=已)/).slice(1).join('');
 // A clear verification of current status overrides a stated past uncertainty;
 // a vague "只立案" denial alone never proves someone has a court certificate.
 if(history&&verified&&!unknownRe.test(verified)){
  if(filedRe.test(verified))return 'filed';
  if(registeredRe.test(verified))return 'member';
 }
 if(unknownRe.test(narrow))return chosen||'unknown';
 const filed=filedRe.test(narrow);
 // Do not let an affirmative-looking substring inside a denial change it.
 const pos=narrow.replace(/(?:還沒|尚未|未曾|未|沒有|並未)(?:辦(?:理)?|向|去|在|完成){0,4}(?:法院)?(?:社團)?法人登記/g,'');
 const asserted=pos.replace(/(?:不是|並非|未|沒有|沒)(?:說|拿到|取得|有)?法院(?:發|核發|開給)(?:的)?(?:社團)?法人(?:登記)?證書/g,'').replace(/(?:不是|並非|而非|非)(?:在)?法院(?:已|早已)?登記的(?:一般|普通)?(?:協會|社會團體)/g,'');
 const registered=registeredRe.test(asserted);
 if(filed&&registered)return chosen||'unknown';
 if(filed)return 'filed';
 if(registered)return 'member';
 if(narrow!==t)return chosen||'unknown';
 return prior||'';
}

// Explicit vote data must keep a charter amendment from being routed as an address enquiry.
// The meeting headcount and signatures on the written resolution are different facts.
function charterProxyAndWritten(raw,last){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>340||/合作社|公會|工會|股東|財團法人|會員代表(?:制|大會)|理事會|監事會|視訊|改選|解散|除名|會址|會費|罷免|(?:不是|不問|不想)(?:要)?(?:修章|改章程)/.test(t))return null;
 const prior=last?.charterProxyFacts;
 const same=prior&&/^更正[,、:：]?(?:同一場(?:大會)?|剛才那場(?:大會)?|這一場大會)[,、:：]/.test(t)&&!/另開|另問|換題|重開/.test(t)&&!/[0-9０-９]|(?:[一二兩三四五六七八九十百千]+)(?:張|份|票|名|人|位)/.test(t);
 const identity=t.replace(/(?:已(?:經)?)(?:取得|拿到)法院(?:社團)?法人登記(?=[,、;。]|$)|(?:後來|現在|早已)在法院(?:有)?登記成(?:社團)?法人/g,'已在法院完成法人登記');
 const status=planCharterIdentity(identity,null,null);
 if(status!=='member'&&status!=='filed')return null;
 const nums='(\\d{1,5}|[〇零一二兩三四五六七八九十百千]{1,7})';
 const number=(...clauses)=>{
   for(const x of clauses){
     const m=t.match(new RegExp(x.replace('@',nums)));
     if(!m)continue;
     if(/^\d+$/.test(m[1]))return +m[1];
     const v={〇:0,零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};
     if(!/[十百千]/.test(m[1]))return Number([...m[1]].map(y=>v[y]).join(''));
     let n=0,pending=null;for(const y of m[1]){if(u[y]){n+=(pending??1)*u[y];pending=null;}else pending=v[y];}return n+(pending??0);
   }
   return null;
 };
 if(!same&&(!org.test(t)||!edit.test(t)||!/委託/.test(t)||!/同意書|協議書|另用書面|書面同意|書面和大會/.test(t)))return null;
 const total=number('(?:名冊(?:共|上有)?|應到|應出席|會員總數|全體(?:會員)?|共有|總共)@(?:位|名|人|[、,;]|(?=親到|實到|親自))','@(?:位|名|人)?(?:正式)?會員(?=[、,;。])')??(same?prior.total:null);
 const present=number('(?:親自到場|親自到|親自出席|親到|親身到場|實到|本人到場)(?:有|共|為|是)?@(?:位|名|人|[、,;。]|(?=另|加))')??(same?prior.present:null);
 const yes=number('(?:修章(?:案)?|改章程)(?:只有|只拿到|拿到|獲得|才有|有|得|[:：])?@票','(?:贊成|同意)(?:有|才|只有|票數)?@票','@票(?:贊成|同意)')??(same?prior.yes:null);
 const signed=number('@(?:份|張)(?:有效)?(?:書面)?(?:同意書|修章同意|協議書)','(?:有效)?書面同意(?:有|共)?@(?:人|位|份)')??(same?prior.signed:null);
 const indicated=number('@(?:張|份)(?:已確認|已核對|有效|合法|合格|沒重複|沒有重複|未重複|書面){0,4}(?:的)?委託(?:書)?');
 if(!total||present===null||yes===null||!same&&indicated===null)return null;
 const proxySegment=t.match(/[^,、;。！？?]*委託[^,、;。！？?]*/)?.[0]??'';
 const verified=!/(?:但|只是|而且|不過)(?:這些?|兩份|兩張|那份)?(?:委託(?:書)?)?(?:有效性|效力|合格性|是否有效|是否合格|是否合法)(?:仍|還|也)?(?:不確定|不清楚|未核對|尚未確認|待確認)/.test(t)&&/(?:有效|合法|合格|已確認|已核對)/.test(proxySegment)&&!/未(?:確認|核對)|尚未|可疑|待(?:確認|核對)|不知道|不確定|不一定|不是有效|非有效|不合格|(?<!沒|不|無|未)重複|同一人/.test(proxySegment)&&
   (indicated===1||/不同(?:人|會員|的會員)|各由一位|各由不同|各一名|分別由/.test(proxySegment));
 const proxy=same?prior.proxy:verified?indicated:null;
 const corp=status==='member',threshold=Math.floor(total/2)+1,neededWritten=Math.ceil(total*2/3);
 const n=proxy===null?null:present+proxy,need=n===null?null:Math.ceil(n*(corp?3/4:2/3));
 const valid=n!==null&&n<=total&&present<=total&&proxy<=present&&yes<=n;
 let summary;
 if(present>total||n!==null&&!valid)summary='提供的人數或票數不相容，先核對名冊、本人出席、代理與票數，不認定通過。';
 else if(n===null)summary='本人到場 '+present+' 人；先核對開會當時哪些委託有效，每位受託會員至多代理一人。全體 '+total+' 人至少 '+threshold+' 人有效出席，暫不能用 '+yes+' 票判定修章通過。';
 else if(n<threshold)summary='有效出席 '+n+' 人，未達至少 '+threshold+' 人，這次不能決議修章，即使有 '+yes+' 票也不能報成通過。';
 else summary='有效出席 '+n+' 人（本人 '+present+' 人、有效委託 '+proxy+' 人），達 '+threshold+' 人的出席門檻。修章至少 '+need+' 票，'+yes+' 票'+(yes>=need?'達同意票門檻；仍需核對召集、章程及表決紀錄。':'不足，不能報成已通過。');
 const refs=[p(42),p(54),corp?c:p(27)];
 const steps=[
   ['會中投票和事後補票不能混算','只能據實記錄當時合法的出席和票數，不能把同意書加進原票數，也不能事後在群組補大會票。'],
   corp?['書面同意是另一條路','全體 '+total+' 人至少要 '+neededWritten+' 人就同一版修正內容有效書面同意。'+(signed!==null?'你提到 '+signed+' 份，'+(signed>total?'份數超過會員人數，先查有無重複或不具資格。':signed<neededWritten?'即使都有效也不足。':'數量上達門檻，仍須核對身分、內容與文件效力。'):'')+' 不能把現場的 '+yes+' 票加進這個書面數。']:
   ['僅主管機關立案','依法由會員大會表決，不用民法第53條的書面方式代替。'],
   ['先核實通過，再辦章程異動','未達門檻先不要送為通過。依法變更後，於30日內報原主管機關核備。'+(corp?'原經許可設立者，另依民法第53條確認原主管機關的變更許可，再依原登記法院規定辦變更登記。':'未在法院登記，不用辦法院章程變更登記。')]
 ];
 if(/手機|電話|名冊.{0,8}(?:寄|貼|公開|傳)|群組.{0,8}名冊/.test(t)){
   steps.push(['不要直接寄出含手機的完整名冊','如只為通知決議，可寄不含聯絡資料的摘要；確有核對名冊必要時，先確認法定依據、特定目的與必要範圍，並只提供給有權閱覽者。']);
   refs.push(law('個人資料保護法第20條','I0050021',20));
 }
 return {direct:true,category:'協會｜修章、委託與書面同意',title:'修章分開算：大會有效出席、同意票與書面同意',summary,steps,refs,charterVoteContext:{charterProxyFacts:{total,present,yes,signed,proxy}},questionState:{focus:'cross-association-charter-vote-checked'}};
}

// With an unverified court registration, share the conditional arithmetic
// before asking one question. Never combine the votes with a separate written tally.
function charterUnknownStatus(raw,last){
 const norm=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const selected=norm.match(voteOption)?.[1],t=norm.replace(voteOption,'');
 const prior=last?.unknownCharterCounts;
 if(!t||t.length>300||/公會|合作社|工會|董事會|理事會|監事會|視訊|股東|財團法人|除名|罷免|解散|委託|(?:不是|不問|不想)(?:要)?(?:修章|改章程)/.test(t))return null;
 const same=prior&&/^(?:更正|補充|查到了|我查到了|剛查到|剛確認)[,、。:]/.test(t)&&!/另開|另問|換題|重開|另外|[0-9]|(?:[一二兩三四五六七八九十百千]+)(?:張|份|票|名|人|位)/.test(t)&&/同一場|剛才那場|同一份章程|剛才的協會/.test(t);
 const uncertain=/(?:不確定|不知道|不清楚|忘了).{0,10}(?:法院|法人)(?:登記|證書)|(?:法院|法人)(?:登記|證書).{0,6}(?:不確定|待確認|還沒查到)/.test(t);
 const found=same?planCharterIdentity(t,null,null):null;
 const status=same?found:selected||'unknown';
 if(same&&(!['filed','member'].includes(found)||found==='member'&&!/全體會員大會/.test(t)))return null;
 if(!same&&(!org.test(t)||!uncertain||!/(?:修章|改章程|修改章程|這份章程|章程.{0,6}(?:變更|修改|修正))/.test(t)||!/書面同意|同意書|同意.{0,4}書面|連署|書面簽名/.test(t)))return null;
 const qty=(...patterns)=>{for(const pattern of patterns){const m=t.match(pattern);if(m)return Number(m[1]);}return null;};
 const total=same?prior.total:qty(/(?:全體(?:會員|社員)?|應到|應出席|會員總數|總共|共有)(?:是|共|有)?(\d{1,6})(?:人|位|名|[,。;、]|$)/,/(\d{1,6})(?:個|位|名|人)?(?:有表決權)?會員(?=[,、;。]|$)/);
 const counted=same?prior.counted:qty(/(?:出席|到場|實到)(?:有|共|是|為)?(\d{1,6})(?:人|位|名|[,。;、]|$)/,/(\d{1,6})(?:人|位|名)(?:有效)?出席/);
 const yes=same?prior.yes:qty(/(?:贊成|同意)(?:票數|有|共|是)?(\d{1,6})(?:票|人|位|名|[,。;、]|$)/,/(\d{1,6})(?:票|人|位|名)(?:會員)?(?:贊成|同意)/);
 const signed=same?prior.signed:qty(/書面同意(?:有|共)?(\d{1,6})(?:份|張|人|位)/,/(\d{1,6})(?:份|張)(?:正式|有效)?(?:書面)?(?:同意書|連署)/);
 if(!total||counted===null||yes===null||signed===null)return null;
 const baseRefs=[p(27),c,p(54),moi];
 const answer={direct:true,category:'協會｜查明登記前先算修章票',title:'修章票先分開算，再確認法院登記',questionState:{focus:'cross-association-charter-vote-checked'},refs:baseRefs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],charterVoteContext:{unknownCharterCounts:{total,counted,yes,signed}}};
 if(counted>total||yes>counted||signed>total)return {...answer,summary:'票數或份數與名冊人數不符，請先核對是否重複、有無表決權及是否為同一案，不先判定通過。',steps:[]};
 const qu=Math.floor(total/2)+1,f=Math.ceil(counted*2/3),m=Math.ceil(counted*3/4),w=Math.ceil(total*2/3);
 const quorum='全體 '+total+' 人至少 '+qu+' 人出席。若 '+counted+' 人都是有效出席，'+(counted>=qu?'已達出席門檻。':'未達出席門檻，本次大會不能決議修章。');
 const countText=n=>'至少 '+n+' 票同意。你說 '+yes+' 票，'+(counted<qu?'不論票數，都不能補足出席。':yes<n?'票數不足。':'票數達門檻，仍須核對召集、表決程序及章程。');
 const written=['已登記法人另有獨立書面方式','全體 '+total+' 人至少 '+w+' 人對同一版修章有效書面同意；'+signed+' 份'+(signed<w?'即使全部有效仍不足。':'數量上達門檻，仍要核對資格及同意書效力。')+' 不把書面同意或事後留言加進大會的 '+yes+' 票。'];
 const filed=['只有主管機關立案','開會修章依人民團體法第27條，採出席者三分之二。'+countText(f)+' 這類協會不用民法第53條的書面程序，也不須辦法院章程變更登記。'];
 const member=['已登記、採全體會員大會','依民法第53條，開會修章採出席者四分之三。'+countText(m)];
 const steps=status==='filed'?[filed]:status==='member'?[member,written]:status==='representative'?[
  ['已登記且採會員代表制','不要把全體會員同意門檻直接換成代表席次。請向原主管機關與法院核對適用規定及通知、表決、書面文件。'],
  ['不補舊票','會後另收的同意不補進原大會表決。']
 ]:[filed,member,written];
 steps.push(['先確認依法通過，再辦章程異動',status==='filed'?'章程依法異動後30日內報原主管機關核備；未通過照實記錄。':'先向原主管機關確認核備及適用的變更許可；已在法院登記者，再依原法院規定辦變更登記。不把未通過的決議當成已通過送件。']);
 return {...answer,summary:status==='representative'?'你已確認是會員代表制，不能直接用全體會員大會的算式判定。':quorum+(status==='unknown'?' 不把兩種票加在一起；修章門檻要看有沒有法院登記。':''),steps,...(status==='representative'?{refs:[...baseRefs,reps]}:{}),...(status==='unknown'?{choiceHeading:'你們的法院登記和大會是哪一種？',choices:[['filed','只有主管機關立案'],['member','已辦法院登記，採全體會員大會'],['representative','已辦法院登記，採會員代表大會']].map(([i,label])=>({label,question:t+'；櫃檯查明修章身分:'+i}))}:{})};
}

function charterAmendmentVoteCheck(q,last){
 const unknownStatus=charterUnknownStatus(q,last);if(unknownStatus)return unknownStatus;
 if(last?.unknownCharterCounts)last=null;
 const separate=charterProxyAndWritten(q,last);if(separate)return separate;
 if(last?.charterProxyFacts)last=null;
 const written=root.verifiedAssociationCharterWrittenAfterQuorum?.(q);if(written?.writtenVoteCounts)return written;
 const combined=combinedCharterConsent(q);if(combined)return combined;
 const normalized=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const chosen=normalized.match(voteOption)?.[1];
 const t=normalized.replace(voteOption,'').replace(/(?:並非|而非|不是|非)(?:普通|一般|信用)?合作社(?=[、,。;]|$)/g,'').replace(/(?:而非|並非|不是)(?:商業同業|工業同業|職業)?公會(?=$|[，,。；;、:：?!？！]|是)/g,'');
 const follow=last&&/^(?:更正|補充|剛才說錯|前面說錯)/.test(t)&&/法人|法院|立案|出席|到場|實到|(?:今天|當天|本次|這次)(?:只|才|僅)?(?:來|到)|贊成|同意|票/.test(t)&&!/換一題|另問|新問題|不問這個|不是.{0,6}(?:會員大會|改章程|修章)/.test(t);
 const shortMeeting=org.test(t)&&!/(?:理事會|監事會|理監事聯席)/.test(t)&&/(?:\d{1,6}|[一二兩三四五六七八九十百千零〇]{1,8})(?:個人|人|位|名|個)(?:有效|實際|有)?(?:出席|到場|到會|與會|到(?=[、,。;]|$))/.test(t);
 const meeting=shortMeeting||/會員大會|會員總會|會議出席|[0-9一二兩三四五六七八九十百千][位名人個](?:有效|實際)?(?:會員|社員)(?:有)?(?:出席|到場|到會|來了?|到(?=[、,。;]|$))|(?:全部|全體|總共|共有|一共|全會|大會|會員).{0,17}(?:到場|出席|[人位名][、，,]?到(?=[一二兩三四五六七八九十百千\d]|[、，,。]|$))/.test(t);
 const change=/修章|改章程|變更章程|章程(?:變更|修正|修改)|修(?:改|正|訂)章程|改章(?=並|跟|和|及|[，,、。]|$)/.test(t);
 if(!t||t.length>340||/合作社|公會|工會|農會|漁會|財團法人|管委會|代表(?:制|大會)|解散|罷免|股東/.test(t)||!follow&&(!meeting||!change))return null;
 if(/(?:不是|不用|不問|不想|不打算|沒有|沒)(?:要)?(?:修章|改章程)|會後補票|視訊|線上|直播|書面|連署|聯署/.test(t))return null;
 const status=planCharterIdentity(t,follow?last.status:null,chosen);
 if(!status||status==='unknown'&&!/社團|協會|人民團體|社會團體/.test(t)&&!follow)return null;
 const corp=status==='member';
 const count='(?:\\d{1,6}|[一二兩三四五六七八九十百千零〇]{1,8})';
 const unit='(?:個人|人|位|名|個|票)';
 function value(x){
  if(/^\d+$/.test(x))return Number(x);
  const n={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};
  let v=0,d=0;if(!/[十百千]/.test(x))return Number([...x].map(c=>n[c]).join(''));
  for(const ch of x){if(ch in u){v+=(d||1)*u[ch];d=0;}else d=n[ch];}
  return v+d;
 }
 // Drop only stale counts explicitly paired with a new count of the same
 // type. Retain total and votes when the resident corrects attendance alone.
 function takeNewest(role,text){
  const label='(?:'+role+')';
  const fact='(?:'+count+unit+'(?:實際|真正|有效)?'+label+'|'+label+'(?:是|有|為|共)?'+count+unit+')';
  const old='(?:不是|並非|原本(?:以為|記得|說)|剛才(?:以為|說)|先前(?:以為|說))';
  const next='(?:而是|是|其實(?:是)?|實際(?:是)?|改成|更正為|才知道(?:是)?|才發現(?:是)?)';
  return text.replace(new RegExp(old+'('+fact+')(?=[、,。;]?[^、,。;]{0,14}'+next+'('+fact+'))','g'),'');
 }
 let tally=t;
 tally=takeNewest('出席|到場|實到|到會|與會',tally);
 tally=takeNewest('同意|贊成',tally);
 const take=(...patterns)=>{for(const p of patterns){const m=tally.match(new RegExp(p));if(m)return value(m[1]);}return null;};
 const sep='(?=[、,。;]|$)';
 const total=take('(?:全體|一共|共有|共|有|總共)('+count+')'+unit+'成員(?=[、,。;]|$)','(?:全部|全體(?:會員|社員)?|有效應到|應到|應出席|共有|一共|總數|總共|全會|(?:個人|正式)會員|會員(?:有|共))(?:仍是|還是|為|是)?('+count+')'+unit,'('+count+')'+unit+'(?:有效)?(?:會員|社員)(?=[、,。;]|$|中有)','('+count+')'+unit+'(?:有|中有?)(?='+count+unit+'(?:實際)?(?:出席|到場|到會|來|到(?!期)))')??(follow?last.total:null);
 const attended=take('(?:出席|到場|實到|到會)(?:共|有|是|為|人數)?[：:]?('+count+')'+unit,'(?:[、,;]|^)(?:到|來了?)('+count+')'+unit,'(?:會員大會|會員總會|今天|當天|本次|這次)(?:共|有|實際|只|才|僅)?(?:到|來了?)('+count+')'+unit,'(?:全會|全體|總共|一共|共有)'+count+unit+'(?:中有?)?(?:到|來了?)('+count+')'+unit,'('+count+')'+unit+'(?:有效|實際)?(?:會員|社員)?(?:有效|實際|有)?(?:出席|到場|到會|與會|來了?|到'+sep+')','(?:[、,;]|^)(?:出席|到場|到會|到)[：:]?('+count+')'+sep)??(follow?last.attended:null);
 // When the speaker gives a separately labelled ballot count, do not
 // mistake the preceding attendance ('出席60人贊成修章40票') for consent.
 const explicitYes=take('(?<![不未非])(?:同意|贊成)(?:這次|本案|這案)?(?:修章(?:案)?|改章程|修改章程|變更章程)?(?:的)?(?:有|為|共|僅|只有|拿到|得到|票數|票合計)?[：:]?('+count+')票','('+count+')票(?:是|都)?(?:同意|贊成)');
 const yes=explicitYes??take('('+count+')'+unit+'(?:投票|投贊成票|都|才|是|投)?(?:同意|贊成)','(?:同意|贊成)(?:有|僅|只有|票數|者)?[：:]?('+count+')'+unit,'('+count+')票(?:要)?(?:改章程|修章|改章|修改章程)')??(follow?last.yes:null);
 const fraction=t.match(/(?:出席(?:者|的人|會員)?(?:中|裡)?(?:有|只有)?)([二三四五六七八九\d])分之([一二三四五六七八九\d])(?:都|才)?(?:同意|贊成)/);
 const fractionN=fraction?value(fraction[2]):null,fractionD=fraction?value(fraction[1]):null;
 const minYes=attended===null?null:Math.ceil(attended*(corp?3/4:2/3)), minPresent=total===null?null:Math.floor(total/2)+1;
 if(yes===null&&!fraction||attended===null&&!fraction||/大概|約莫|約有|只是估|不確定.{0,12}(?:出席|同意|贊成)/.test(t))return null;
 const invalid=total===0||attended===0||yes!==null&&attended!==null&&yes>attended||total!==null&&attended!==null&&attended>total||fraction&&(fractionN>fractionD||fractionD<=0);
 if(status==='unknown'||status==='representative'){
  if(attended===null||yes===null)return null;
  const memberMin=Math.ceil(attended*3/4),filedMin=Math.ceil(attended*2/3);
  const show=(min)=>yes>=min?'達同意票門檻':'同意票不足';
  let summary='還不能只用一個門檻判定。先查協會有沒有法院發的法人登記證書，以及今天是不是全體會員大會。';
  if(status==='representative')summary='已辦法院法人登記但採會員代表制，不直接用全體會員大會的門檻換算。先向主管機關與原登記法院核對章程、代表制與議事程序。';
  else if(invalid)summary='提供的出席或同意數字不相容，請先核對紀錄。';
  const steps=status==='representative'||invalid?[]:[
   ['只有主管機關立案','如果 '+attended+' 人是有效出席，至少 '+filedMin+' 人同意；你提供 '+yes+' 人，'+show(filedMin)+'。'],
   ['已在法院登記、採全體會員大會','如果 '+attended+' 人是有效出席，至少 '+memberMin+' 人同意；你提供 '+yes+' 人，'+show(memberMin)+'。'],
   ['兩種都還要看成會','應先確認全體有表決權會員過半數出席，且計票、召集與章程程序有效；這裡只先比較同意票。']
  ];
  const choices=status==='unknown'&&!invalid?[['filed','只有主管機關立案'],['member','已在法院登記、採全體會員大會'],['representative','已在法院登記、採會員代表大會']].map(([id,label])=>({label,question:t+'；櫃檯查明修章身分:'+id})):[];
  return {direct:true,category:'協會｜修章表決',title:'先看法人登記，再採用對的修章門檻',summary,steps,refs:status==='representative'?[c,reps]:[p(27),c],choiceHeading:'目前是哪一種情況？',choices,charterVoteContext:{status,total,attended,yes},questionState:{focus:'cross-association-charter-vote-checked'}};
 }
 const mentionedRepeat=/(?:兩|二|2)(?:張|份|名|位|人)(?:委託書?|代理)?[^、,。;]{0,12}(?:同一人|同一個人|一個人)(?:拿|代理|代投|受託|收)|(?:同一人|同一個人|一個人)[^、,。;]{0,10}(?:拿了?|代投|受託|代理)[^、,。;]{0,9}(?:兩|二|2)(?:張|份|人|位|名)/.test(t)&&/代理|委託|代投/.test(t);
 const validatedProxy=/(?:已|確認).{0,8}(?:剔除|排除|扣掉|扣除).{0,12}(?:無效委託|重複委託|無效代理)/.test(t);
 const repeatedProxy=!validatedProxy&&(mentionedRepeat||!!(follow&&last.repeatedProxy));
 const lowAttendance=minPresent!==null&&attended!==null&&attended<minPresent;
 const lowYes=yes!==null&&minYes!==null?yes<minYes:fraction?(corp?fractionN*4<fractionD*3:fractionN*3<fractionD*2):false;
 const lawName=corp?'民法第53條':'人民團體法第27條', rule=corp?'出席會員四分之三以上同意':'出席會員三分之二以上同意';
 const received=invalid?'你提供的出席與同意數字不相容，先核對簽到和表決紀錄。':repeatedProxy?'同一位會員最多代理一人。先查申報的出席與贊成票是否已把不合規的委託排除；不能直接用這組數字判定修章通過。':lowAttendance||lowYes?'這組出席或同意沒有達標，不能把修章報成已通過。'+(minYes!==null&&yes!==null&&lowYes?' '+attended+' 人出席，至少 '+minYes+' 人同意，你提供 '+yes+' 人。':''):'依你提供的數字，'+(lowAttendance?'出席不足。':'同意比例達門檻。'+(minYes!==null&&yes!==null?' '+attended+' 人出席，至少 '+minYes+' 人同意，你提供 '+yes+' 人。':''))+(minPresent===null||attended===null?'還需確認全體與有效出席數是否過半。':'仍要確認召集、章程與實際票數無誤。');
 const address=/(?:搬|移|改|換|變更).{0,9}(?:地址|會址|門牌)|另一個門牌|銀行|印鑑|稅籍/.test(t)||(follow&&last.address);
 const steps=[...(repeatedProxy?[['先重新核對有效出席和有效票','先點清誰親自出席、哪一份委託算有效，以及無效委託是否已算進贊成票。一人不能代理兩位；不要假設兩張都算、都不算，或假設被剔除的票原本投贊成。再用核實後的兩個數字重算。']]:[]),['核對會員大會門檻',lawName+'：全體有表決權會員過半數出席，'+rule+'。'+(minPresent!==null&&attended!==null?'全體 '+total+' 人至少 '+minPresent+' 人出席；你說 '+attended+' 人。':'')],...(corp?[['法人的書面同意是另一條路','民法第53條另允許全體會員三分之二以上書面同意；不能把該分母或額外簽名加進本次會議票數。']]:[]),...(/會費|入會費/.test(t)?[['會費和修章分開看','會費若寫在此次未通過的章程條款，先不按新條款收取。若另有獨立會費議案，核有效章程、該議案的合法決議與主管機關核備，不用這次修章票數代替。']]:[]),...(address?[['修章票數和銀行、稅籍分開','章程內的會址若有更動，先確認本案是否已依法通過並取得主管機關要求的文件；只收到收文號不等於核備或許可。'+(corp?'需要辦法院變更登記的，不以收文號代替法人登記資料。':'僅立案且未在法院登記，沒有這項法院變更登記程序。')+' 銀行印鑑、帳戶及稅籍變更由各受理機關按個案和所需文件辦理，不因送件就當成已可辦。']]:[]),['會議紀錄仍須照實','記下出席和票數，不把未通過的修章案送成已通過。章程已依法變更時，再按人民團體法第54條辦理；已有法院登記者另核主管機關許可及法院變更登記。']];
 return {direct:true,category:'協會｜修章表決',title:'章程是否通過：按登記身分、有效出席及同意人數計算',summary:received,steps,charterVoteContext:{status,total,attended,yes,address,repeatedProxy},refs:[corp?c:p(27),p(54),...(repeatedProxy?[p(42)]:[]),...(/會費/.test(t)?[p(33)]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-association-charter-vote-checked'}};
}

// Narrow route for filed-only charter agenda questions; a revised count
// replaces only the fact explicitly being corrected in the same meeting.
function filedCharterAgendaTally(question,last){
 const t=String(question??'').normalize('NFKC').replace(/\s+/g,'').replace(/賛/g,'贊');
 if(!t||t.length>335||/合作社|公會|工會|農會|漁會|財團法人|代表(?:大會|制)|書面同意|補票|視訊|罷免|解散|除名|財產處分|普通(?:議|提)案/.test(t))return null;
 const reset=/^(?:換|另)(?:一個|個|一)?(?:題|問題|問)|另一場|不同(?:場|團體)/.test(t);
 const prior=!reset&&last?.filedCharterAgenda===true&&/^(?:更正|補充|剛剛|其實)/.test(t)?last:null;
 const filed=/只有(?:向)?(?:縣府|主管機關)立案|僅(?:向)?(?:縣府|主管機關)立案|就(?:向)?縣府立案|(?:沒|未|尚未|還沒)(?:有|辦理|辦|向|在|到|去|完成)*?(?:法院)?(?:法人)?登記|不是法院(?:登記的)?(?:社團)?法人/.test(t);
 const positiveScope=t.replace(/(?:沒|未|尚未|還沒)(?:有|辦理|辦|向|在|到|去|完成)*?(?:法院)?(?:法人)?登記|不是法院(?:登記的)?(?:社團)?法人/g,'');
 if(/不確定.{0,10}(?:法院|法人)|(?:已|有)(?:在|向|辦|完成|經|辦妥){0,6}(?:法院(?:社團)?法人登記|法人登記)|法院已登記|(?:改成|是)(?:已經|已)(?:在|向)?法院登記/.test(positiveScope))return null;
 const charter=/修章|換章程|(?:改|修改|修正|變更)章程|章程(?:修正|修改|變更)/.test(t);
 const floor=/臨時(?:動議|提案|提出|提章程)|(?:通知|議程).{0,20}(?:沒寫|未列|沒有列|不列|有寫|已列|送達)/.test(t);
 const correctionVote=/(?:更正|補充).{0,12}(?:贊成|同意|票數)|投(?:了)?[\d零一二兩三四五六七八九十百]+票/.test(t);
 if((!filed&&!prior)||(!prior&&!/協會|社會團體|人民團體/.test(t))||(!charter&&!prior)||(!floor&&!correctionVote&&!/換章程|不是法院(?:登記的)?(?:社團)?法人/.test(t)))return null;
 if(/不是(?:要)?(?:修章|改章程|會員大會)/.test(t)||/理事會|監事會/.test(t))return null;
 const N='([0-9]{1,6}|[零〇一二兩三四五六七八九十百千]{1,8})',U='(?:人|個|位|名)';
 const val=s=>{
  if(!s)return null;if(/^\d+$/.test(s))return Number(s);
  const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};
  if(!/[十百千]/.test(s))return Number(Array.from(s,c=>d[c]).join(''));
  let n=0,x=0;for(const c of s){if(u[c]){n+=(x||1)*u[c];x=0;}else x=d[c];}return n+x;
 };
 const num=(a)=>{for(const p of a){const m=t.match(new RegExp(p));if(m)return val(m[1]);}return null;};
 const all=num(['(?:應到|應出席|總共|全體|共計|一共)'+N+U,N+U+'(?:有效|合資格)?會員(?:中|有表決權|[,。;]|$)',N+U+'應到','會員'+N+U])??prior?.total??null;
 const here=num(['(?:實到|實際出席|出席|大會來(?:了)?)'+N+U,N+U+'(?:出席|實到|到場|到(?=[,。;]|$))'])??prior?.attended??null;
 const corrected=num(['(?:贊成|同意|票數)(?:票數)?不是'+N.replace('(','(?:')+'票[,、;]?(?:而)?是'+N+'票']);
 const ballots=corrected??num(['(?:修章|章程修改|章程修正|改章程)(?:案)?'+N+'票','(?:贊成|同意)(?:票數)?(?:是|改為|只有|有)?'+N+'票',N+'(?:票|張)(?:同意|贊成)(?:票)?',N+U+'(?:有|都)?(?:贊成|同意|說好)'])??prior?.yes??null;
 if(![all,here,ballots].every(Number.isSafeInteger)||all<1||here<0||ballots<0||here>all||ballots>here)return null;
 const minAttendance=Math.floor(all/2)+1,minYes=Math.ceil(here*2/3);
 const summary='有表決權 '+all+' 人，至少 '+minAttendance+' 人有效出席；本次 '+here+' 人'+(here>=minAttendance?'達出席門檻。':'不足，無法作成修章決議。')+'修章須至少 '+minYes+' 票同意；'+ballots+' 票'+(ballots>=minYes&&here>=minAttendance?'達票數門檻，但還要核對大會召集及實際表決程序。':'未達有效決議所需條件，不能記成已通過。');
 const steps=[];
 if(floor&&!/(?:原本|通知).{0,10}(?:就有寫|已列入|原有載明)/.test(t))steps.push(['臨時動議可以提出，但不是提了就通過','依內政部函釋，章程修正案未列在已發出的大會通知，也可於依法召集的會員大會以臨時動議提出並表決。適用同一表決門檻；若會前補寄議案或修正對照，不等於改變原開會通知日期。依法核對原通知、大會議事及實際表決。']);
 steps.push(['大會紀錄照實，與修章核備分開','大會紀錄記載實際出缺席、提案及表決結果，閉會後30日內報原主管機關備查。章程確已依法變更，另依人民團體法第54條於30日內報核備；未通過不要當已變更送件。']);
 return {direct:true,guarded:true,category:'協會｜修章表決與紀錄',title:'只有行政立案的協會：修章票數和提案分開看',summary,steps,
  refs:[p(26),p(27),p(54),law('人民團體會務輔導辦法第12條','D0020094',12),{title:'內政部台內團字第1080022434號：章程修正臨時動議',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'}],
  charterVoteContext:{status:'filed',total:all,attended:here,yes:ballots,filedCharterAgenda:true},questionState:{focus:'cross-association-charter-vote-checked'}};
}

// Keep a clear exact tally even when the resident asks about filing or late votes.
// Map a small set of unambiguous spoken headcount forms onto the exact
// tally router. Do not turn the negation of "only filed" into legal status.
function explicitCharterSpeechEvidence(q,last){
 const clean=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!/修章|改章程|修改章程|修正章程/.test(clean)||!/法院|縣府|社團法人/.test(clean)||
    /代表大會|代表制|合作社|工會|公會|農會|漁會|財團法人|修章以外|遷址|會費|除名|解散|罷免|視訊|代理|委託|普通議案|普通案|前案/.test(clean))return null;
 if(/不確定|不知道|查不到|還要查|尚待確認|假如|如果已經|如果是法人|能否辦法人|可以辦法人/.test(clean))return null;
 const account='[0-9一二兩三四五六七八九十百千零〇]{1,8}';
 let t=clean.replace(/(?:不是|並非)只有(?:縣府|主管機關)(?:有)?立案(?:啦|喔|哦|啊)?(?=[,、，;。!?？]|$)/g,'');
 t=t.replace(/(?:也真的|也確實|確實|真的)?(?:已經|已)(?:經由|向|到|在)?法院辦(?:理|完|妥|好)?(?:社團)?法人登記|法院(?:那個|的)?(?:社團)?法人登記(?:早就|已經|早已|已)(?:辦好|辦完|完成)了?/g,'一般協會已在法院辦妥法人登記');
 let id=planCharterIdentity(t,null,null);
 const held=last?.exactCharterTally&&[last.total,last.attended,last.yes].every(Number.isInteger);
 if(held&&/^更正/.test(t)&&!/(?:另開|另問|重開|換題|新一場|不同場)/.test(t)&&/(?:數字|人數與票數|票數與人數)(?:都|仍|還)?(?:一樣|相同|不變)|其餘(?:都)?不變/.test(t)&&id==='filed'){
  const uttered=t.match(new RegExp('(?:贊成|同意)(?:有)?('+account+')票|('+account+')票'));
  const v=uttered?.[1]??uttered?.[2]??String(last.yes);
  return '一般協會只有縣府立案，會員大會修章，全體'+last.total+'人、出席'+last.attended+'人、贊成'+v+'票。';
 }
 if(id!=='member'&&id!=='filed')return null;
 t=t.replace(new RegExp('('+account+')個會員來了?('+account+')個','g'),'全體$1人、出席$2人');
 t=t.replace(new RegExp('(^|[、,，;。])(?:會員總數|會員|全體|應到|應出席)('+account+')([、,，;。])','g'),'$1全體$2人$3');
 t=t.replace(new RegExp('(?:有效在場|合法出席|現場有效|有效出席|實到|出席)('+account+')(?=[、,，;。]|$)','g'),'出席$1人');
 t=t.replace(new RegExp('(?:修章|改章程)(?:案)?(?:才|只有|只得|僅有|只)('+account+')票','g'),'修章贊成$1票');
 t=t.replace(new RegExp('(?:修章|改章程)[、,，;。]('+account+')票(?=夠|會|有|算|可)','g'),'修章、贊成$1票');
 if(!/(?:會員大會|現場|全體|應到)/.test(t))return null;
 return t!==clean?t:null;
}
// Interpret the spoken "total of X, Y came" as two different counts.
function spokenCourtCharterCounts(q){
 const input=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const pickedRep=/;櫃檯法人修章會議類型:代表$/.test(input);
 const norm=input.replace(/;櫃檯法人修章會議類型:代表$/,'');
 if(!norm||norm.length>255||!/修章|修正章程|改章程/.test(norm)||!/會員大會|沒說採全體還代表大會/.test(norm))return null;
 const t=norm.replace(/(?:不能|不要|不可以|不該)把只有(?:縣府|主管機關)立案的(?:三分之二|2\/3)(?:門檻|規定)?套(?:進來|用|上去)(?:吧|嗎)?/g,'')
  .replace(/(?:並非|不是|而非)(?:會員)?代表大會(?=[,、;。!?？]|$)/g,'');
 if(/合作社|公會|工會|農會|漁會|財團法人|罷免|除名|解散|代理|委託|視訊|財產|會費|會址|議程|理事會|監事會|異議|普通議案|送件|多久|幾日|其他議案/.test(t))return null;
 if(/假如|如果已|如果是法人|可不可以辦|還沒查|約莫|大概|不確定|不是要修章|不是要改章程|不是(?:社團法人|法院登記)|不是全體會員大會/.test(t))return null;
 const id=planCharterIdentity(t,null,null);
 if(id!=='member'&&id!=='filed')return null;
 const n='(\\d{1,6}|[一二兩三四五六七八九十百千零〇]{1,8})', u='(?:個人|個|人|位|名)';
 const combo=t.match(new RegExp('會員大會(?:總共|共有|共|有)?'+n+u+'中(?:有效|實際)?(?:出席|來了?|到場)'+n+u+'|(?:有|總共|共有|全體)'+n+u+'(?:會員)?來了?'+n+u));
 const read=(arr)=>arr.map(x=>t.match(new RegExp(x))?.[1]).find(x=>x!==undefined);
 const toInt=(str)=>{
  if(str==null)return null;
  if(/^\d+$/.test(str))return Number(str);
  const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},b={十:10,百:100,千:1000};
  if(!/[十百千]/.test(str))return Number([...str].map(x=>d[x]).join(''));
  let val=0,last=0;for(const x of str){if(x in b){val+=(last||1)*b[x];last=0;}else last=d[x];}return val+last;
 };
 const full=/確認是全體會員大會[。.!?？]?$/.test(t)||/全體會員大會/.test(t)&&!/沒說.{0,9}全體|不知.{0,9}全體|全體.{0,8}(?:還是|或)(?:會員)?代表大會/.test(t);
 const rep=/(?:會員)?代表大會|會員代表制/.test(t);
 const explicitUnknown=/沒說|沒講|不清楚|哪一種/.test(t)&&rep;
 if(rep&&!explicitUnknown)return null;
 const order=!!read([n+u+'有到(?=[,、;。!?？]|$)'])&&!!read(['會員總共'+n+u]);
 if(!combo&&!order&&!explicitUnknown&&!/確認是全體會員大會[。.!?？]?$/.test(t))return null;
 const total=toInt(combo?.[1]??combo?.[3]??read(['會員(?:總共|共|有)?'+n+u]));
 const attended=toInt(combo?.[2]??combo?.[4]??read([n+u+'有到(?=[,、;。!?？]|$)','會員(?:總共|共|有)?(?:\\d{1,6}|[一二兩三四五六七八九十百千零〇]{1,8})'+u+'(?:到場|出席|到|來了?)'+n+'(?:'+u+'|(?=[,、;。!?？]|$))']));
 const yes=toInt(read([n+'(?:票|'+u+')(?:說)?(?:贊成|同意)','(?:贊成|同意)(?:修章)?'+n+'(?:票|'+u+')']));
 if(!Number.isInteger(total)||!Number.isInteger(attended)||total<1||attended<0||attended>total||yes!==null&&yes>attended)return null;
 const corp=id==='member',needPresent=Math.floor(total/2)+1,needYes=Math.ceil(attended*(corp?3/4:2/3));
 const status=corp?'已在法院完成社團法人登記':'只有主管機關立案';
 const summary=(corp&&!full?'如果這場是全體會員大會，':'')+'應到 '+total+' 人，至少 '+needPresent+' 人出席；'+attended+' 人'+(attended>=needPresent?'達出席門檻。':'不足，這次不能作成修章決議。')+' 以 '+attended+' 人有效出席計，至少 '+needYes+' 票同意'+(yes===null?'。':'；'+yes+' 票'+(yes>=needYes?'達票數門檻。':'不足，不能記為修章通過。'));
 if(pickedRep&&corp&&!full)return {direct:true,category:'協會｜修章表決',title:'法院登記社團法人：會員代表制先確認適用程序',summary:'你選的是會員代表制。不能直接把全體會員大會的四分之三門檻換算成代表席次。先向原主管機關及原登記法院核對有效章程、代表資格與適用表決程序。',steps:[['不要混用全體會員和代表名冊','本次要以適用的會議類型和合資格的表決人數計票，不用全體會員數或原先試算直接判定。']],refs:[c,p(28),reps],questionState:{focus:'cross-association-charter-vote-checked'}};
 const steps=[['你的團體身分與適用規定',status+'。'+(corp?'全體會員大會適用民法第53條，出席者至少四分之三同意。':'適用人民團體法第27條，出席者至少三分之二同意。')+' 上述是人數試算，仍須核對召集程序及有效出席、表決紀錄。']];
 if(corp)steps.push(['全體書面同意另計','若另循全體會員書面同意，至少 '+Math.ceil(total*2/3)+' 份有效書面同意；不能拿事後簽名補上原會議票數。']);
 const choices=corp&&!full?[['確認是全體會員大會',norm.replace(/沒說採全體還代表大會[,、;。]?/g,'')+'。確認是全體會員大會。'],['採會員代表制',norm+'；櫃檯法人修章會議類型:代表']].map(([label,question])=>({label,question})):[];
 return {direct:true,category:'協會｜修章表決',title:corp?'法院登記社團法人：核對修章票數':'一般立案協會：核對修章票數',summary,steps,refs:[corp?c:p(27),p(54),...(corp&&!full?[reps]:[])],
 ...(choices.length?{choiceHeading:'請確認是全體會員大會或會員代表制；代表制不要套用上述票數。',choices}:{}),
 charterVoteContext:{status:id,total,attended,yes,exactCharterTally:true},questionState:{focus:'cross-association-charter-vote-checked'}};
}
function explicitCharterMultiTally(q,last,normalized=false){
 if(!normalized){const spoken=spokenCourtCharterCounts(q);if(spoken)return spoken;}
 if(!normalized){
  const normalizedText=explicitCharterSpeechEvidence(q,last);
  if(normalizedText){
   const exact=explicitCharterMultiTally(normalizedText,last,true);
   if(exact)return exact;
  }
 }
 const filedAgenda=filedCharterAgendaTally(q,last);if(filedAgenda)return filedAgenda;
 const original=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 let t=original.replace(/(?:不是|並非|而非)(?:只有縣府立案|已辦法院法人登記|法院已登記|一般協會|普通協會)(?=[,，、;；。]|是|而是)/g,'');
 if(!t||t.length>300||!/修章|改章那案|改.{0,4}章程|章程.{0,4}(?:修改|修正|變更)/.test(t))return null;
 if(/合作社|公會|工會|基金會|農會|漁會|管委會|股東|會員代表|代表大會|視訊|除名|罷免|解散|財產|約莫|大概|約有|不確定|不知道|不清楚|是否有登記|不是要修章|沒有要修章/.test(t))return null;
 if(/(?:加|另有|加上|另加)[^,、;。]{0,12}(?:代理|委託)|(?:代理|委託)(?:有|共|是)?[0-9一二兩三四五六七八九十]|重複委託|同一人.{0,8}委託/.test(t))return null;
 // A count the speaker explicitly negates must not become actual attendance.
 t=t.replace(/(?:不是|並非)(?:說|指)?(?:到場|出席|實到|來了?)\s*\d{1,6}(?:人|位|名|個)?[，,、;；]?(?=(?:而)?是(?:說|指)?(?:應到|應出席|全體|總共))/g,'');
 const id=planCharterIdentity(t,null,null);
 const filed=id==='filed'||/(?:還未|尚未|還沒)到法院登記/.test(t);
 const corp=id==='member'||id!=='filed'&&/(?:^|[，,、;；。])(?:已經|已)?(?:在)?法院登記的(?:社團法人|一般協會|協會)/.test(t)||/法院法人協會|有法院(?:發的)?(?:法人)?(?:登記)?證書|有(?:在)?(?:地方)?法院登記.{0,6}(?:協會|社團法人)|(?:社團法人|法人協會).{0,8}(?:有在|已在)(?:地方)?法院登記/.test(t);
 if(filed&&corp)return null;
 if(!filed&&!corp)return null;
 if(!/協會|社團|社會團體|人民團體/.test(t)&&!(filed&&/^更正/.test(t)&&last?.exactCharterTally))return null;
 const qty='(\\d{1,6}|[一二兩三四五六七八九十百千零〇]{1,8})',person='(?:個人|人|位|名|個)';
 const read=(arr,scope=t)=>{for(const p of arr){const m=scope.match(new RegExp(p));if(m)return m[1];}return null;};
 const total=read([qty+'(?:'+person+')?應(?:到|出席)(?=[,，、;；。!?？]|$)',qty+'(?:'+person+')?(?:會員|社員|人名冊|人名單)','(?:名冊|會員總數|全體(?:有表決權)?(?:會員|社員)?|(?:會員|社員)(?:有|共)?|有資格的|應到|應出席|總共|全會)[:：是共]?'+qty+'(?:'+person+'(?!到|出席|到場)|(?=[,、;。]|$))','(?:還是|仍為|仍是)'+qty+person]);
 const attended=read(['(?:當天|那天|現場|這次)(?:有|來了?|只|才)?'+qty+person+'(?:到|來|出席)(?=[,，、;；。!?？]|$)','(?:現場|到場|出席|實到|來了?)[:：是有共]?'+qty+'(?:'+person+'|(?=[,、;。]|$))',qty+'(?:'+person+')?(?:實際|有效)?(?:到場|出席|實到|到(?=[,、;。]|$))']);
 const ordinary='(?:普通|一般)(?:的)?(?:議案|提案|那案)';
 const charter='(?:修章案|改章那案|修章|改章程|修正章程|章程修正|章程變更|改章)';
 const unit='(?:票|人|位|個)';
 const ordinaryPresent=new RegExp(ordinary).test(t);
 const scopedVotes=[
  '^(?:有|共|僅|只|才|拿到|得到|贊成|同意)*'+qty+'(?:'+unit+')?'+'(?:人)?(?:有)?(?:贊成|同意|說好)?(?=[,，、;；。!?？]|算|通過|能|可|夠|有沒有|$)',
  '^(?:贊成|同意)(?:票數)?[：:]?'+qty+unit
 ];
 const voteIn=(label)=>{
  const at=t.match(new RegExp(label+'(?:這一案|這案|那案|案)?([^,，、;；。!?？]{1,22})'));
  if(!at)return null;
  const scope=at[1].split(new RegExp(ordinary+'|'+charter))[0];
  return read(scopedVotes,scope);
 };
 const charterScoped=ordinaryPresent?voteIn(charter):null;
 const ordinaryYes=ordinaryPresent?voteIn(ordinary):null;
 const yes=ordinaryPresent?charterScoped:read(['(?:贊成|同意)(?:票數|票)?[:：是有共]?'+qty+'(?:票|'+person+'|(?=[,、;。]|$))',qty+'(?:票|'+person+')(?:同意|贊成|說好|點頭)', '(?:大會(?:的)?)?(?:修章|修正章程|修改章程|改章程)(?:案|這案|這一案)?(?:實際|最後|只|才)?(?:拿到|獲得|得到|拿了|得了)'+qty+'票(?=[,、;。!?]|$)','(?:到場|出席|實到)'+qty+'票',qty+'(?:票|'+person+')?(?:同意|贊成)(?=[,，、;；。!?？]|$)']);
 if(ordinaryPresent&&(!charterScoped||!ordinaryYes))return null;
 if(!total||!attended||!yes&&!(filed&&/出席|現場|實到/.test(t)))return null;
 if(yes===null){
   const all=Number(total),here=Number(attended);
   if(!Number.isInteger(all)||!Number.isInteger(here)||all<=0||here<0||here>all)return null;
   const min=Math.floor(all/2)+1;
   if(here>=min)return null;
   return {direct:true,category:'協會｜修章表決',title:'一般協會修章：有效出席未達過半',summary:'全體 '+all+' 人，至少要 '+min+' 人有效出席。這次只有 '+here+' 人，出席不足，不能進入修章表決。',steps:[['先核對有表決權的名冊和有效出席','只把這次會議合法出席的會員和有效代理算進去。不以會後補簽或事後同意補足出席。']],refs:[p(27),p(42)],questionState:{focus:'cross-association-charter-vote-checked'}};
 }
 const canonical=(filed?'一般協會，只有縣府立案，沒有在法院辦法人登記':'一般協會，已在法院辦妥法人登記')+'，會員大會修章，全部'+total+'人，出席'+attended+'人，贊成'+yes+'票。；櫃檯查明修章身分:'+(filed?'filed':'member');
 const a=charterAmendmentVoteCheck(canonical,null),v=a?.charterVoteContext;
 if(!v||!['filed','member'].includes(v.status)||![v.total,v.attended,v.yes].every(Number.isInteger))return null;
 const bad=v.total<1||v.attended<1||v.attended>v.total||v.yes>v.attended;
 const qualified=!bad&&v.attended>=Math.floor(v.total/2)+1&&v.yes>=Math.ceil(v.attended*(filed?2/3:3/4));
 const summary=bad?a.summary:a.summary+(qualified?'':'不要把會後LINE留言或後補同意加進這次票數。');
 const steps=a.steps.slice();
 if(!bad){
  const requiredAttendance=Math.floor(v.total/2)+1;
  const requiredYes=Math.ceil(v.attended*(filed?2/3:3/4));
  steps.unshift(['先直接核對這次出席與同意票','應出席 '+v.total+' 人，至少 '+requiredAttendance+' 人有效出席；'+v.attended+' 人'+(v.attended>=requiredAttendance?'已達出席門檻。':'未達出席門檻，不能作成決議。')+' 就 '+v.attended+' 位有效出席者的票數計，須至少 '+requiredYes+' 票同意；'+v.yes+' 票'+(v.yes>=requiredYes?'達同意票門檻。':'未達同意票門檻，差 '+(requiredYes-v.yes)+' 票。')]);
 }
 if(ordinaryYes&&!bad){
   const digits={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},units={十:10,百:100,千:1000};
   let votes=Number(ordinaryYes);
   if(!Number.isInteger(votes)){
    let d=0;votes=0;
    if(/[十百千]/.test(ordinaryYes)){
     for(const c of ordinaryYes){if(c in units){votes+=(d||1)*units[c];d=0;}else d=digits[c];}
     votes+=d;
    }else votes=Number([...ordinaryYes].map(c=>digits[c]).join(''));
   }
   const min=Math.floor(v.attended/2)+1;
   if(votes<=v.attended)steps.unshift(['普通議案和修章分開計票','普通議案以出席過半數為一般基準，'+v.attended+'人出席至少要'+min+'票；本案'+votes+'票，'+(votes>=min&&v.attended>=Math.floor(v.total/2)+1?'達普通議案的法定基準。':'沒有達成會或普通議案的法定基準。')+'有法令或章程更高門檻另核對，不把這組票算成修章票。']);
   else steps.unshift(['普通議案票數須核對','普通議案同意票超過有效出席，先核對票數，不逕認決議有效。']);
 }
 if(!bad&&!filed)steps.push(['書面同意另走程序，不加回本次票數','若另循民法第53條全體會員書面同意路徑，全體 '+v.total+' 位至少需 '+Math.ceil(v.total*2/3)+' 份有效書面同意，要核對同一修正案與資格。不能把群組留言逕認為合格書面。']);
 steps.push(['會議紀錄與合法章程變更分開送','大會紀錄在閉會後30日內送主管機關備查，照實寫結果，不把未過的章程報成已變更。章程依法變更，另依人民團體法第54條於30日內向主管機關核備。'+(filed?'只是行政立案，這項修章不另外做法院法人變更登記。':'受許可設立者另核主管機關許可；涉及法人登記事項，再依原登記法院的程序辦理。')]);
 return {...a,summary,steps,refs:[...a.refs,law('人民團體會務輔導辦法第12條：大會紀錄','D0020094',12)],charterVoteContext:{...v,exactCharterTally:true},exactCharterTally:true};
}

// A single announced member-assembly tally: use attendance and consent as
// separate facts before broad filing or conflict routes. Do not include agent
// proxies of unknown validity, another motion, or representative assemblies.
function spokenCharterMeetingCount(q,last){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');if(!raw||raw.length>390)return null;
 const tag=raw.match(/^櫃檯確認口語修章:(filed|member|representative)$/)?.[1];
 if(tag&&last?.mode!=='spoken-count')return null;
 const t=tag?last.question:raw;
 if(/合作社|公會|工會|農會|漁會|財團法人|管委會|視訊|直播|會員代表|代表大會|罷免|解散|改選|除名|財產|普通議案|常規議案|(?:委託|代理)|表決權受限|持反對票|還沒開|不曾開會|沒開成|如果將來/.test(t))return null;
 const same=!!((last?.mode==='spoken-count'||last?.exactCharterTally)&&/同一(?:場|會|個|個案子|件事)|剛才(?:的|那場)|原本(?:的|那個)/.test(t)&&!/另一(?:場|會|個)|再開|重開|重新|新題|換題/.test(t));
 const clean=t.replace(/(?:不是|並非)(?:在問)?(?:改章程|修章)(?=[，,。;；]|$)/g,'');
 if(!/協會|社團(?:法人)?|社會團體|團體的法院法人登記/.test(clean)&&!same||!(/改.{0,4}章程|修章|章程.{0,6}(?:要改|修改|變更|修正)/.test(clean)||same&&/更正|(?:票|簽).{0,12}(?:通過|湊上|補|併)/.test(clean)))return null;
 if(!/大會|實到|出席|合法來|開會|會員.{0,12}來|(?:應計|全體).{0,16}到/.test(clean)&&!same)return null;
 const filingOnly='(?:只(?:有|是|在)?|僅(?:有|在)?)(?:在)?(?:縣府|主管機關|內政部)(?:的)?立案(?:證書|公文)?';
 const courtOffice='(?:向|在|到|經)?(?:地方法院|法院)';
 const courtRegistration='(?:正式)?(?:辦理|辦妥|完成|辦好|辦)?(?:社團)?(?:法人)?登記';
 // A negated administrative-only phrase cannot establish filed status.
 const exceptFiled=new RegExp('(?:不是|並非|不只是|不只|不限於|不僅是|而非)'+filingOnly,'g');
 const statusText=clean.replace(exceptFiled,'');
 const explicitNotCourt=new RegExp('(?:尚未|還未|未曾|未|還沒有|還沒|沒有|不曾)'+courtOffice+courtRegistration+'|'+courtOffice+'(?:尚未|還未|未曾|未|還沒|沒有|不曾)'+courtRegistration,'g');
 const deniedCertificate=/(?:沒(?:有)?(?:拿過|拿到|領到|取得|申領|持有|辦過)?|未(?:拿到|領到|取得|申領|持有)|不是|並非)(?:在|從|向)?(?:地方法院|法院)(?:的|發出的|頒的|核發的)?(?:社團法人登記證書|法人登記證書|登記證書|法人證書|法人證)/g;
 const deniedRegistrationOrder=/(?:法院的?|在法院的?)?(?:社團)?法人登記(?:還沒|尚未|沒(?:有)?|未曾|未)(?:去)?(?:辦(?:理|完|好|妥)?|完成)(?=[,，。；;、]|$)/g;
 const noDocument=statusText.replace(deniedCertificate,'');
 const removedDenials=noDocument.replace(deniedRegistrationOrder,'');
 // A missing certificate by itself is not proof of no court registration.
 const courtNegated=explicitNotCourt.test(noDocument)||removedDenials!==noDocument||noDocument!==statusText&&new RegExp(filingOnly).test(statusText);
 explicitNotCourt.lastIndex=0;
 const positiveScope=removedDenials.replace(explicitNotCourt,'').replace(/(?:不是|並非|而非)(?:已(?:經)?)?(?:向|在|到)?法院(?:辦理|完成|辦妥)?(?:社團)?(?:法人)?登記/g,'');
 const explicitCourt=new RegExp('(?:已經|已|確實有|確已)(?:經由|辦理|辦妥|辦好|辦)?'+courtOffice+courtRegistration+'|'+courtOffice+'(?:已經|已|確已)'+courtRegistration);

 const uncertainty=/(?:不確定|不知道|不清楚|未確認).{0,14}(?:法院|法人|登記)|(?:法院|法人).{0,13}(?:不確定|不知道|不清楚)/.test(clean);
 const filed=courtNegated||new RegExp(filingOnly).test(statusText)||/(?:僅|只有|只是)(?:人民團體|一般協會|社會團體)立案|(?:只有|僅|只是|只)?(?:縣府|主管機關|內政部)立案.{0,11}(?:還沒|沒有|不是).{0,8}(?:法院|法人)|(?:只有|只是|僅|只在)(?:縣府|主管機關|內政部)(?:的)?立案|(?:沒有|未完成|未辦|還沒|還沒登記|不是|並非).{0,10}(?:法院(?:社團)?法人登記|法院登記|法人登記|社團法人)|(?:還沒|未)登記法人/.test(statusText);
 const corp=explicitCourt.test(positiveScope)||/(?:已經|已)(?:向|在|到)(?:地方法院|法院)(?:辦好|辦妥|辦完|完成)(?:了)?(?:社團)?法人登記|(?:已|有|辦好|辦妥|在).{0,10}(?:法院.{0,5}(?:法人登記|登記證書|法人證)|在法院完成(?:社團)?法人登記)|法院.{0,6}(?:法人證書|那張法人證|發的社團法人登記證書)|法院法人登記已經辦妥|法院發證書的協會|已在法院登記(?:為)?法人|有拿到法院.{0,8}(?:證書|法人證)|法院法人登記已(?:經)?辦妥/.test(positiveScope);
 const status=tag||(uncertainty||filed&&corp?'':filed?'filed':corp?'member':same&&clean===statusText?last.status:'');
 const normalized=clean.replace(/[一二兩三四五六七八九十百千零〇]{1,9}(?=(?:人|位|票|個|名|肯定同意|同意|贊成|[，,。；;]))/g,word=>{
  const ds={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
  const us={十:10,百:100,千:1000};
  if(!/[十百千]/.test(word))return [...word].map(c=>ds[c]).join('');
  let sum=0,place=0;for(const c of word){if(us[c]){sum+=(place||1)*us[c];place=0}else place=ds[c];}
  return String(sum+place);
 }).replace(/(\d{1,6})(?:個|名|位)會員來(?:了)?(\d{1,6})(?:位|人|個|名)(?=[，,。；;、]|$)/g,'全體$1人、出席$2人');
 const full=number(normalized,[/(?:全體|應計|共有|共|仍是)(\d{1,6})(?=[,，。；;、](?:出席|到|\d{1,6}(?:到|人到)))/,/(\d{1,6})(?:名|位|人|個)?(?:合格|正式|有效|有權)?會員(?=[,，。；;、]|都對|$)/,/(?:全體|所有|名冊|有權|具表決權|共)(?:有表決權|正式|有權)?(?:社員|會員)?(?:有|共|總數為)?(\d{1,6})(?:位|個|人|名)(?!出席|到場)/,/(?:一共|原本的)(\d{1,6})人(?:協會|會員)/,/(?:總(?:共|數)?|全體|會員(?:總共|總數|共|有)?)(\d{1,6})(?:人|位|名|個)?(?:有表決權|有權|名會員|會員)?(?=[,，。；;、]|不變|都對|$)/,/(\d{1,6})名(?:有效|有權)?會員(?=[,，。；;、]|都對|$)/])??(same?last.total:null);
 const here=number(normalized,[/(?:^|[、，,；;])(?:合法)?到(\d{1,6})(?=[,，。；;、]|$)/,/(?:^|[、，,；;])(\d{1,6})(?:人|位)?(?:到|出席)(?=[,，。；;、]|$)/,/(?:合法|實際|有效)?(?:出席|實到|到場|參加|來了?|開會來|現場|大會)(?:有|是|共)?(\d{1,6})(?:人|名|位|個|(?=[，,。；;]))/,/(\d{1,6})(?:人|名|位|個)(?:合法|有效|實際)?(?:出席|到場|實到|在場)/])??(same?last.attended:null);
 const vote=number(normalized,[/(?:修章|改章程)?(?:贊成|同意)(?:的|票數|有|是|只有)?(\d{1,6})(?:票|人|位|個|(?=[，,。；;]))/,/(\d{1,6})(?:票|人|位|個)?(?:人)?(?:有|說|投|都|說是){0,2}(?:贊成|同意|點頭|好)/,/(?:票(?:是)?|修章(?:只得|拿到|只拿到)?)(\d{1,6})(?:票)?(?=[，,。；;！？?!]|$)/,/(?:剛才(?:說)?的?|還是|同意票)(\d{1,6})票(?=[,，。；;、]|不變|都對|$)/])??(same?last.yes:null);
 if(here===null||vote===null||here<=0||vote>here||full!==null&&(full<here||full<=0))return null;
 const required=(corp)=>Math.ceil(here*(corp?3:2)/(corp?4:3));
 const ordinary=required(false),courtVotes=required(true);
 const quorum=full!==null?here>=Math.floor(full/2)+1:null;
 const noMix=/簽|書面|補票|會後|沒到的人|併|加(?:入|進|上)/.test(clean);
 const asksMinutes=/(?:大會|會議).{0,8}(?:紀錄|記錄).{0,12}(?:期限|幾天|從|起算|何時|時候|送|報|30天|三十天)|(?:閉會|散會).{0,18}(?:備查|報備).{0,12}(?:紀錄|記錄)|(?:紀錄|記錄).{0,12}(?:閉會|散會|起算)/.test(clean);
 const target=full!==null?Math.ceil(full*2/3):null;
 const lawRefs=status==='filed'?[p(27),p(54)]:status==='member'?[c,p(54)]:[p(27),c,p(54),...(status==='representative'?[reps]:[])];
 let summary=quorum===false?'全體'+full+'人至少需'+(Math.floor(full/2)+1)+'人有效出席；實到'+here+'人，沒有成會，不能作修章決議。':status==='representative'?'已辦法院登記且採會員代表制：不直接將全體會員大會的門檻換算成代表席次，先確認適用程序。':status?'以'+here+'人合法出席試算，'+(status==='member'?'法院登記社團法人至少需'+courtVotes:'只有主管機關立案至少需'+ordinary)+'票；'+vote+'票'+(vote>=(status==='member'?courtVotes:ordinary)?'達同意票門檻。':'未達同意票門檻。'):'先按你給的'+here+'名出席和'+vote+'票計算：只有主管機關立案至少'+ordinary+'票（'+(vote>=ordinary?'夠':'不夠')+'）；法院法人採全體會員大會至少'+courtVotes+'票（'+(vote>=courtVotes?'夠':'不夠')+'）。請核對登記與大會類型。';
 const steps=[];
 if(quorum===null)steps.push(['先分票數與成會','以上是有效出席者中的同意票門檻；大會還要合法召集、全體有表決權會員過半數出席，不能只用票數替代成會查核。']);
 if(quorum===true&&status!=='representative')steps.push(['出席本身已達門檻','全體'+full+'人至少'+(Math.floor(full/2)+1)+'人有效出席；你說有'+here+'人。仍須確定程序及票數有效。']);
 if(noMix)steps.push(['不可把會後補簽加進原場','以這場合法出席與有效表決為準。'+(status!=='filed'?'法人另依法採書面同意時，是全體會員三分之二以上的獨立程序'+(target!==null?'，全體'+full+'人至少'+target+'位同意。':'。')+'仍需確認同一版修正及資格。':'只有立案的協會不以補簽取代合法會員大會。')]);
 if(asksMinutes)steps.push(['大會紀錄的期限','會員大會會議紀錄從實際閉會後30日內報主管機關備查，照實記出席、票數及結果。這與修章決議通過後的章程變更報核是兩件事。']);
 if(status==='filed')steps.push(['只有立案，不向法院辦法人變更','合法修章後依人民團體法第54條向原立案主管機關核備；沒有法院法人登記，不辦法院章程變更登記。']);
 const choices=!status&&quorum!==false?[['只有主管機關立案','filed'],['已在法院登記，採全體會員大會','member'],['已在法院登記，採會員代表大會','representative']].map(([label,v])=>({label,question:'櫃檯確認口語修章:'+v})):null;
 return {direct:true,guarded:true,identityPriority:courtNegated||!!(status&&new RegExp(filingOnly).test(statusText))||!!(status&&/^只?更正/.test(clean))||clean!==statusText||same&&/更正/.test(clean)||asksMinutes||explicitCourt.test(positiveScope)&&!/法人/.test(positiveScope),category:'一般協會｜修章同意票',title:'修章先確認成會，再按登記身分算票',summary,steps,refs:[...lawRefs,...(asksMinutes?[law('人民團體會務輔導辦法第12條：大會紀錄','D0020094',12)]:[])],charterVoteContext:{mode:'spoken-count',status,total:full,attended:here,yes:vote,question:t},questionState:{focus:'cross-association-charter-vote-checked'},...(choices?{choiceHeading:'這個協會是哪一種登記身分？',choices}:{})};
}

if(typeof module!=='undefined'&&module.exports){module.exports={route,charterMeetingRatio,planCharterIdentity,charterAmendmentVoteCheck,explicitCharterMultiTally,spokenCharterMeetingCount};return;}
root.verifiedSpokenCharterMeetingCount=spokenCharterMeetingCount;root.verifiedAssociationCharterExactMixedTally=explicitCharterMultiTally;root.verifiedAssociationCharterAmendmentVoteCheck=charterAmendmentVoteCheck;root.verifiedAssociationCharterCountedConsent=route;root.verifiedAssociationCharterMeetingRatio=charterMeetingRatio;
})(typeof window!=='undefined'?window:globalThis);
