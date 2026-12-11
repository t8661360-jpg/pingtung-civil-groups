(function(root){
'use strict';
const by=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const people=by('人民團體法第25–27、59條','D0050091');
const guide=by('人民團體會務輔導辦法第12、27條','D0020094');
const civil=by('民法第35、37–44、57條','B0000001');
const civilProcedure=by('非訟事件法第88、91條：解散與清算終結登記','B0010008');
const moi={title:'內政部合作及人民團體司 Q131：如何解散協會',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=10&_CSN=1633&n=8361&page=14&sms=9015'};
const court={title:'法院登記實務參考：社團法人解散及清算文件',source:'https://sld.judicial.gov.tw/tw/dl-17945-2ea191c6617d42ee877d10f35a851306.html'};
const view={title:'法務部法律字第11003504230號：特定人民團體及書面決議疑義',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?id=FE348483&type=E'};
const grants={title:'屏東縣政府對民間團體補助經費作業要點（官方附件）',source:'https://portal.ptc.edu.tw/bulletin/attachment.php?a_sn=33872&b_sn=B114003910'};
const labor={title:'勞動基準法第28條：積欠工資、退休金與資遣費',source:'https://laws.mol.gov.tw/FLAW/FLAWDOC01.aspx?flno=28&id=FL014930'};
const norm=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const excluded=/合作社|信合社|公會|工會|農會|漁會|財團法人|管委會|股份有限公司|基金會|政治團體|政黨/;
const assoc=/協會|社會團體|人民團體|社團法人/;
const negReg=/(?:尚未|沒有|沒(?:有)?|未曾|不曾|從未|從來沒|還沒|未|並未)(?:經法院|去法院|向法院|到法院|辦理|辦|做|完成|過|法院){0,4}(?:登記為)?(?:社團)?(?:法人)?登記|(?:只有|僅有|只有辦|只辦|只有縣府|僅縣府|有縣府)立案|(?:沒|未)辦法人/;
const posReg=/已(?:取得|領有).{0,10}(?:社團法人)?證書|(?:已經|已|已經向)(?:去|向|在|到|法院|辦理|辦|完成|做|的){0,7}(?:社團)?法人登記|有(?:拿到|取得|領到|法院的|法院核發的){0,3}(?:社團)?法人(?:登記)?證書|法院登記的社團法人|有法院(?:社團)?(?:法人)?登記|(?:一般)?社團法人協會|有辦過社團法人|(?:確定|確認|查到)有(?:法院)?(?:社團)?法人登記|(?:有|曾(?:經)?)(?:去|向|到)法院(?:辦理|辦)?(?:過)?(?:社團(?:法人)?|法人)?登記/;
function identify(t){
 const plain=t.split(/如果|假如|那如果|若是|若沒/)[0];
 if(/(?:不確定|不知道|還不清楚|不曉得).{0,14}(?:登記|法人)|找不到.{0,10}法院/.test(plain))return null;
 return negReg.test(plain)?'unregistered':posReg.test(plain)||/^社團法人(?:的)?解散/.test(plain)?'registered':null;
}
function parseCounts(t){
 const get=(re)=>+(t.match(re)?.slice(1).find(Boolean)||0);
 const total=get(/(?:總(?:共|數)|一共|全部|全體(?:會員(?:有|共)?)?|共有)(\d{1,5})(?:位|名|個|人)?|^(\d{1,5})(?:位|名)|[，,、；;。](\d{1,5})(?:位|名)(?=會員|[，,、；;。])|(\d{1,5})(?:位|名)會員/);
 const present=get(/(?:到場|出席(?:有|共|了)?|來了|到(?:了|場有)?|來了共|實際到場)(\d{1,5})(?:位|名|個|人)|(?:到場|出席|來了|到)(\d{1,5})(?=[，,、；;。])|(\d{1,5})(?:位|名|個|人)(?:到場|出席)/);
 const yes=get(/(\d{1,5})(?:位|名|票|個|人)(?:投票解散|投贊成|贊成|同意)|(?:同意|贊成)(?:有|共)?(\d{1,5})(?:位|名|票|個|人)/);
 return total&&present&&yes&&yes<=present&&present<=total?{total,present,yes}:null;
}
const options={registered:'已辦法院法人登記',unregistered:'只有立案，未辦法院法人登記'};
function parse(q,prior){
 const t=norm(q);if(!t||t.length>470||/^新題/.test(t))return null;
 const reduced=t.replace(/(?:不是|非|並非)(?:一家|一般)?(?:財團法人|合作社|信合社|公司|破產)/g,'');
 if(excluded.test(reduced))return null;
 if(!/^(?:更正|補充|確認|選擇|改成|其實)/.test(reduced)&&!prior&&/誰(?:要|來|會)?(?:負責|還|賠|扛|承擔)/.test(reduced)&&!/表決|票|多少人|幾個人|幾人|門檻|半數|一半|關(?:帳|賬|戶)|銷戶|存款|捐|移轉|贈與/.test(reduced))return null;
 const prefix=/^(?:我剛(?:剛)?(?:講|說)錯|更正(?:一下)?|補充(?:一下)?|確認|選擇|改成|其實|我找到了|我查到了)/.test(reduced);
 const specified=identify(reduced);
 const follow=prior&&prefix&&(specified||/清算人|結清|剛開完|沒有破產|法院法人已登記/.test(reduced));
 const c=follow?prior:{};
 const courtFollow=!!specified&&/解散.{0,12}哪兩邊.{0,10}理事/.test(reduced);
 const org=assoc.test(reduced)||!!c.org||courtFollow;
 const noClosure=/(?:不是|並非|沒有|沒|無意|不打算|不想|不會|不)要?(?:準備|打算|想)?解散|協會還在(?:正常)?運作|只(?:想|要)?(?:停掉|停辦|取消)(?:一堂|一場|這堂|這場|活動|課程)/.test(reduced);
 if(noClosure)return null;
 // Only infer closure if it is the association itself that stops, and the question is about dues left in the association.
 const shortClosure=/(?:協會|社會團體|社團法人)(?:不做了|不再運作|(?:打算|準備|想|要|決定)(?:正式)?(?:收掉|不做了|結束運作))|(?:要|打算|想)(?:把)?(?:整個)?(?:協會|社會團體)(?:收掉|結束運作)/.test(reduced)
   &&/(?:剩下|剩餘|賸餘|帳上還有)(?:的|一筆)?(?:常年)?會費|(?:常年)?會費(?:還)?剩/.test(reduced);
 const verbal=/停掉不做|收掉|不再運作/.test(reduced)&&/會員大會|清算|剩下|賸餘|財產|關戶/.test(reduced)&&!/只(?:想|要)停辦/.test(reduced);
 if(!follow&&!verbal&&!shortClosure&&!/解散|清算|結束(?:營業|會務|運作)?|不做了/.test(reduced))return null;
 if(!follow&&!org&&!( /^(?:我們)?團體/.test(reduced)&&/解散/.test(reduced)&&/票|錢|財產/.test(reduced)))return null;
 if(!follow&&/被主管機關(?:命令|勒令)解散|命令解散|認定違法|欠錢還不起|(?:已|遭)宣告破產|停止業務/.test(reduced))return null;
 /* 第292輪：「解散要不要先經理事會通過」是問程序，不是問表決門檻，交給 round-fixes 的直接答案 */
 if(!follow&&!prior&&/理事會/.test(reduced)&&/先/.test(reduced)&&/(?:通過|同意|決議|開|討論|提案|經過)/.test(reduced)&&/(?:嗎|要不要|需不需要|一定要|必須)/.test(reduced)&&!/多少人|幾個人|幾人|門檻|半數|一半|票|表決|贊成|法人|法院|財產|帳|清算/.test(reduced))return null;
 const votes=/表決|(?<![發支郵車門鈔彩收機])票(?!據)|多少人|幾個人|幾人|多少會員|門檻|贊成|同意|半數|一半|理事會.{0,9}(?:拍板|通過|決定)|還是要開會員大會/.test(reduced);
 /* 第304輪：「解散後的財產／東西／錢可以捐給別的協會、廟、學校嗎」同樣是問剩餘財產歸屬，交給 round-fixes 的直接答案，不反問法人登記 */
 if(!follow&&!prior&&(/(剩餘|剩下|賸餘|餘款)/.test(reduced)&&/(別的|其他|其它|另一|別家)(協會|團體|單位|社團)/.test(reduced)||!specified&&/(剩餘|剩下|賸餘|餘款|財產|東西|物品|財物|設備|器材|的錢|存款)/.test(reduced)&&/(?:(別的|其他|其它|另一|別家)(協會|團體|單位|社團)|捐給?.{0,4}(廟|宮|教會|學校|公所|村辦公處|里辦公處|慈善|社福))/.test(reduced))&&!/新(?:成立|設立|組成|的)|欠|債|票|表決/.test(reduced))return null;
 const debts=/欠|應(?:收|付)|債|廠商|押金|租金|員工|資遣|工資|薪水/.test(reduced);
 const assets=/設備|器材|桌椅|冷氣|投影機|電腦|物資|財產|捐[物贈款給]|會費|結餘|賸餘|餘款|錢|補助/.test(reduced);
 const filing=/哪個機關|找縣府|向法院|法院報|法院還是|送件|什麼資料|怎麼報|報縣府|清算人|哪兩邊.{0,10}理事/.test(reduced);
 /* 第255輪：只問「欠錢／欠款／負債可不可以解散」（沒有表決數字、沒有設備財產細節）是單純問能不能解散，交給單一答案，不要反問法人登記 */
 if(!follow&&!prior&&debts&&!votes&&!filing&&!/帳戶|原帳|銷戶|關掉帳/.test(reduced)&&!/設備|器材|桌椅|冷氣|投影機|電腦|物資|財產|捐|會費|結餘|賸餘|餘款|補助|押金|租金|員工|資遣|工資|薪水|廠商|表決|票/.test(reduced)&&/(解散|結束|收掉|關掉)/.test(reduced))return null;
 const account=/關(?:掉|閉)?(?:原本的?|原來的?|原)?(?:帳|賬|戶)|帳戶.{0,6}(?:關掉|關閉|結清|銷戶)|(?:辦)?銷戶|結清|銀行|存款|定存|轉進|轉到/.test(reduced.replace(/(?:欠|借|貸|向)(?:了)?(?:[^，。,；]{0,3})銀行/g,''));
 if(!follow&&!courtFollow&&filing&&!votes&&!debts&&!assets&&!account&&!/縣府還是|法院還是|哪個機關|向法院.{0,9}幾天|法院報.{0,6}幾天/.test(reduced))return null;
 const written=/書面同意|書面(?:表決|決議)|通訊.{0,5}(?:投票|表決)|郵寄.{0,5}(?:同意|表決)/.test(reduced);
 const proxy=/委託書|代理出席|委託投票/.test(reduced);
 const otherExample=/(?:如果|假如|若是|若)(?:還)?(?:沒有|沒辦|未辦|還沒).{0,8}(?:法人)?登記/.test(reduced);
 const restrictionQuery=/指定用途.{0,8}捐|捐款.{0,7}指定用途|(?:公益社團法人|公益法人).{0,85}(?:按會費|分給會員)/.test(reduced)&&/解散|清算/.test(reduced);
 const realized=/(?:已(?:經)?(?:決議|完成|確定)|大會(?:已經|已)?決議)解散|正在清算|清算中/.test(reduced);
 /* 第260輪：只問「解散後銀行帳戶怎麼處理」，沒有法人登記資訊、人數、債務財產細節時，交給單一直接答案，不要先反問法人登記 */
 if(!follow&&!specified&&!parseCounts(reduced)&&!debts&&!assets&&!written&&!proxy&&!filing&&!realized&&!otherExample&&!restrictionQuery&&!shortClosure&&!verbal&&account&&!votes)return null;
 if(!follow&&!(shortClosure||votes||filing||account||assets&&debts||assets&&/新(?:成立|設立|組成)?(?:的)?(?:社區)?(?:協會|團體)|捐給|贈與|移轉/.test(reduced)||written))return null;
 if(!follow&&!shortClosure&&/退會|退費|退還會費|停權|除名|公益勸募.{0,8}(?:剩餘財物|延長)專案/.test(reduced)&&!filing&&!written&&!votes)return null;
 const any=(x,key)=>!!(x||c[key]);
 return {org,plainDissolution:shortClosure||verbal||courtFollow||!!follow||restrictionQuery||!!(account&&(specified||realized||debts)&&/解散|清算/.test(reduced))||!!(specified&&parseCounts(reduced)),reg:specified||c.reg||null,realized:any(realized,'realized'),counts:parseCounts(reduced)||c.counts||null,votes:any(votes,'votes'),debts:any(debts,'debts'),assets:any(assets,'assets'),filing:any(filing,'filing'),account:any(account,'account'),written:any(written,'written'),proxy:any(proxy,'proxy'),otherExample:any(otherExample,'otherExample'),grant:!/先(?:別|不)談補助/.test(reduced)&&any(/補助/.test(reduced),'grant'),borrowed:any(/(?:借[來的給]|借用|借我們|借的)|公所.{0,10}借/.test(reduced),'borrowed'),restricted:any(/指定|限制用途|指定用途/.test(reduced)&&/捐|贊助|物資/.test(reduced),'restricted'),staff:any(/薪水|欠薪|工資|資遣|員工/.test(reduced),'staff'),deposit:any(/押金|保證金/.test(reduced),'deposit'),concreteLocal:any(/縣府|屏東|公所/.test(reduced),'concreteLocal'),bankrupt:/已宣告破產|確定破產/.test(reduced)&&!/沒有破產|未破產/.test(reduced)};
}
const serviceLoan=by('勞動基準法第10條之1、第22、23條：調動及工資給付','N0030001');
const societyFinance=by('社會團體財務處理辦法第14條：會員費標準及退費','D0050097');
function fundedSiteClose(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>300)return null;
 const reduced=t.replace(/(?:不是|並非)(?:一般)?(?:合作社|工會|公會)/g,'');
 if(/合作社|信用合作社|(?<!員)工會|公會|財團法人|農會|漁會|破產|撤銷立案|廢止立案/.test(reduced))return null;
 const noNeg=reduced.replace(/(?:不是|並非|不會|不必|沒有要|沒要|不用|不)(?:整個(?:團體|協會))?(?:要|辦|真的){0,2}(?:解散|收掉|清算)/g,'');
 if(/解散|清算/.test(noNeg)&&!/(?:解散|清算)(?:的|這種)?程序要(不要|不用)/.test(noNeg))return null;
 const site=/(?:服務|活動|照顧|關懷|社區|補助)(?:的)?(?:據點|站點|點)|據點|服務站/;
 const close=/(?:關掉|關了|停辦|停掉|不做|不續辦|不再辦|撤掉|停止|終止|結案|停了|停點|月底停|結束|收掉|不辦)/;
 const carry=prior?.mode==='funded-site'&&/^(?:承上|更正|補充|那|對|所以|如果|這筆|當時|確認)/.test(reduced)&&!/換一題|另問|換個問題|新題/.test(reduced);
 const known=assoc.test(reduced)||carry;
 const scope=site.test(reduced)&&close.test(reduced)&&/補助|縣府|核銷|撥款/.test(reduced)&&known;
 if(!scope&&!(carry&&(site.test(reduced)||/押金|員工|同一個點|同一筆|器材|設備|核銷|會費/.test(reduced))))return null;
 if(/只是改(?:到|成)|不是結束|不是停點|(?:不會|不打算|沒有要|不)(?:停止|停辦|關閉|關掉)|還會繼續在原處|(?:沒有|沒有領|不涉及|從未領)(?:政府|縣府)?補助.{0,8}(?:自己出|自籌)/.test(reduced))return null;
 const ending=/(?:員工|勞工|受僱|雇用|聘僱|人員|薪[資水]|工資|勞動契約|調到|調職|調動)/;
 const payment=/(?:會員費|會費|會員繳|自籌|自付)/;
 const deposit=/押金|保證金|租約|租金/;
 const box=/(?:設備|財[物產]|器材|桌椅|電腦|冷氣|冰箱)/.test(reduced)||carry&&prior.asset;
 const unsure=box&&/(?:不確定|不清楚|不知道|要怎麼分|是借的還是|是用補助買的還是)/.test(reduced);
 const unclear=unsure&&!/確認(?:這批|這些)?(?:器材|設備)[^。]+(?:購買|借用)/.test(reduced);
 const borrowedExact=/器材(?:是|的確是)向.{0,12}借|向原管理單位借用|設備(?:是|的確是)向.{0,12}借|是借來的/.test(reduced);
 const boughtExact=/器材(?:是|的確是)用補助購買|設備(?:是|的確是)用補助購買|確定是補助買/.test(reduced);
 const refs=[grants];
 const steps=[['先找原核定補助的承辦對帳','把核定函、撥款、已實支待核銷的憑證與尚未動用的補助分開列。適用屏東縣通案要點第8、8點之一時，按原補助機關核對應繳回的餘款與方式；不是將所有存款都退掉，也不把未核銷一律當作沒花。若原核定有個別條件，依該案處理。']];
 if(payment.test(reduced)||carry&&prior.payment){refs.push(societyFinance);steps.push(['會費及自籌款另列，不跟補助清算混在一起','團體繼續運作時，會員年費、章程規定及自籌帳不因停掉服務點便自動結清或退還。若另有退費需求，先看章程及依法通過的團體退費原則；有限定用途的款仍按原用途核對。']);}
 if(deposit.test(reduced)){steps.push(['租約押金另立帳，退還時再對帳','按租約、實際付款和押金來自補助或自籌核對；可回收押金先不要當作已花掉或能直接報銷的租金。還沒收到退款，就把應收／待退、證明和預計退回時間標明，將押金是否涉及補助核定用途向原承辦確認。']);}
 if(ending.test(reduced)){refs.push(serviceLoan);steps.push(['停點不等於終止雇用，已做的工資照契約及法律處理','團體續聘或調到其他點時，先核對勞動契約及勞基法第10條之1的調動原則，不藉停補助無故減薪或視為自動離職。已到期的工資依約依法支付；如真的要終止契約，另外確認法定事由、預告及適用的資遣義務。']);}
 if(box)steps.push(['器材要分來源，不先搬走或處分',borrowedExact?'依借用單找原出借單位點交並留歸還證明。':boughtExact?'查核定用途、使用年限和移轉限制，對照財產清冊及原機關書面規定，不自作主張移交。':'用補助買的查核定函和財產清冊；向機關借的按借用單點交給原出借者。尚未確認就先留存，不把兩者當成自有物。']);
 const out={direct:true,category:'補助據點｜結案及團體續辦',title:'只停補助據點，不是協會解散',summary:'先由團體現有的有權人核對原補助案。計畫的結案、協會帳務，以及仍在職員工，是三件不同的事。',steps,refs,liquidationPathContext:{mode:'funded-site',asset:box,payment:payment.test(reduced)||!!(carry&&prior.payment)},questionState:{focus:'cross-association-liquidation',domain:'funded-site-closeout'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(unclear)return {...out,choiceHeading:'這批器材是否已有來源資料？',choices:[{label:'用補助購買',question:'確認器材是用補助購買'}, {label:'向機關借用',question:'確認器材是向原管理單位借用'}]};
 return out;
}
function voluntaryPause(q,prior){
 const t=norm(q); if(!t||t.length>390||excluded.test(t.replace(/(?:不是|並非|非)(?:一般|普通|商業(?:同業)?)?(?:合作社|公會|工會)/g,'')))return null;
 const neg=/(?:不是|並非|沒有要|沒有打算|沒要|不打算|不想|不準備|先不|不會|不用)(?:依法|正式|辦理|辦)?(?:解散|清算)/;
 const undecided=/(?:不確定|不知道|想知道|還在考慮).{0,10}(?:要不要|該不該|需不需要)(?:辦)?解散/;
 const pause=/暫停(?:運作|活動|會務|營運|辦理活動)|暫時(?:沒|不)(?:活動|運作|辦活動)|休眠|先停(?:活動|會務|一陣子)|停(?:辦|了)所有活動|暫停接案/;
 const positive=t.replace(new RegExp(neg.source,'g'),'');
 if(undecided.test(t)||/解散|清算|廢止|撤銷立案/.test(positive)||/(?:縣府|主管機關|法院).{0,12}(?:命令|裁定|要求|限期|勒令|處分|通知).{0,12}(?:暫停|停業|停辦|停止)|(?:被|遭).{0,12}(?:要求|命令|限期|處分|暫停|停業|停止|停辦)|(?:公文|處分書|裁定|來函).{0,14}(?:寫|載|要求|命令|暫停|停止|停辦|停業)/.test(t))return null;
 const fresh=assoc.test(t)&&pause.test(t)&&neg.test(t);
 const follow=prior?.mode==='voluntary-pause'&&/^(?:那|補充|更正|如果|其實|目前|還有)/.test(t)&&/會址|改選|任期|停活動|縣府報/.test(t)&&!/欠薪|資遣|退費|房租|貸款|投資|新協會|改章程/.test(t);
 if(!fresh&&!follow)return null;
 const isAddress=/會址|地址|會場|場地|借地方/.test(t);
 const realMove=/(?:實際|正式)(?:搬|遷|變更)|會址(?:真的)?(?:已|要)搬/.test(t)&&!/不(?:是|會|用).{0,4}(?:正式|實際)|會址(?:沒|不)變/.test(t);
 return {direct:true,category:'協會會務｜自己暫停活動，不是解散',
  title:'暫停活動不等於解散，協會仍要依法辦會務',
  summary:'你說的是自己暫時不辦活動，不是解散。協會仍存續，不能因停活動就停開定期會員大會、把任期自動延長或改辦清算。',
  steps:[
   ['先維持應辦的大會和改選','依人民團體法第25條，定期會員（會員代表）大會每年開一次。理事、監事任期屆滿前一個月內辦理改選；確有困難可向原主管機關申請核准延長，最長三個月，不能自行展延。不因活動暫停就省略帳務和應報備事項。'],
   ...(isAddress?[['借會場和變更會址要分開',realMove?'若實際變更團體會址，即使新址是借用，也應由理事會決議後報原主管機關備查。先核對實際使用與章程載明的範圍；若涉及法院已登記資料，另外核對登記變更程序。':'只借場地開會、原登記會址沒變，不必因此辦會址異動；如果協會實際搬到借用地址，即使是借的，也應經理事會決議後報原主管機關備查。']]:[]),
   ['不用送解散文件，依實際事項分開報','暫停活動不是人民團體法第59條所列的解散事由，不走解散或清算。會員（會員代表）大會紀錄仍應如實留存並於閉會後30日內報主管機關備查；職員名冊或章程等法定異動另按規定報。'+(/補助|委託服務/.test(t)?' 已有補助或委託服務時，另按核定函、契約向原承辦確認哪些活動變更須先同意。':'')+' 若收到主管機關的停業或改善處分，應另看書面處分，不把它當成團體自己暫停活動。']],
  refs:[by('人民團體法第25、54、58、59條','D0050091'),by('人民團體會務輔導辦法第8、12條','D0020094'),{title:'人民團體選舉罷免辦法第21條：改選及展延',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?flno=21&pcode=D0050093'}],
  questionState:{focus:'association-voluntary-pause'},liquidationPathContext:{mode:'voluntary-pause'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function postDissolutionActors(q,prior){
 const t=norm(q).replace(/(?:不要|不必|不能|請勿|勿)(?:引用|套用|照搬|混用)(?:普通|一般)?合作社(?:的)?(?:清算|解散)?(?:規定|程序|法規|規則)/g,'');
 if(!t||t.length>410||excluded.test(t)||/破產|補助|勞工|欠薪|資遣|指定用途|去法院辦登記嗎|還沒解散|打算解散|想解散|停辦活動/.test(t))return null;
 const reassess=/^(?:更正|更正一下|不是|同一團體)/.test(t)&&!/(?:另問|換題)/.test(t);
 const knownClosed=/(?:已(?:經)?(?:依法|正式|決議|確認)?解散|解散後|解散了|正在清算|清算中)/.test(t)||reassess&&prior?.actorsClosed===true;
 const conditional=/(?:更正|重新確認)/.test(t)&&/(?:章程(?:沒有|沒|未)(?:定|寫|規定)清算|理事長確能處理)/.test(t)&&/清算/.test(t)&&/(?:縣府立案|沒有(?:辦)?法人登記|不是有法人登記)/.test(t);
 const closed=knownClosed||conditional;
 const judicialReg=/(?:法院登記的公益社團法人|法院登記的社團法人|法院已登記的協會|已(?:在|向)法院登記(?:為)?社團法人|已辦法院法人登記|有辦法院法人登記)/.test(t);
 const filed=/(?:只(?:有|是|辦)|僅(?:有|辦)?)(?:一般)?(?:縣府|主管機關)?立案|沒有(?:辦)?法人登記|未辦(?:法院)?法人登記/.test(t);
 const explicitlyNeg=!/^(?:換題|另問)/.test(t)&&/(?:不是|並非)(?:有|已辦)(?:法院)?法人登記/.test(t);
 const hasBoth=judicialReg&&filed&&/(?:甲.{0,155}乙|兩(?:邊|個|家|團體|案)|各自)/.test(t)&&!explicitlyNeg;
 const appointment=/(?:清算由誰|清算人|誰依法處理|由誰|先由誰|理事長確能處理|法院直接選|法院聲請)/.test(t);
 if(!closed||!appointment||(!assoc.test(t)&&!reassess)||!/(?:章程|總會|大會|理事|法院|主管機關|縣府)/.test(t))return null;
 if(!judicialReg&&!filed&&!explicitlyNeg&&!reassess)return null;
 const carryReg=reassess&&!filed&&!judicialReg&&!explicitlyNeg?prior?.reg:null;
 const registered=hasBoth||(!filed&&!explicitlyNeg&&judicialReg)||carryReg==='registered';
 const unregistered=hasBoth||filed||explicitlyNeg||carryReg==='unregistered';
 const unknown=!registered&&!unregistered;
 const reg=['法院已登記的社團法人','民法第37、38條：章程無特別規定且總會未另選，原則由董事（理事）清算；依該順序不能定出清算人時，由法院依法選任，不是縣府直接任命。依第40條，清算終結前在清算必要範圍內視為存續，不是可以繼續新會務。'];
 const unreg=['只有立案、未辦法院法人登記','人民團體會務輔導辦法第27條：先看章程或大會決議；章程未規定或大會無法召開，由理事長或章程所定代理人擔任清算人。兩者均無法依法產生，才由原主管機關選任並準用民法清算規定；不直接套法人法院選任或解散登記。若不確定代理人，先核對有效章程、代理順位及資格，不需提供個資。'];
 const debt=['各案都先處理現務、債權和債務','先結清現有事務、收應收及清償應付，整理文件和財產清冊，不先分錢。只有清償債務後的真正賸餘才依法律、章程或合法決議移交。'];
 const balance=['公益社團法人餘產不可分給個別會員','民法第44條：以公益為目的之法人，賸餘財產不得歸自然人或營利團體；未登記團體的賸餘處理依其適用規定、章程或決議，並向原主管機關確認。'];
 const state={org:true,actorsClosed:!!knownClosed,reg:registered&&!unregistered?'registered':unregistered&&!registered?'unregistered':null,realized:true};
 return {direct:true,category:'協會會務｜解散後誰辦清算',title:hasBoth?'兩個協會各自確認清算人，不先分財產':unregistered?'只有立案：先查章程、大會及理事長':'解散之後先定清算人，再處理財產',
  summary:conditional&&!knownClosed?'如果已依法解散，只有立案且章程未規定或大會無法召開時，由理事長或章程所定代理人擔任清算人；無法產生時由原主管機關選任。若尚未依法解散，先查解散程序，不把大會開不了當成已解散。':hasBoth?'已登記法人從章程、總會及理事順序確認；只有立案的團體按章程、大會及理事長或章定代理人確認。兩案皆先清償債務。':unregistered?'只有立案的團體，先查有效章程和大會決議。章程未定或大會開不了，才由理事長或章程所定代理人擔任；不能產生時找原主管機關，不直接找法院任命。':registered?'章程及總會未另定時，以理事為清算人；不能產生才由法院選任。先處理債務，不先把錢分掉。':'先保全帳冊、款項及債權資料，不先分錢。只需確認協會是否曾向法院辦法人登記；清算人依下列兩種情形分流。',
  steps:[...(registered||unknown?[reg]:[]),...(unregistered||unknown?[unreg]:[]),debt,...(registered||unknown?[balance]:[])],refs:[guide,civil],liquidationPathContext:state,
  questionState:{focus:'cross-association-liquidation',domain:'association-dissolution-estate'},
  ...(unknown?{choiceHeading:'協會有辦法院法人登記嗎？',choices:[{label:'有法院法人登記',question:'更正，協會已在法院登記為社團法人，依法已解散。請說明清算人。'},{label:'只有主管機關立案',question:'更正，協會只有縣府立案，依法已解散。請說明清算人。'}]}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function singleActivityWithoutDissolution(q){
 const t=norm(q);
 if(!t||t.length>410||!assoc.test(t)&&!/^更正/.test(t)||excluded.test(t)||/(?:已(?:經)?(?:依法|正式|決議)?解散|主管機關(?:已經|已)命令解散|不是只停課.{0,18}解散)/.test(t.replace(/(?:當成|當作|當)已(?:經)?解散/g,'')))return null;
 const activity=/(?:只|僅|這次|本週|本周|這(?:一|1)場|這(?:一|1)堂).{0,18}(?:取消|停課|停辦|課(?:程|費)|活動)|(?:停課|取消|停辦).{0,8}(?:一|1|單)(?:堂|場)|停課不是解散|(?:課程|活動)(?:收掉|取消|停辦)/.test(t);
 const noDiss=/(?:不是|並非|沒有|不曾|未)(?:把)?(?:整個|把|自行或被命令|自行或受命|經主管機關|大會解散決議、也){0,3}(?:協會|團體)?(?:正式|自行|被命令|受命令|要|辦){0,3}(?:解散|關掉)|沒有(?:會員(?:代表)?大會)?解散決議|協會(?:仍|還|照常)正常運作|協會照常運作|停課不是解散/.test(t);
 if(!activity||!noDiss||!/清算|補助|當(?:已|作|成)?解散|要(?:去|向)法院/.test(t))return null;
 const fees=/課(?:程|費)|報名費|預收/.test(t);
 const dues=/(?:一般|常年|這期|一期)?會費/.test(t);
 const subsidy=/補助|核銷/.test(t);
 const steps=[
  ['不用選清算人或走法院','只取消一場活動，不是人民團體法第59條列的解散。繼續以協會名義按規定保管立案證書、圖記與帳簿，不要當作已進入清算。'],
  ...(fees?[['先找協會主辦人核對這一堂的費用','保留原通知、報名條件及付款證明，確認改期、補課或退款的方式與金額；不要把課費和一般會費混算。']]:[]),
  ...(dues?[['一般會費另按章程及退費原則','停課不等於會員退會，也不當然退整期會費。由協會核對章程及已通過的退費原則。']]:[]),
  ...(subsidy?[['補助按原核定條件處理','核對核定函、已支用未核銷及未用款，向原補助機關承辦確認停課、變更和核銷。不把補助餘款當作可直接退課費的自有款。']]:[])
 ];
 return {direct:true,category:'協會活動｜單場取消，不是團體解散',title:'單場停課不等於協會解散，不辦清算',
 summary:'不用選清算人，也不用因這一堂課取消而去法院辦清算。協會仍正常運作；課程收費、一般會費和補助依原規定各自處理。',steps,refs:[people,...(subsidy?[grants]:[]),...(dues?[societyFinance]:[])],questionState:{focus:'cross-association-liquidation',domain:'association-activity-only'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q,prior){
 const activity=singleActivityWithoutDissolution(q);if(activity)return activity;
 const pause=voluntaryPause(q,prior);if(pause)return pause;
 const actors=postDissolutionActors(q,prior);if(actors)return actors;
 if(prior?.mode==='voluntary-pause')prior=null;
 const funded=fundedSiteClose(q,prior);if(funded)return funded;
 if(prior?.mode==='funded-site')prior=null;
 const raw=norm(q);
 /* 第284輪：只問「解散後捐給別的協會可以嗎」不必先問法人登記，交給剩餘財產直接答案（答案內已分登記與否說明） */
 if(!prior&&!/(法人|登記|證書|清算人|表決|票|人數|幾人)/.test(raw)&&/(解散|結束|收掉)(?:了)?(?:後|以後|之後).{0,2}(?:捐給|捐出去|轉贈)/.test(raw)&&/(別的|其他|另一個|別家)(?:協會|團體|社團|單位)/.test(raw))return null;
 if(/(?:不是|並非|沒有)解散/.test(raw)&&/(?:取消|停辦).{0,12}(?:活動|課程)|(?:活動|課程).{0,10}(?:已取消|停辦)/.test(raw)&&/報名費|課程費/.test(raw)&&!/合作社|信合社|公會|財團法人/.test(raw))
  return {direct:true,category:'活動取消｜報名費',title:'只取消活動：先跟主辦方核對報名費退款',summary:'取消單場活動，不是團體解散，不辦法人清算。先看是主辦方取消、延期還是參加者退出，並核對退款通知、報名條件及實際付款。',steps:[['保留原報名資料及付款憑證','請主辦方說明退款金額、時間與方式；不能把原報名費自行轉成捐款或把它當整個團體的餘產。不在公開對話貼完整帳號或收據。']],refs:[],questionState:{focus:'cross-association-liquidation'}};
 /* 每日巡檢 2026-12-10：「會員剩幾個人會被解散」問人數下限，不是解散表決門檻，交給規則層直答 */
 if(!prior&&/會員.{0,4}(剩下|只剩|剩|不到|少於|低於|不足|太少).{0,16}(被解散|被廢止|被撤銷)/.test(raw)&&!/表決|同意|出席|大會|決議|清算|財產|欠|債|法人|合作社|公會/.test(raw))return null;
 const s=parse(q,prior);if(!s)return null;
 const make=(title,summary,steps,refs)=>({direct:true,category:'協會會務｜解散、清算與財產',title,summary,steps,refs,liquidationPathContext:s,questionState:{focus:s.plainDissolution?'cross-association-liquidation':'compound',domain:'association-dissolution-estate'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
 const pending=make('先確認團體與法人登記情況','如果是協會自行決議解散，要由會員（代表）大會決議，不能只靠理事會；也不要先分會費、移轉財產或關戶。法院法人登記會影響表決和清算程序。',[],[people,guide,moi]);
 if(!s.org&&!s.reg)return {...pending,choiceHeading:'你問的是哪一類團體？',choices:[
  {label:'一般協會，已辦法院法人登記',question:'確認一般協會已辦法院法人登記'},
  {label:'一般協會，只有縣府立案',question:'確認一般協會只有縣府立案，未辦法人登記'},
  {label:'一般合作社',question:'一般合作社解散，社員大會的表決門檻和剩餘財產怎麼處理？'}
 ]};
 if(!s.reg&&s.votes&&!s.counts&&!s.debts&&!s.assets&&!s.account&&!s.filing)return {...pending,title:'協會解散要多少人同意：只有縣府立案和已辦法人登記的門檻不同',summary:'解散一定要由會員（會員代表）大會決議，不是理事會或理事長可以決定。門檻看協會有沒有辦過法院的社團法人登記：\n只有縣府立案、沒有法人登記的一般協會：會員（會員代表）要過半數出席，出席人數三分之二以上同意（人民團體法第27條第5款）。\n已辦法院社團法人登記的：民法第57條另規定要全體社員三分二以上之可決；實務上先以全體合格社員三分之二以上同意來準備，並請向法院確認。\n請選一個，小屏再把細節說清楚。',choiceHeading:'有沒有向法院登記為社團法人？',choices:Object.entries(options).map(([k,l])=>({label:l,question:k==='registered'?'確認已辦法院法人登記':'確認未辦法院法人登記'}))};
 if(!s.reg)return {...pending,choiceHeading:'有沒有向法院登記為社團法人？',choices:Object.entries(options).map(([k,l])=>({label:l,question:k==='registered'?'確認已辦法院法人登記':'確認未辦法院法人登記'}))};
 const reg=s.reg==='registered';
 const count=s.counts;
 const numeric=count?(' 你提供全體'+count.total+'位、出席'+count.present+'位、贊成'+count.yes+'票。'):'';
 const unregVote='若各項資格、通知和票數依法有效，未辦法院法人登記的一般協會依人民團體法第27條，應超過應出席者半數出席，再由出席者三分之二以上同意。'+(count?(' 依這組數字應至少'+(Math.floor(count.total/2)+1)+'位出席、在'+count.present+'位有效出席時須'+Math.ceil(count.present*2/3)+'票贊成。你提供的數字'+(count.present>count.total/2&&count.yes>=Math.ceil(count.present*2/3)?'達到':'未達')+'這組人數門檻；是否已合法解散仍要另看程序。'):'');
 const regVote='已辦法院法人登記：民法另有全體社員三分之二可決的規定（第57條）。依內政部 Q131 和法院登記指引，先以全體合格社員（會員）三分之二以上同意來準備。'+(count?' 依這組數字要'+Math.ceil(count.total*2/3)+'票；'+count.yes+'票'+(count.yes>=Math.ceil(count.total*2/3)?'已達':'尚未達')+'此門檻。':'')+'法務部曾就個案說明人民團體程序先適用人民團體法第27條，其算法是過半出席、出席者三分之二同意。兩個算法不同，不宜只採較低門檻便認定法院會准；帶章程、有效會員名冊及表決資料向原主管機關和管轄法院核對。';
 const county=['另向原立案主管機關送大會紀錄與財務資料','大會會議紀錄依會務輔導辦法第12條於閉會後30日內報備查。另依主管機關要求備妥解散決議與日期、清算人、資產負債及決算表冊、財產歸屬清冊、立案資料及個案附件。內政部 Q131 是一般程序參考，屏東地方團體請向原立案承辦確認表件及送件方式，不直接套其他機關的清單。'];
 const person=reg?['已登記：先從章程、總會及董事確認清算人','民法第37、38條：除章程另有規定或總會另有決議，以董事為清算人；仍不能確定，才由法院依法選任。民法第42條：依章程或總會決議解散，董事於解散後15日內報告法院。這不同於清算人依非訟事件法第88條申請解散登記，及第91條在清算終結後的登記。請分開備文件向管轄法院確認；不拿其他種類公司的期限代入。']:['未登記：依章程或大會決議辦清算','依會務輔導辦法第27條，先按章程或會員（代表）大會決議。章程未規定或大會無法召開時，由理事長或章程所定代理人擔任；不能產生時由主管機關選任，並準用民法清算規定。這不是社團法人在法院的解散與清算終結登記，不套董事向法院報告的15日。'];
 const order=['先收款、清理各類債務，再談普通賸餘','由有權的清算人收回應收、處理未了契約和應付廠商、員工、租金等，保存帳冊、憑證及債權證明。不要自行約定所有欠款同順位，也不要把尚未核對的應收或求償算成已可贈與的現金。'];
 const balance=['沒有自動移轉給新協會','先按規定處理借用、補助、指定用途及欠款等；只有確定屬於原團體自有、無用途限制且清債後的賸餘才討論歸屬。'+(reg?'依民法第44條，先看特別法，再依法依章程或總會決議；無適用法律、章程規定或有效決議時，歸法人住所所在地的地方自治團體。公益法人不得歸自然人或營利團體（指賸餘財產）；即使章程說按已繳會費比例分給個人會員，也不能照分。':'未登記團體先查章程、大會決議及適用規定，向原主管機關確認接收對象；不直接套用法人歸屬規則。')+' 新團體不會因名稱相近而承接。'];
 const steps=[];
 if(s.votes||!s.realized)steps.push(['先確認解散決議，以及以哪個人數為分母',numeric+(reg?regVote+(s.otherExample?' '+unregVote:count?' 若按人民團體法第27條的算法，這組數字'+(count.present>count.total/2&&count.yes>=Math.ceil(count.present*2/3)?'達到':'未達')+'人數門檻。':''):unregVote)]);
 if(s.written)steps.push(['書面同意不能先當作取代大會','法務部法律字第11003504230號說明，民法第57條是否能僅以書面通訊議決，實務見解並不一致；涉及人民團體程序時，另須確認適用的會員大會規則。不要把修章或選舉的書面作法直接套來解散。']);
 if(s.proxy)steps.push(['先核對委託與有效票數','不要把收來的委託書一律算進出席和贊成票。開會前，拿章程、會員名冊及委託資料向主管機關確認；有法院法人登記時，另確認法院所需的決議證明。']);
 steps.push(person,county);
 if(s.debts||s.assets||s.account){
  steps.push(order);
  if(s.staff)steps.push(['員工債權的法定順位另核','勞基法第28條為特定欠薪、退休金與資遣費規定受償順位；請把薪資期間及有據的款項分列，由有權清算人核對，必要時洽勞工主管機關。不能視成一般租金，也不能說所有欠薪都取得相同優先順位。']);
  if(s.borrowed)steps.push(['公所或其他機關出借的器材不能送人','公所借來的桌椅或電腦不等於團體自有資產。對借用單與財產卡，依約向原出借單位辦歸還，不移交給新協會。']);
  if(s.grant)steps.push(['縣府補助設備、未支用餘額分開列','已用補助買的設備先查核定函、財產清冊、用途或年限及移轉限制，由清算人向原補助機關確認，不一概贈與或一概繳回。未用完的補助經費，若適用屏東通案要點第8點之一，依規定繳回；已支用但未核銷款另外對帳。']);
  if(s.restricted)steps.push(['指定用途的捐款、捐物不能改送給不相關的新團體','對捐贈約定、收據、財產或物資清冊，不能因解散自行改變幫助長者等用途。若屬核准公益勸募或有返還條件，另依適用的法令及捐的條件處理；不將指定款視作一般會費。']);
  if(s.deposit)steps.push(['押金可能是應收，也可能是應付','對契約和金流確認是團體已付、可收回的押金，還是代收須返還的款項；不要和租金、會費或可分的賸餘混列。']);
  steps.push(balance);
  if(s.account)steps.push(['不要先把帳戶、存款或定存轉給新協會','開完大會不代表能立刻結清或銷戶。'+(reg?'已登記法人在清算終結前，民法第40條只在清算所需範圍內視為存續，不因此能以原團體名義接新業務。':'')+'由有權清算人保留經核對的收付款途徑，待收款、清債、對帳和賸餘處分完成，再按銀行及承辦所需的證明辦理結清；定存另看契約。']);
 }
 return make(reg?'已辦社團法人登記：按法院和主管機關兩條程序':'僅立案、未辦法院登記：按團體章程及主管機關程序',reg?'這是法院已登記的社團法人。解散表決、法院登記、清算和最後資產歸屬是不同步驟；不要先移轉財產。':'你說只有立案，沒有辦法院法人登記。先走適用的會員大會解散及原主管機關程序，不照搬社團法人法院登記；不要先關戶、轉款或分財產。',steps,[people,guide,moi,...(reg?[civil,civilProcedure,court,view]:[]),...(s.written&&!reg?[view]:[]),...(s.grant?[grants]:[]),...(s.staff?[labor]:[])]);
}
if(typeof module==='object'&&module.exports)module.exports={route};
else {root.verifiedAssociationLiquidationPath=route;root.verifiedPostDissolutionActors=postDissolutionActors;root.verifiedSingleActivityWithoutDissolution=singleActivityWithoutDissolution;}
})(typeof window==='object'?window:globalThis);
