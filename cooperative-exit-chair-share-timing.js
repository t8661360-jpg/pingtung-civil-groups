(function(root){
'use strict';
const rules={title:'合作社法第26、27、30、32、34、35條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const voteLaw={title:'合作社法第11、49、50條：社員與準社員的表決資格',source:rules.source};
const jobs={title:'合作社選舉罷免辦法第7、8條：出缺、辭職與交接',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'};
const member=['出社生效看退社原因、章程與日期，不看錢有沒有到帳','依合作社法第26、27條，自請退社原則在年度終了辦理，須三個月前提出書面請求；章程可延長，自然人最長六個月、法人社員最長一年。只提出退社，不等於當天已生效。核對章程、送達紀錄、年度終了日與社員名簿。'];
const capital=['股金依出社後的另一套程序計算','依第30條，出社社員可按章程請求部分或全部股金；以營業年度終了時財產為原則，章程另定從之。不要把「哪天出社」改成「哪天收到股金」，也不先承諾原額全退或指定到款日。'];
const office=['若是理事會主席，還要另查職務與交接','依合作社法第32、34條，理事由社員中選任，由理事依法代表；不能只看股金沒領就繼續以社員或主席名義行使權限。如另有書面辭去主席或理事職務，選舉罷免辦法第8條是送達合作社社址時生效；確有出缺，依第7條及章程辦理遞補或補選、交接。勿把退社日、辭職日、股金到款日混成同一天。'];
function earlyExitAssembly(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>225)return null;
 const clean=t.replace(/(?:不是|並非|不屬於)(?:一般)?(?:信用合作社|信合社)(?=$|[,，。；;:：、!?！？]|而是|是)/g,'');
 const scope=clean.replace(/(?:理事會)?主席(?:說|表示|認為|要求|問|主張|想)/g,'');
 if(!/(?:一般|普通|勞動|消費|生產|運銷|供給|利用)?合作社/.test(clean)||/信用合作社|信合社|協會|公會|工會|互助社|準社員|主席|理事會|監事會|社務會|除名|死亡|過世|清算|解散|改選|遞補|公積金|決算|合併/.test(scope))return null;
 if(!/退社|退社員|出社|(?:年底|明年|月底|年度終了).{0,6}(?:才退|退出)|年度終了.{0,8}退|社員.{0,16}(?:說|表示|想|打算|準備)(?:要)?退(?=但|[,，。；;、]|尚|還|$)/.test(clean))return null;
 const explicit=/尚未生效|還沒(?:有)?生效|尚未到(?:年底|年度)|還沒到(?:年底|年度)|不到(?:會計)?年度底|仍在年度內|(?:年底|明年|月底|年度終了)才(?:退|出社|會生效|生效)|年底退|年度.{0,5}最後一天|目前尚未出社|還沒(?:真的|正式|完全|實際)?出社|書面(?:早|已|先).{0,5}(?:寄|交|送)|書面預告|書面.{0,8}(?:提出|申請)|(?:昨天|今天|上週|上禮拜|前幾天|剛).{0,10}(?:申請|提出|寄|交)|(?:口頭|今天說|沒(?:有)?書面|未提出書面|沒有交書面)/.test(clean);
 const effective=/(?:確定|已經|已)(?:完成退社|合法退社|不再是社員)|退社.{0,4}(?:已|確定)生效/.test(clean)&&!/(?:還沒|尚未|未曾).{0,4}生效/.test(clean);
 if(!explicit||effective)return null;
 const vote=/投票|表決|(?:能不能|可不可以|能|可以|准不准|並)投(?:嗎|[?？,，。；;]|$)|列入|劃掉|剔除|排除|刪除|移出.{0,4}名冊|名冊.{0,8}移出/.test(clean);
 const proxy=/代理|委託|代出席|代投|幫投|替.{0,4}投|(?:請|可|能).{0,8}替|已代(?:了)?一/.test(clean);
 const shares=/股金|股款|社股|退股/.test(clean);
 if(!(vote&&(proxy||shares)||proxy&&shares)||!/大會|名冊|投票|表決/.test(clean))return null;
 const sameTwo=/代(?:理)?(?:兩|二|2|二位|另).{0,3}(?:人|個|位|社員)|代我和另|代理我和|替我跟另|已代理|已代(?:了)?一|兩份委託|一人代兩/.test(clean);
 const nonMember=/(?:不是|並非|不算|非|未入社)(?:同社|本社)?社員|不具社員資格/.test(clean);
 const namedMember=!nonMember&&/太太也是社員|配偶也是社員|本身(?:就是|是)社員|另一(?:位|個)社員/.test(clean);
 const direct=nonMember?'非社員的家人不能替你代理。'+(/太太|配偶/.test(clean)?'太太或配偶也要有本社社員資格，不能只憑夫妻關係代投。':''):sameTwo?'同一位合格社員最多代理一人，不能替兩名社員。':namedMember?'對方仍須是本社合格社員，才可能依書面委託代理。':'不能到場時，要以書面委託本社其他合格社員；每位只能代理一人。';
 return {direct:true,category:'合作事業｜尚未出社的社員大會',title:'社員大會投票先看退社是否生效，代理與股金分開',
 summary:'只提出退社，不等於立即失去社員資格。如果大會當天退社尚未生效、也沒有其他影響資格的事實，不應只因申請退社就從名冊剔除；仍按有效社員資格投票。'+(proxy?' '+direct:''),
 steps:[member,
  ['書面代理限合格社員、一人只能代理一人','社員不能親自出席社員大會時，依第50條書面委託本社的其他合格社員；非社員的家人不能代。受託人已替一位社員代理，就不能再接第二份。核對受託人、委託書及本次大會名冊，不把同一份票重複計入。'],
  ...(shares?[[capital[0],capital[1]+' 會計年度結束前可以先問清章程和申請方式，但不把預估股金當成已到期退還。']]:[])],refs:[rules,voteLaw],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function completedExitRights(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>230)return null;
 const clean=raw.replace(/(?:不是|並非|不屬於)(?:一般)?(?:信用合作社|信合社)(?=$|[,，。；;:：、!?！？]|而是|是)/g,'').replace(/(?:原本|原先|先前)?以為.{0,8}(?:信用合作社|信合社)[,，。；;](?:其實)?不是[,，。；;](?=(?:後來|實際|確認|確定|我們))/g,'');
 if(!/合作社/.test(clean)||/信用合作社|信合社|互助社|協會|公會|工會|準社員|死亡|身故|過世|除名|解散|清算|社務會|理事會|監事會|公積金/.test(clean))return null;
 const confirmed=/(?:確定|已經|已)(?:於|在)?(?:去年|今年|上個|上個月|其)?(?:年底|年度終了(?:時)?|完成|正式|確實|順利)?(?:已)?(?:退社|出社)|(?:退社|出社).{0,8}(?:確定生效|已生效|已經生效|已完成)|(?:年度終了|年底).{0,6}(?:退社已生效|確定出社|已退社|已出社)/.test(clean);
 const uncertain=/(?:還沒|尚未|未曾|不確定|不知|不知道|沒有)(?:是否|已經|已)?(?:完成|確定|真正|正式|真的|實際|依法|辦理)?(?:生效|退社|出社)|(?:退社|出社).{0,4}(?:是否生效|還沒生效|尚未生效)|(?:尚未|還沒|未|沒)到(?:年底|年度終了)|只有.{0,6}(?:提出|送件|申請)|(?:生效|退社|出社).{0,6}(?:證明|公文).{0,7}(?:未收到|沒收到|還沒|還未)/.test(clean);
 if(!confirmed||uncertain)return null;
 const right=/投票|表決|代投|代理|委託|能投(?:嗎|[?？])/.test(clean);
 const roster=/名冊|名簿|名單|列名|上面還有我|舊冊/.test(clean);
 const shares=/股金|股款|社股|股本/.test(clean);
 const offset=/抵銷|抵扣|扣抵|抵欠|抵.{0,8}(?:欠款|債務|欠社|積欠)|(?:欠款|欠費|債務|欠社).{0,10}(?:扣|抵|沖)|(?:股金|股款|社股|股本).{0,12}扣/.test(clean);
 // Do not replace the established standalone answers for refund, eligibility or effective-date questions.
 if(!right||!(roster||shares&&offset))return null;
 return {direct:true,category:'合作事業｜已出社後的表決與股金',title:'確定已出社：舊名冊或委託書不能保留投票權',
  summary:'如果退社已經依法生效，就不能再以社員身分出席表決或委託代投；名冊還有名字，不會讓資格繼續。'+(shares&&offset?' 已繳社股也不能直接抵欠款，退還股金另算。':''),
  steps:[
   ['先核實生效日，照實更正名冊','按合作社法第26、27、49、50條，核對有效社員及出社日期，保留更正紀錄。不把舊名冊或舊委託繼續計入社員大會的出席或票數；如已投票或影響決議，保留原紀錄，不自行補簽或改票，先向主管機關核對處理。'],
   ...(shares&&offset?[['已繳社股、退還股金和欠款是不同項目','合作社法第18條不許以已繳社股金額抵銷對合作社或其他社員的債務。不要把已繳股本直接當作清償。出社後如依法及章程另有到期的金錢返還請求，是否可與另一筆債權抵銷，需要另外核對雙方債權、到期和適用限制；不能只憑舊繳款單或社方通知就扣。']]:[]),
   ...(shares?[capital]:[])
  ],refs:[{title:'合作社法第18、26、27、30、49、50條',source:rules.source}],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const voting=/投票|表決|投一票/.test(t);
 const refund=/股金|股款|社股|退股/.test(t);
 const timing=/沒領|未領|未退|還沒.{0,4}(?:領|到帳|退)|才算|才生效|先等|哪天生效|影響.{0,5}生效|還放在/.test(t);
 const exit=/退社|出社|退社員|已(?:經)?不是社員/.test(t);
 if(!t||t.length>240||!/合作社|社員/.test(t)||!exit||!refund||!(timing||voting)||/信用合作社|信合社|互助社|協會|公會|工會|除名|清算|死亡|社員代表大會/.test(t))return null;
 const isOffice=/主席|理事|監事/.test(t);
 // An explicit correction such as「不是只有送申請」does not indicate a pending application.
 const evidence=t.replace(/不是(?:只|僅)(?:是|有)?.{0,4}(?:申請|請求書|送件)/g,'');
 const pending=/只.{0,5}(?:交|送|提交|提出)|尚未生效|還沒生效|還沒到年度終了|還沒到年底|剛(?:送|交|提出)|尚未退社|還沒退社/.test(evidence);
 const negated=/是否已生效|不確定.{0,8}(?:生效|退社|出社)|不知.{0,8}(?:生效|退社|出社)|不是已(?:經)?退社|不是已生效/.test(t);
 const effective=!pending&&!negated&&/(?:退社|出社).{0,5}(?:已生效|確定生效)|已(?:經)?生效|退社已經完成|(?:確定)?已(?:經)?(?:退社|出社|不是社員)/.test(t);
 const role=isOffice?'理事會主席':'社員';
 const voteQuery=voting?'社員大會能不能投票？':'要等到何時才算出社？';
 const choices=[
  {label:'只有提出，還沒生效',question:'合作社'+role+'只提出退社、還沒生效，股金未領，'+voteQuery},
  {label:'退社已經生效',question:'合作社'+role+'退社已生效，股金未領，'+voteQuery}
 ];
 const ans=voting?(effective?'退社已生效就不能再以社員身分投票，股金還沒退也一樣。':pending?'若大會當天退社仍未生效、仍具表決資格，就可以投票；不以股金是否到帳判斷。':'投票看大會當天是否仍具社員表決資格，不看股金是否到帳。'):
  pending?'如果只送書面請求、法定或章程的退社時間還沒到，不能先當成已退社；原因不是股金沒領。':effective?'如果退社已依法生效，不用等股金到帳才出社；股金請求另按章程。':'不用等領股金才算出社。要先核對退社何時依法生效，股金返還另外按章程及第30條辦。';
 const vote=['大會表決看當日資格','依合作社法第49條，社員大會由具表決資格的社員行使表決權。已退社者不再以社員身分表決；只交書面請求而尚未生效者，請核對大會當日的社員資格及名簿。準社員本來就沒有表決權（第11條）。'];
 const pay=['可依章程請求，不等於可以要求今天付款','退社生效後，可按章程請求退還部分或全部股金。第30條原則以合作社營業年度終了時的財產計算，章程另定從之；這是計算基準，不是第30條規定的統一付款日。請對照章程與合作社的返還程序，不能僅憑「已退社」認定今天必須付款。'];
 return {direct:true,category:'合作事業｜出社、股金與'+(voting?'表決':'職務'),title:voting?'合作社退社後能否投票，與股金何時退是兩回事':'合作社退社生效，與股金何時到帳不同',summary:ans,steps:[...(voting?[vote]:[]),member,voting?pay:capital,...(isOffice?[office]:[])],refs:[rules,...(voting?[voteLaw]:[]),...(isOffice?[jobs]:[])],questionState:{focus:'compound'},...(!pending&&!effective?{choiceHeading:'目前退社到哪一步？',choices}:{})};
}
// Keep a member's share accounting separate from winding up the entire co-op.
function ordinaryExitWithAccounting(question){
 const t=String(question??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>390)return null;
 const scope=t.replace(/(?:不是|並非|不屬於)(?:一間|一家)?(?:普通|一般)合作社(?=[，,。；;]|而是|是|$)/g,'').replace(/(?:不是|並非)(?:一般|普通)?協會(?=[，,。；;]|而是|是|$)/g,'');
 if(!/(?:普通|一般)合作社|(?:勞動|消費|生產|運銷|供給|利用)合作社/.test(scope))return null;
 if(/信用合作社|信合社|聯合社|保險合作社|協會|公會|工會|農會|漁會|準社員|除名|死亡|過世|主席|代表委託|代理|罷免|補選|改選|公積金|公益金|繼承|交接|退社已生效/.test(scope))return null;
 const clean=scope
   .replace(/(?:不是|並非|沒有|沒|不)(?:合作社|全社|整個社|社裡)?(?:要|在辦|打算|辦理|會)?(?:解散|清算)(?=[，,。；;！？?!]|而是|是|$)/g,'')
   .replace(/(?:已繳|已經繳的|我的|原本的|本人)?(?:股金|股款|社股)(?:何時|什麼時候|哪時|哪天|要何時|怎麼|如何|何時才|何時能|何時會)?(?:才|先)?清算/g,'股金結算');
 if(/解散|清算|餘產|清算人/.test(clean))return null;
 const exit=/自願(?:退社|退出)|自請(?:退社|出社)|社員.{0,12}(?:自己|自願|打算|想|準備|要).{0,6}(?:退社|退出)|(?:想|要|辦|申請|提出|確定要|怎麼|如何).{0,5}退社/.test(clean);
 if(!exit)return null;
 const filing=/幾(?:個)?月前|提前多久|書面期限|書面|申請日|生效|章程.{0,9}(?:拉長|延長)|哪一天退/.test(clean);
 const shares=/股金|股款|社股|退股/.test(clean);
 const offset=/抵(?:銷|消|欠|款|債|掉)|(?:拿|用).{0,7}(?:來)?抵|欠(?:款|合作社|錢)|抵債/.test(clean)&&shares;
 const voting=/投票|表決/.test(clean);
 const tags=[filing,shares,voting,offset].filter(Boolean).length;
 if(tags<2||!shares)return null;
 return {direct:true,category:'合作事業｜普通合作社自願退社',title:'個人退社，與全社解散清算不同',
  summary:'不是一送申請就退社。普通合作社的社員原則在營業年度終了時退社，須於三個月前提出書面請求。'+(offset?'已繳股金也不能直接抵欠款。':''),
  steps:[['先查章程、年度末日與收件日','依合作社法第27條，章程可把提前期間延長至六個月；法人社員可延至一年。向社方核對實際年度、收件日期及生效日，保留書面收件紀錄。'],
   ...(voting?[['大會當天仍具社員資格才可投票','如果投票日退社還未生效且仍具表決資格，可依法表決。已生效就不能再以社員身分投票，股金尚未退也不延長會籍。']]:[]),
   ['股金要退多少，不等於哪天發錢','依第30條，出社後可按章程請求部分或全部股金；計算原則以合作社營業年度終了時財產為準，章程另定從其規定。實際給付時間請另核章程與社方程序，不把年度終了或申請日當成一定到帳日。'],
   ...(offset?[['股金與欠款要分開','依第18條，已繳社股不得抵銷對合作社或其他社員的債務。請社方列出股金與欠款的個別明細，不以退社或帳上扣除代替合法清償程序。']]:[])],
  refs:[{title:'合作社法第18、26、27、30、49條',source:rules.source}],questionState:{focus:'cooperative-ordinary-exit-share-accounting'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,earlyExitAssembly,completedExitRights,ordinaryExitWithAccounting};return;}
root.verifiedCooperativeExitShareTiming=route;
root.verifiedCooperativeOrdinaryExitWithAccounting=ordinaryExitWithAccounting;
root.verifiedCooperativeEarlyExitAssembly=earlyExitAssembly;
root.verifiedCooperativeCompletedExitRights=completedExitRights;
})(typeof window!=='undefined'?window:globalThis);
