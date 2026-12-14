(function(root){
'use strict';
const coop={title:'合作社法第11、14、18–27、30、36、37條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const credit={title:'信用合作社法第12條之1：退社、退股計算及給付',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0380058&flno=12.1'};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
const cType=/信用合作社|信合社/;
const gType=/一般(?:[\p{Script=Han}]{0,6})合作社|(?:消費|勞動|生產|運銷|照顧服務)合作社|有限責任合作社|保證責任合作社|無限責任合作社/u;
const noCloseRE=/(?:不是|不會|並未|沒有(?:要)?|不打算|並非|不辦|不用|尚未|未曾|沒(?:有)?打算|不考慮|不)(?:全社|整(?:個|間)社|在辦|要)?(?:解散|清算)|(?:解散|清算)(?:是不可能的|沒有要辦|先不辦)|(?:社|合作社)還在營業/g;
const genuine=/(?:確定|已經|已|決議|命令|公告|正式|打算|要|須|準備|全社)(?:依法|辦理|通過)?(?:解散|清算)|(?:解散|清算)(?:了|人|之後|後|事務|登記)|餘產/;
const deathRE=/過世|喪生|死亡|亡故|身故|繼承|遺產/;
const stockRE=/社股|股金|股款|退股|股份|股息/;
const debtRE=/代墊|抵銷|抵充|抵扣|抵帳|拿.{0,8}抵|欠(?!缺)|債[權務]|貨款|房貸|貸款|定存|存款|質押/;
const profitRE=/盈餘|結餘|按(?:社員)?交易|按(?:採購|購買)量|公積金|公益金|股息/;
const clean=t=>t.replace(noCloseRE,'');
function underDiscussion(q){
 const t=norm(q);if(clean(t)===t)return false;
 return !genuine.test(clean(t));
}
function readType(t){
 const cleanType=t.replace(/(?:不是|並非|不屬於|不算)(?:一家|一間)?(?:信用合作社|信合社|一般合作社)/g,'');
 if(cType.test(cleanType)&&gType.test(cleanType))return null;
 if(cType.test(cleanType))return 'credit';
 if(gType.test(cleanType))return 'general';
 return null;
}
function parse(raw,prior){
 const t=norm(raw);
 const follow=prior&&/^(?:(?:等等|啊)?(?:更正(?:一下)?|補充(?:一下)?|改成|不是|其實|確認|選擇))/.test(t)&&/(?:信用合作社|信合社|一般合作社|消費合作社|過世|自願退社|自己退社|全社解散)/.test(t)&&t.length<95;
 if(follow){
  const b=readType(t);
  const mode=/不是(?:全社)?解散|(?:自己|本人|自願|自請)退社/.test(t)?'exit':/全社解散|(?:確定|已經)解散/.test(t)?'close':deathRE.test(t)?'death':null;
  return {...prior,type:b||prior.type,mode:mode||prior.mode,agent:/不是(?:請)?家人代領|自己(?:領|辦|退社)/.test(t)?false:prior.agent};
 }
 if(t.length>410||!/合作社|信合社/.test(t)||/農會|漁會|保險合作社|聯合社|公會|工會|財團法人|協會|有限公司|股東/.test(t))return null;
 const inactive=underDiscussion(t), realClose=genuine.test(clean(t))&&!inactive;
 if(realClose)return null;
 const type=readType(t), debt=debtRE.test(t), death=deathRE.test(t);
 const explicitExit=/退社|出社|退股|退出|不做社員|社員.{0,8}離開/.test(t);
 const refund=stockRE.test(t);
 const money=/結餘|盈餘|公積金|公益金/.test(t);
 /* 第293輪：只問「可以退社嗎／想退出合作社」（沒問股金、過世、欠款、沒指明信合社），交給 round-fixes 直接回答（合作社法第27、30條），不先反問種類 */
 if(explicitExit&&!refund&&!death&&!debt&&!money&&type===null&&t.replace(/[，,。？?！!]/g,'').length<=20&&!/(信用|解散|清算|再入社|理事|監事|代理|委託)/.test(t))return null;
 const operation=money&&/(?:分|提撥|交易額|怎麼算|彌補|公積金).{0,7}|營業/.test(t);
 if(!explicitExit&&!(death&&(refund||debt||/代.{0,4}投票/.test(t)))&&!(operation&&(!/解散|清算|餘產|剩餘財產/.test(t)||inactive)))return null;
 if(type==='credit'&&!explicitExit)return null;
 /* 交叉巡檢第32輪：問退社後還能不能當理事監事、多久可以再入社（沒有問股金退還），交給 round-fixes */
 if(/(?:當|擔任|選|繼續當).{0,3}(?:理事|監事)|再(?:請)?入社|重新入社|再加入/.test(t)&&!/股金|退錢|退還|股款|社股/.test(t))return null;
 // Leave specialized meeting continuity, resignation and data-disclosure cases with their existing routes.
 if(/(?:理事會主席|理事長|監事|理事).{0,7}(?:辭|離職|卸任)|辭(?:掉|去|了).{0,8}(?:主席|理事長|理事)|(?:社員大會|社務會).{0,13}(?:法定人數|仍列入|要算|要扣|算我|扣人數|出席|表決)|(?:公告|公開|公布|貼網|上網).{0,9}(?:欠|名冊|名單)|(?:股款|股金|欠繳).{0,9}(?:上網|公布|公開|貼網)/.test(t))return null;
 if(type==='credit'&&!inactive&&!/房貸|貸款|質押|一(?:起|併).{0,5}(?:抵|扣)|代領|代辦|授權|委託/.test(t))return null;
 if(/除名|被(?:退社|踢出)|要把.{0,8}(?:趕走|退社)/.test(t)&&!death&&!/自願|自請|自行|想退/.test(t))return null;
 const mode=death?'death':explicitExit?(/社員.{0,8}離開/.test(t)&&!/退社|退股|退出/.test(t)?null:'exit'):'operate';
 return {type,mode,debt,unpaid:/還(?:有|沒).{0,8}(?:股款|沒繳)|欠繳|未繳|股款.{0,7}(?:沒繳|欠)|認股.{0,8}未繳|股金.{0,8}還沒繳/.test(t),profit:profitRE.test(t),liability:/無限責任|保證責任/.test(t),agent:/代領|代辦|授權|委託/.test(t)};
}
const creditReserve={title:'信用合作社法第23、24條：公積與盈餘分配特別規定',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380058'};
function reserveRoute(q,prior){
 const raw=String(q??'').trim(),t=norm(raw);
 const pick=t.match(/;櫃檯確認公積金類型:(general|credit)$/)?.[1];
 const b=t.replace(/;櫃檯確認公積金類型:[a-z]+$/,'');
 if(!b||b.length>450||genuine.test(clean(b))||/退社|退股|股金退還|繼承|信用貸款|農會|漁會|工會|公會|基金會|股份有限公司|開戶/.test(b))return null;
 const continuing=prior?.reserveScope&&/^(?:補充|更正|那|只是|所以|原來)/.test(b)&&!/換個問題|換一題|另問/.test(b);
 if(!/(?:合作社|信合社)/.test(b)&&!continuing)return null;
 if(!/公積金/.test(b)&&/公益金/.test(b)&&!cType.test(b)&&!pick&&!continuing&&/用途|用在|做什麼|拿來做|怎麼用|能用在/.test(b)&&!/分給|發獎金|獎金|添購|買設備|補虧|彌補|付|退還|紅包|解散|清算/.test(b))return null; /* 第293輪：一般問公益金用途，交給 round-fixes 直接回答（合作社法第23條第4項） */
 if(!/公積金|公益金/.test(b)||!/(?:超過|一半|五成|50%|用途|動用|用在|用來|改用|能拿|退還給社員|公益金.{0,6}付|分給|發獎金|添購|買設備|拿去|補虧|彌補.{0,5}(?:虧損|短絀))/.test(b))return null;
 const kind=pick||readType(b)||(/普通合作社/.test(b)?'general':null)||(continuing?prior.type:null);
 const card=(title,summary,steps,refs,type,extra={})=>({direct:true,category:'合作社財務｜公積金與公益金',title,summary,steps,refs,coopStockContext:{reserveScope:true,type},questionState:{focus:'cross-coop-reserve-usage'},reservePriority:true,...extra});
 if(!kind)return card('先確認是一般合作社還是信用合作社','一般合作社的公積金不能拿來分給社員；超過股金總額五成的部分，在合法決議後可用於本社業務。信用合作社有特別規定，不能直接套用。',[],[coop,creditReserve],null,{choiceHeading:'是哪一種合作社？',choices:[['一般合作社的公積金','general'],['信用合作社的公積金','credit']].map(([label,key])=>({label,question:raw+'；櫃檯確認公積金類型:'+key}))});
 if(kind==='credit')return card('信用合作社有自己的公積、公益金規則','不是依一般合作社「股金五成」的規則直接決定。請先向該信用合作社核對準備金科目、可動用用途、有效章程與社員代表大會規定，不自行挪用公益金或對社員發放。',[
  ['先核對適用的信用合作社規定','信用合作社法第23、24條另定稅後盈餘、法定盈餘公積及公益金的提列和分配程序。一般合作社法第25條的五成，不是直接動用信用合作社公積金的依據。查明個別合法條件後再提案。']
 ],[creditReserve],'credit');
 const numeral=String.raw`(\d{1,10}(?:\.\d{1,4})?)(萬(?:元)?|元)`;
 const reserve=b.match(new RegExp('公積金(?:帳上|目前|已有|合計|有|為|是|共)?'+numeral));
 const stock=b.match(new RegExp('(?:全體股金|股金總額|社股總額)(?:共有|合計|共|為|是|有)?'+numeral));
 const demand=b.match(new RegExp('(?:想用|要用|用|拿)'+numeral+'.{0,10}(?:買|添購|設備)'));
 const dollars=x=>Number(x[1])*(/萬/.test(x[2])?10000:1);
 const acceptable=reserve&&stock&&dollars(stock)>0&&Number.isFinite(dollars(reserve))&&dollars(reserve)<1000000000000&&dollars(stock)<1000000000000;
 const diff=acceptable?Math.max(0,dollars(reserve)-dollars(stock)*.5):null;
 const fmt=x=>Number.isInteger(x/10000)&&x>=10000?(x/10000)+'萬元':x.toLocaleString('zh-TW',{maximumFractionDigits:2})+'元';
 const computed=diff!==null?[['用已提供的金額先試算','照你提供的兩個同一基準金額，公積金扣掉股金總額的一半，超過部分是'+fmt(diff)+'。'+(demand&&dollars(demand)>diff?'你要用的'+fmt(dollars(demand))+'超過上限，即使大會同意，不能以這條直接動支全額。':'這是依法可檢核的超過金額，不是已獲准動支。')+' 辦理前仍要以正式同一基準帳冊核對。']]:[];
 const equality=/(?:剛好|正好|恰好)(?:等於|到|是|達)?(?:股金總額的?)?(?:50%|五成|一半)/.test(b);
 return card('一般合作社：公積金超過五成的部分不等於可以分紅',(equality?'剛好五成不算超過，這條不能動支。':'')+'公積金不能分給社員。只有超過股金總額五成的部分，經社員大會議決後，才可用於合作社業務；公益金不能拿來補營業虧損。',[
  ...computed,
  ['這一半要分開算','依合作社法第25條，公積金的存儲由社員大會決定，存放信用合作社或其他殷實銀行。超過股金總額一半的部分，經社員大會議決才可用於本社業務。理事會或主席不能自己決定；設備也要確屬本社必要業務並依規核支。'],
  ['公益金和年度結餘分列','第23條的公益金用於社會福利、公益事業及合作事業教育訓練及宣導，列為資產負債表負債，不移作補虧或社員分配。年度結餘先彌補累積短絀及付息，依法至少提10%公積金、5%公益金，法定酬勞金不超過10%；依法可分的餘額按社員交易額分配，不按社股比例。社員不能請求分配已提列的公積金。公積金超過股金總額二倍，可自定當年的提撥數，與第25條五成的使用門檻不同。'],
  ['財務決議與備查','保留公積金、股金、既有虧損、用途及大會決議，依第36條處理監事會審核與社員大會承認的年度書類，承認後一個月內書面報主管機關備查。不能由會計入帳反推以前就可以動用。']
 ],[coop],'general');
}
const paidOffsetSource={title:'合作社法第18條：社股款項不能用來互抵債務',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=18'};
function paidOffsetRoute(q,prior){
 const raw=norm(q);
 if(!raw||raw.length>170||/農會|漁會|工會|公會|基金會|合併|解散|清算|除名|公告|選舉|大會|個資|繼承|死亡|債權讓與|質押|已退社|應付退股款|減少每股|減資/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不屬於)(?:一家|一間)?(?:信用合作社|信合社)/g,'');
 if(cType.test(t)||/保險合作社|聯合社/.test(t))return null;
 const general=readType(t)==='general'||/普通合作社/.test(t);
 const active=prior?.paidOffset===true&&!/另問|換題|換一題|換個問題|獨立問題/.test(t);
 const correction=active&&/^(?:更正|補充|不是|我問|那)/.test(t)&&/退社|出社|退股/.test(t)&&/還沒(?:正式|辦好)?退社|尚未退社|(?:我)?還是社員|退社還沒生效/.test(t);
 // Preserve both intents only when retirement is an explicit future comparison.
 const compare=/(?:如果|假如|假設|要是|若)(?:真的|之後|後來|將來|改成|改為|改|先|再|我|現在|正式){0,5}(?:退社|出社).{0,24}(?:同一|一樣|相同|不同|另辦|另算|就能|就可以|是不是|有何差別|嗎)/.test(t);
 if(!correction&&(!general||/未繳|還沒繳|欠繳|不問.{0,7}(?:抵|扣|沖)|只問.{0,7}退股|已(?:經)?(?:正式)?出社|已(?:經)?(?:正式)?退股/.test(t)||!compare&&/退社|退股|出社/.test(t)))return null;
 if(!correction){
  const paid=/(?:已(?:經)?繳(?:過)?|繳過|實繳)(?:納)?(?:的)?(?:社股|股金|股款|股份)/.test(t);
  const offset=/抵(?:銷|消|欠|掉|債|帳|款)|扣(?:款|債|掉|借款|貸款|欠款)|(?:直接|裡|裏|拿來)扣|沖(?:欠|帳|債)|相抵/.test(t);
  const obligation=/欠(?:合作社|社裡|社內|(?:一筆)?錢|款)|借款|貸款|債務|沒還清/.test(t);
  if(!paid||!offset||!obligation)return null;
 }
 const base={direct:true,category:'一般合作社｜股金與退社',coopStockContext:{type:'general',mode:'exit',paidOffset:true},paidOffsetPriority:true,questionState:{focus:'cooperative-paid-share-offset'}};
 if(correction)return {...base,title:'先確認退社生效，再辦退股',summary:'你現在還是社員，不能只因提出申請就當成已正式退社、立即領錢。一般合作社自願退社原則在年度終了生效。',
  steps:[['先交書面請求','依合作社法第27條，原則於年度終了三個月前提出書面請求；章程可以延到六個月，法人社員可延到一年。請查章程、合作社的營業年度末日，並留收件紀錄。'],['退股另外計算','依第30條，出社後可依章程請求退還一部或全部股金，原則看該營業年度終了時的財產狀況；有特別章程適用時另核。不能保證現在領、全額領或拿股金直接抵債。']],
  refs:[coop,paidOffsetSource]};
 return {...base,title:'已繳股金不能直接拿來抵這筆欠款',summary:'不可以。一般合作社社員已繳的股金，不得直接抵銷自己欠合作社或其他社員的債務。',
  steps:[['把股金和欠款分開核對','請社方提供股金、借款或其他欠款的個別明細，按原約定處理欠款，不自行認為股金可扣到結清。'],['有退股款時另核對','已繳股金跟正式出社後另行成立的退股請求不是同一筆。要先核對出社是否生效、章程及書面結算，不直接判定退股款一定能或不能抵銷。']],
  refs:[paidOffsetSource,...(compare?[coop]:[])],
  ...(compare?{summary:'已繳股金不能直接抵銷欠合作社或其他社員的借款。先向原合作社索取股金和借款的分開明細。正式退社後請領退股款，是另一件事。',steps:[
   ['還是社員時','依合作社法第18條，已繳的股金不能用來抵這筆欠款。請向原合作社的會計或社務窗口索取書面股金及借款明細，分開記帳。'],
   ['如果改成自願退社','依第27條，一般在年度終了時生效，通常需提前三個月書面提出；章程得延為六個月，法人社員可延為一年。依第30條，出社後才按章程及年度終了財產狀況核算股金，章程另有規定從其規定。已成立的退股請求能否和另一筆債款抵銷，要核對書面結算、契約與雙方債權，不從這句話先判定。']
  ]}:{})};
}
const generalRefundSource={title:'合作社法第30條：出社股金計算與章程',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=30'};
const ordinaryRefund=/普通合作社|一般合作社|(?:消費|勞動|生產|運銷|照顧服務)合作社/;
const refundUncertain=/(?:沒(?:有)?說|未說|未確認|還(?:沒|未)確認|不確定|不知道|不清楚|分不清|還沒分清).{0,17}(?:普通|一般|信用合作社|信合社|哪一種|哪種)|(?:普通|一般)(?:合作社)?(?:還是|或是|或)信用合作社|信用合作社(?:還是|或是|或)(?:普通|一般)/;
const refundCompleted=/退社.{0,7}(?:已(?:經)?生效|已確定|(?:早)?就生效)|(?:已經|已|正式|確定)(?:辦好|辦完|退出|退社|出社)|退社(?:手續)?(?:已經|已)?(?:辦完|辦好)/;
function refundDeadlineRoute(q,prior){
 const t=norm(q);
 if(!t||t.length>130||/農會|漁會|公會|工會|協會|聯合社|保險合作社|解散|清算|合併|除名|除社|繼承|過世|死亡|抵(?:銷|充|欠|債|款)|欠(?:款|債|繳)|貸款|定存|質押|個資|公布|公開|上網|代領|代辦|投票|選舉|理事|監事|現場|報主管|備查|公積金|盈餘|補助/.test(t))return null;
 const scope=prior?.refundDeadline===true&&!/^(?:換一題|換個問題|另問|新題)/.test(t);
 const correcting=scope&&/^(?:等等[，,]?|更正|確認|補充|不是|其實|我指|我說)/.test(t);
 const picks=/^確認股金退還類型:(ordinary|credit)$/;
 const pick=t.match(picks)?.[1];
 const unclear=refundUncertain.test(t);
 const explicit=readType(t.replace(/普通合作社/g,'一般合作社'));
 if(pick&&!scope)return null;
 const shaped=/(?:合作社|信合社)/.test(t)&&/退股|退(?:社|休)?(?:金|還)|股金|股款|社股/.test(t)&&/退社|出社|退股|退出/.test(t)&&/多久|何時|幾時|多快|期限|什麼時候|哪(?:一)?天|哪時|哪個時間|(?:一|三|1|3)個?月|幾個月/.test(t);
 if(!shaped&&!(scope&&(pick||correcting&&(explicit||unclear))))return null;
 // Leave other exact credit routes and pending-stage general cases intact.
 if(!scope&&!unclear&&(explicit==='credit'||!(ordinaryRefund.test(t)&&explicit==='general'&&refundCompleted.test(t))))return null;
 if(/還沒生效|尚未生效|不曾生效|還沒退社|尚未退社/.test(t))return null;
 const kind=pick==='ordinary'?'general':pick||(unclear?null:explicit);
 const state={refundDeadline:true,type:kind};
 const card=(title,summary,steps,refs)=>({direct:true,category:'合作社｜退股時間',title,summary,steps,refs,coopStockContext:state,refundDeadlinePriority:true,questionState:{focus:'cooperative-stock-refund-deadline'}});
 const generalText='退社生效後，原則上按營業年度終了時的財產狀況核算股金；章程另有規定，依其規定。《合作社法》第30條沒有一律一個月或三個月內退還的期限。';
 const creditText='依《信用合作社法》第12條之1，從社員代表大會決議通過相關年度決算起三個月內退還，不是從申請日、退社生效日或理事會通過日起算。';
 if(kind==='general')return card('一般合作社：退還時間先看章程',generalText,[['下一步','請向原合作社確認章程的退還條款、這筆股金適用的年度及結算日，索取書面核算與預定付款日。']],[generalRefundSource]);
 if(kind==='credit')return card('信用合作社：相關年度決算通過後三個月內退還',creditText,[['下一步','請向信合社確認這筆股金對應的決算年度、社員代表大會通過日期及退款明細。']],[credit]);
 return {...card('先確認合作社種類，退股期限不同','一般合作社與信用合作社的股金退還規則不同，不能只憑「合作社」就套三個月。',[['一般合作社',generalText],['信用合作社',creditText]],[generalRefundSource,credit]),choiceHeading:'您問的是哪一種合作社？',choices:[{label:'一般合作社',question:'確認股金退還類型:ordinary'},{label:'信用合作社（信合社）',question:'確認股金退還類型:credit'}]};
}
// Compare only an explicitly stated time remaining before the same accounting year ends.
function ordinaryExitRemaining(t,prior){
 const named=/(?:普通|一般|消費|生產|運銷|有限責任)合作社/.test(t);
 const follow=prior?.exitRemainingScope===true&&/^(?:更正|補充|改成)/.test(t);
 if(/信用合作社|信合社|保險合作社|公會|農會|漁會|合併|清算|解散|理事長|候補|再入社|投票|表決|抵銷|欠款/.test(t))return null;
 const exit=/(?:自願|自行|自請|本人|自己)(?:想要|想|要|已|提書面)?(?:退社|出社|退出)|(?:提交|提|寫|填)書面退社|不想(?:再|繼續)?(?:當|做)社員/.test(t);
 const m=t.match(/(?:距離|離|距)(?:年底|年度終了|(?:會計|營業)?年度結束)(?:還(?:有|剩)?|只剩|剩|僅剩)?([一二兩三四五六七八九十]|[1-9]|10)個?月/)||
 t.match(/(?:年底(?:結束)?|年度終了|(?:會計|營業)?年度結束)[，,。]?(?:還(?:有|剩)?|只剩|剩|僅剩)([一二兩三四五六七八九十]|[1-9]|10)個?月/)||
 t.match(/還(?:有|剩)?([一二兩三四五六七八九十]|[1-9]|10)個?月才(?:年底|年度終了|(?:會計|營業)?年度結束)/)||
 (follow&&t.match(/(?:還有|只剩|剩)([一二兩三四五六七八九十]|[1-9]|10)個?月/));
 if(!m||!(named&&exit||follow))return null;
 const months=Number(m[1])||({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10})[m[1]];
 const text=months<3?'如果確實只剩 '+months+' 個月，現在可先提出書面，但已不足三個月，不能把申請算作本年度終了的自願退社。請向社方確認依章程適用的下一個退社時點。':'如果距年度終了確實還有 '+months+' 個月，適用三個月預告時，可以現在提出書面請求；如章程有更長的預告期限，仍須核對是否趕得上。現在送件不等於現在退社。';
 const steps=[['核對年度與送達','一般合作社自願退社於年度終了時辦理，至少三個月前提出請求書；章程得延長，自然人至六個月、法人社員至一年。請向社方核對年度末日、有效章程並保留收件紀錄。']];
 if(/股金|股款|社股|退股|領回/.test(t)||prior?.exitRemainingStock&&follow)steps.push(['股金不是當天就退','會籍何時結束與股金的核退分開。依第30條及章程，按會計年度終了財產狀況核算是原則；章程有其他規定依其規定。請向社方確認結算與付款時間。']);
 if(/過世|身故|死亡/.test(t)||prior?.exitRemainingDeath&&follow)steps.push(['過世不用等年底','社員死亡即出社，不用預告或等到年底；家屬不會自動變成社員，繼承及應退股金另外依法及章程處理。']);
 return {direct:true,category:'一般合作社｜自願退社',title:'先核對今年退社的書面預告期限',summary:text,steps,refs:[{title:'合作社法第20、26、27、30條',source:coop.source}],coopStockContext:{ordinaryVoluntary:true,type:'general',mode:'exit',exitRemainingScope:true,exitRemainingStock:steps.some(x=>x[0].includes('股金')),exitRemainingDeath:steps.some(x=>x[0].includes('過世'))},questionState:{focus:'cooperative-exit-remaining-months'}};
}
// Keep the six-month dissolution exception separate from the two-year clock.
function formerMemberLiability(raw){
 const t=norm(raw);
 if(!t||t.length>335||/信用合作社|信合社|保險合作社|協會|公會|農會|漁會|聯合社|減資|降低(?:股額|保證金額)|合併|合作社欠我|退股款.{0,8}(?:還沒給|催款)/.test(t))return null;
 if(!/合作社/.test(t)||!/出社|退社|退出|出去/.test(t)||!/債權人|債務|舊債|新債|欠.{0,8}(?:款|債)|(?:這|一|兩)筆債/.test(t)||!/責任|不用管|催款|負責|例外/.test(t))return null;
 if(/(?:沒有|並未|還沒|尚未)正式?(?:出社|退社)|(?:沒有|並未|還沒|尚未)(?:出社|退社)|(?:不是|並非|假如|如果)(?:已|有)?(?:出社|退社)/.test(t))return null;
 const types=(t.replace(/(?:不是|並非)(?:一般|普通)?(?:保證|無限|有限)責任合作社/g,'').match(/(?:保證|無限|有限)責任合作社/g)||[]);
 const kinds=[...new Set(types)];
 if(kinds.length>1)return null;
 const k=kinds[0];
 const cleanDebts=t.replace(/(?:不是|並非)(?:這筆)?(?:出社|退社|退出)(?:以|之)?(?:前|後)(?:的|才)?(?:欠的|所欠|欠下|發生|新債|舊債|債務)?/g,'');
 const old=/(?:出社|退社|退出)(?:以|之)?前|還在.{0,15}(?:欠|借)|舊債|以前.{0,10}欠/.test(cleanDebts);
 const newer=/新債|(?:出社|退社|退出)(?:[一二兩三四五六七八九半12](?:年|個月))?(?:以|之)?後[^,。;!?？]{0,8}(?:才(?:有|欠|發生|借)|的新債|才新欠)/.test(cleanDebts);
 const dissolveAbstain=/(?:假如|如果|假設|若|不是|並非|據說|傳聞|聽說|不知道|不清楚|不確定).{0,24}(?:解散|第[0-9一二兩三四五六七八九]個月)/.test(t);
 const m=!dissolveAbstain?t.match(/(?:出社|退社)(?:之|以)?後第([1-9一二兩三四五六七八九])個月(?:就|即|才)?(?:依法)?解散/):null;
 const month=m?(Number(m[1])||({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9})[m[1]]):0;
 const notYet=/還沒解散|尚未解散|未解散|仍在營業/.test(t)&&!dissolveAbstain;
 const lessThanSix=!dissolveAbstain&&/(?:出社|退社)(?:之|以)?後(?:未滿|不到|不滿)(?:半年|六個月|6個月)(?:就|即)?(?:依法)?解散/.test(t);
 const knownEarly=month>=1&&month<=6||lessThanSix;
 const elapsed=/(?:超過|逾|已過|已滿)(?:兩|二|2)年/.test(t)&&!/(?:沒有|未|尚未|不到|不滿|未滿)(?:超過|過|滿)?(?:兩|二|2)年/.test(t);
 const oneYear=/(?:出社|退社|出去)(?:之?後)?(?:已|才|剛|只有)?(?:一|1)年/.test(t);
 const split=old&&newer?'兩筆分開。出社前已存在的合作社債權才適用第31條；出社後才發生的新債不套這條。':newer?'出社後才發生的新債，不適用第31條的舊債責任。':'第31條只處理出社前已存在的合作社債權。';
 const clock='兩年從出社決定日起算，不從申請或領回股金當天算；合作社在出社後六個月內解散，視為未出社。';
 let summary;
 if(k==='有限責任合作社')summary='不能用第31條把有限責任社員當成保證或無限責任社員。依第4條，有限責任以所認股額為限；個人另行簽署的保證或其他義務要分開核對。';
 else if(!k)summary='先確認合作社登記的責任類型。第31條只適用無限或保證責任合作社。'+split+'也請核對出社決定日、實際出社日與解散日。';
 else if(!old&&newer)summary=split;
 else if(!old)summary='先確認這筆債務是不是在出社前就存在，以及合作社是否在出社後六個月內解散。'+clock;
 else if(knownEarly)summary='不能單憑已過兩年就主張責任解除。'+(month?'在出社後第 '+month+' 個月解散，':'出社後未滿六個月就解散，')+'依第31條視為未出社。'+(old&&newer?split:'');
 else if(elapsed&&(month>6||notYet))summary=(month>6?'如果實際在出社後第 '+month+' 個月解散，不適用六個月內解散的例外。':'以題述尚未解散且未發生六個月內解散為前提。')+'若確已從出社決定日起經過二年，原則上解除第31條的出社前債權責任。個人另簽的保證不因此自動解除。'+(old&&newer?split:'');
 else if(oneYear)summary=split+'出社才一年，仍不能主張第31條所需的兩年已屆滿。'+clock;
 else summary=split+'不能只看離開多久；請先確認出社決定、實際出社和解散的日期。'+clock;
 const refs=(k==='有限責任合作社'?[4]:[4,31]).map(n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n}));
 return {direct:true,category:'一般合作社｜出社前債權責任',title:'出社舊債：分責任類型、核對兩個日期門檻',summary,steps:[
 ['查出社決定、會籍及解散文件',((k==='有限責任合作社'?'不要混用無限或保證責任社的規定。':clock)+'如果只知道「第幾個月」，靠近六個月邊界時用實際日期核對；請以正式文件確認，不必在小屏貼姓名或證號。')],
 ['分開查舊債、退股及個人承諾','出社前債務是否存在、對債權人應負多少、個人保證與合作社股金結算是不同的事。收到催款或進入清算時，請持文件請承辦或法律專業人員確認。']
 ],refs,questionState:{focus:'coop-former-member-liability'}};
}

function ordinaryVoluntaryExit(raw,prior){
 const t=norm(raw);
 if(!t||t.length>330)return null;
 const remaining=ordinaryExitRemaining(t,prior);if(remaining)return remaining;
 const clean=t.replace(/(?:不是|並非|不屬於)\s*(?:信用合作社|信合社|保險合作社|被除名|除名)/g,'')
  .replace(/(?:也)?(?:沒有(?:要)?|沒有打算|不打算|不是要|不考慮|並未|不會|未曾|不辦)(?:再|去)?合併/g,'');
 if(/信用合作社|信合社|保險合作社|協會|公會|農會|漁會|合併|清算|解散|除名|死亡|過世|繼承|理事長|候補/.test(clean))return null;
 const named=/(?:普通|一般|消費|生產|運銷|有限責任)合作社/.test(clean);
 const exit=/(?:自願|自行|自請|本人|自己)(?:申請|要|想)?(?:退社|出社|退出)|(?:自願|自行|本人|自己)(?:想|要)?不做了|(?:社員|人)(?:是)?自己(?:決定)?(?:要|想)?退(?!回|費)|社員.{0,7}自己不做了/.test(clean);
 if(/(?:不打算|沒有要|不是|並非)(?:自願|自己)?(?:申請)?退社/.test(clean))return null;
 const timing=/提前|多久|最晚|何時|啥時|什麼時候|哪天|幾個月|月底能退|生效|預告/.test(clean);
 const vote=/投票|表決/.test(clean);
 const offset=/(?:股金|股款|社股).{0,23}(?:抵|扣).{0,15}(?:欠|債|錢)|(?:欠|債).{0,18}(?:扣|抵).{0,8}(?:股金|股款|社股)/.test(clean);
 const continuing=prior?.ordinaryVoluntary===true&&/^(?:那|所以|補充|再問)/.test(clean)&&clean.length<64&&!/換題|另問/.test(clean);
 if(!(named&&exit||continuing)||!(timing||vote||offset))return null;
 const overview=timing?'一般合作社的社員自願退社，原則上在營業年度終了時退社，須提前三個月提出書面請求。':offset?'不能直接拿社員已繳的股金抵他欠合作社的債。':'提出退社申請不等於已退社。';
 const steps=[];
 if(timing)steps.push(['先找出營業年度末與章程規定','依合作社法第27條，通知期間章程得延長為六個月，法人社員得延長為一年。若年度到12月底，也不要先把提出書面請求的當天當成退社日；請核對章程、實際送達日期，並留存請求書與收件證明。']);
 if(vote)steps.push(['開會當天仍具社員資格，才可按規定投票','還沒有依法退社，也沒有其他喪失或限制資格的原因，不能只因交了退社申請就把人排除。核對開會當天會籍與本次會議是社員大會還是社員代表大會，再核定名冊。退社已生效，就不能再以本社社員身分投票。']);
 if(offset)steps.push(['股金和欠款分開處理','合作社法第18條不許以已繳股款抵銷對合作社或其他社員的債務；認而未繳的股款也不能拿對合作社或其他社員的債權來抵繳。先分開對帳，不要直接扣。']);
 return {direct:true,category:'一般合作社｜自願退社',title:'自願退社：確認預告、生效與股金',summary:overview,steps,refs:[{title:'合作社法第18、26、27、49條',source:coop.source}],coopStockContext:{ordinaryVoluntary:true,type:'general',mode:'exit'},questionState:{focus:'compound'}};
}

function coopShareOffset(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>310||!/合作社/.test(t)||/信合社|信用合作社|保險合作社|聯合社|商業公會|一般協會|工會|協會|解散|清算|退股款|應退股金|出社前債務|除名|減資|減少股額/.test(t))return null;
 const shares=/股款|股金|社股|合作社的股/.test(t);
 const debt=/欠繳|缺繳|未繳|沒繳|不繳|還有.{0,8}沒繳|尚欠|股款未收/.test(t);
 const offset=/抵銷|抵掉|扣抵|扣掉|打平|(?:用|拿).{0,12}(?:貨款|股金).{0,8}抵/.test(t);
 const earned=/應得|已確定.{1,12}可領|依法已屬我可領/.test(t)&&/股息|結餘/.test(t);
 const allocate=earned&&/撥充|撥抵|合作社本身.{0,13}用|普通合作社決定/.test(t);
 if(!shares||!debt||!offset&&!allocate)return null;
 const asksOldPay=/貨款|送貨錢|墊款|債權|欠我/.test(t);
 const onlyAllocation=allocate&&/^(?:只改|只更正|更正)/.test(t)&&/不是.{0,8}(?:拿|用).{0,4}貨款/.test(t);
 const alreadyPaid=offset&&/拿已繳|用已繳|已繳.{0,7}抵/.test(t);
 if(!asksOldPay&&!allocate&&!alreadyPaid)return null;
 let summary=onlyAllocation?'可以。第18條不是一律禁止這種撥充：第19條允許合作社把社員依法已應得的股息和結餘撥充其欠繳股款。':alreadyPaid?'不能直接用已繳的社股金額去抵銷自己欠合作社或其他社員的債務。':asksOldPay?'不能。社員不能把合作社欠他的貨款或其他債權，自行拿來抵銷已認但未繳的股款。':'第19條允許合作社以該社員依法應得的股息及結餘撥充欠繳股款。';
 if(allocate&&asksOldPay&&!onlyAllocation)summary+=' 但合作社依法以該社員已應得的股息及結餘撥充，可以。';
 return {direct:true,guarded:true,category:'普通合作社｜欠繳股款與貨款',title:'社員自行抵銷與合作社依法撥充，分開判斷',summary,
  steps:[['社員不能把兩筆帳自行抵平','合作社欠社員的貨款即使已到期，也不因此能抵掉社員已認未繳的股款。依第18條，對合作社或其他社員的債權都不作這類抵銷；反過來也不能以已繳社股抵自己對合作社或其他社員的債務。帳款、股款應分開核對。'],
  ['只有依法應得的股息及結餘，合作社才可依第19條撥充','由合作社按合法可領金額及帳務處理；不能把預計分配、未確定收益或貨款當成已應得股息。部分撥充不表示已繳清，請核對餘額及分配紀錄。']],
  refs:[{title:'合作社法第18、19條：股款抵銷限制及撥充',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'}],questionState:{focus:'cross-explicit-answer-gate'}};
}
function route(q,prior){
 const paid=paidOffsetRoute(q,prior);if(paid)return paid;
 const funds=reserveRoute(q,prior);if(funds)return funds;
 const s=parse(q,prior);if(!s)return null;
 if(s.mode==='close')return null;
 const common=['退社先看年度、章程和書面送達','自願退社一般在營業年度結束時生效，要提前三個月提出書面請求。章程可把提前期延為六個月；法人社員可延至一年。先跟社方確認營業年度末日和有效章程，留好送達紀錄。社員死亡不是自願退社，不適用這個預告期。'];
 const debt=['未繳股款、已繳社股和外部帳款要分開','依合作社法第18條，認了但沒繳的股款，不能拿對合作社或其他社員的債權（例如經核實的代墊款）抵銷；也不能直接拿已繳的股款抵自己欠合作社或其他社員的債。依第19條，合作社可以把社員應得的股息或結餘補繳股款。若已另形成應付的退股款或有其他債權爭議，請先核對帳、章程、請求權人和契約，不替個案判定可自動抵銷。'];
 const auth=['先問正式代辦方式，不在這裡送資料','是否能代辦或代領、要帶什麼，先請社方確認代理權和核驗方式。請不要在小屏填寫姓名、證件、存款或貸款資料。'];
 const equity=['結餘先補虧、再依法提撥；可分部分看交易額','依合作社法第22至24條，沒有結餘不得發股息，有結餘時社股年息不得超過10%。結餘先補累積短絀與付息，再提至少10%公積金、至少5%公益金，理監事及法定人員的酬勞金不超過10%；公積金已超過股金總額兩倍時，得自定當年提撥數。依法可分的餘額按社員交易額，不是按股金多寡；社員大會決議不分，也可轉增認股金或撥公積。'];
 const reserve=['公積金不是社員可請求分回的錢','合作社存續時，社員不能請求分配既有公積金。公益金也有法定用途，不是可分紅的錢。請先看理事會決算及提報社員大會的結餘分配案，社員可依第37條查閱。'];
 const liability=['無限或保證責任，出社不代表舊責任立刻解除','依合作社法第31條，出社前對合作社債權人的責任原則上要從出社決定起滿兩年才解除；該社若在出社後六個月內解散，該社員視為未出社。'];
 const make=(title,summary,steps,refs=[coop])=>({direct:true,category:'合作社｜'+title,title,summary,steps,refs,coopStockContext:s,questionState:{focus:'compound'}});
 const pick=(base,title,choices)=>({...base,choiceHeading:title,choices});
 if(s.mode==='operate'){
  if(s.type==='credit')return null;
  /* 交叉巡檢 1130 r3 待確認：問到繳稅、報稅的交給 round-fixes 既有答案（先講請洽國稅局，再講結餘怎麼分） */
  if(typeof q==='string'&&/(所得稅|營業稅|繳稅|報稅|課稅|扣繳|要稅|免稅)/.test(q))return null;
  return make('存續中的年度結餘與公積金','社還在經營，就不是在分解散餘產。應先把當年的結餘與以前留下的公積金分開。',[equity,reserve]);
 }
 if(!s.type){
  return pick(make('先確認合作社種類','退社不一定領回全額。先分清是一般合作社還是信用合作社，再看是自願退社、社員過世，還是整個社解散。',[]),'您問的是哪一種？',[
   {label:'一般合作社',question:'確認一般合作社'},
   {label:'信用合作社（信合社）',question:'確認信用合作社'}
  ]);
 }
 if(!s.mode){
  return pick(make('先確認出社原因','退社、過世和全社解散不是同一種程序。已繳股金和欠款也不能直接混在一起結算。',[]),'您知道這是哪一種情況嗎？',[
   {label:'本人自願退社',question:'確認自願退社'},
   {label:'社員過世',question:'確認社員過世'},
   {label:'全社解散',question:(s.type==='credit'?'信用合作社':'一般合作社')+'已決議整個社解散。'+(s.debt?'有欠款需要先核對。':'')+'請問如何辦理解散登記、公告債權人及分配剩餘財產？'}
  ]);
 }
 if(s.type==='credit'){
  if(s.mode==='death')return make('信用合作社社員過世','社員過世不是自願退社。先由信用合作社依適用法令、章程及繼承文件確認請求權人及股金如何核退，家人不會因此自動取得投票資格。',[auth],[credit]);
  return make('信用合作社退社與退股','個人退股不是信用合作社解散。不按原始股金保證全退，也不會因決算有盈餘而領超過每股面額。',[common,
   ['以決算淨值估算，通過後三個月內退','依信用合作社法第12條之1，先確認依法提足評價準備，按營業年度末經社員代表大會通過的決算淨值除以股數計算，每股不超過面額。退股款應於該決議通過後三個月內退，不是從提出申請日開始算。只聽到有虧損，還不能斷定完全不退。'],
   ...(s.debt?[['房貸、定存、退股款分開核對','退社並不使貸款或定存自動終止，也不能僅因退社就把貸款、存款和股金一併扣抵。請向原信合社索取個別書面結算，核對契約的到期、質押及抵銷條件。']]:[]),...(s.agent?[auth]:[])],[credit]);
 }
 if(s.mode==='death')return make('一般合作社社員過世：股金與會籍分開','社員過世即屬出社。家人不是接下原社員身分，不能用過世者名義投票；社股則依法辦理繼承及核退。',[
  ['先確認繼承人是否依法入社','依合作社法第20、26條，社股繼承人承繼社股相關權利義務。不是社員的繼承人，若沒有依第11、14條加入，就依法核退股金；請透過社方正式窗口核對繼承人、章程和入社程序，金額不先承諾全退。'],
  ...(s.debt||s.unpaid?[debt]:[]),...(s.liability?[liability]:[]),...(s.agent?[auth]:[])]);
 return make('一般合作社自願退社與股金','這是個人出社，不是全社解散。能退多少、何時領，先看營業年度及有效章程。',[common,
  ['股金按年度末社產及章程核算','依合作社法第30條，可按章程請求退一部或全部股金，原則上以營業年度終了的財產狀況計算，章程另有規定則依其規定。不能直接套信用合作社的法定付款期限。'],
  ...(s.debt||s.unpaid?[debt]:[]),...(s.liability?[liability]:[]),...(s.agent?[auth]:[])]);
}
function explicitOrdinaryVoluntaryExit(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>185||!/合作社/.test(raw)||/信用合作社|信合社|農會|漁會|工會|公會|基金會|保險合作社|(?:另外|另|還|也)(?:想|要)?問/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|沒有|並沒有)(?:社員|我)?(?:被)?(?:除名|過世|身故|死亡)(?=[,，、;；。?!？！]|而是|是|$)/g,'');
 if(!/(?:自願|自請|自己|主動|我想)(?:想|要)?(?:辦)?(?:退社|出社|退出)/.test(t)||!/可以|能不能|能否|怎麼|如何|何時|幾個月|多久|現在/.test(t)||/除名|過世|死亡|身故|解散|已退社|法院|借款|債務|債權人|抵銷|退社沒生效/.test(t))return null;
 const ref=n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
 return {direct:true,guarded:true,category:'普通合作社｜自願退社',title:'可以先提出書面退社請求，原則上在年度終了退社',
 summary:'你問的是自願退社，不是除名或身故。一般合作社社員原則在年度終了退社，應在三個月前向合作社提出書面請求；現在可以提出，不等於今天就退社生效。',
 steps:[['先確認年度終了日及章程','章程可以把一般社員的提前期間延至六個月；社員是法人時，得延至一年。確認章程、收件日和該社業務年度，不先假定這次會在哪一日生效。'],['退社生效後再按章程計退股金','可依章程請求退還一部或全部股金。原則按營業年度終了的財產狀況計算，章程有規定則依其規定；不是一交申請就原額退還。']],
 refs:[ref(26),ref(27),ref(30)],questionState:{focus:'cross-explicit-answer-gate'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={formerMemberLiability,explicitOrdinaryVoluntaryExit,route,underDiscussion,refundDeadlineRoute,ordinaryVoluntaryExit,coopShareOffset};return;}
root.verifiedCoopShareOffset=coopShareOffset;
root.verifiedCoopFormerMemberLiability=formerMemberLiability;
root.verifiedCooperativeStockExit=route;
root.verifiedOrdinaryVoluntaryExit=ordinaryVoluntaryExit;
root.verifiedCooperativeRefundDeadline=refundDeadlineRoute;
root.cooperativeNoLiquidation=underDiscussion;
root.verifiedExplicitOrdinaryVoluntaryExit=explicitOrdinaryVoluntaryExit;
})(typeof window!=='undefined'?window:globalThis);
