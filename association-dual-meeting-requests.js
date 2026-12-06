'use strict';
(function(root){
const assoc=/一般(?:立案)?(?:社會團體|社團|協會)|(?:立案的|我們的|我們這個)協會/;
const excluded=/合作社|工會|公會|商業會|農會|漁會|社團法人|法人登記|改選|罷免|修章|財務|收支|監事會議/;
const board=/臨時(?:的)?(?:理事會|理事會議)|理事會.{0,6}臨時開/;
const assembly=/(?:臨時(?:的)?會員(?:代表)?大會|會員(?:代表)?臨時大會)/;
const both=[board,assembly];
const directors=/(?:過半(?:數)?|逾半(?:數)?|超過(?:一)?半|多於一半).{0,5}(?:理事|董事)|(?:理事|董事).{0,7}(?:過半(?:數)?|逾半(?:數)?|超過(?:一)?半)/;
const written=/書面|連署|聯署|聯名/;
const notice=/發函|函請|書面(?:函|請|要|要求)|正式(?:的)?函|正式來函/;
const receiptWord='(?:收到|收件|簽收|送達|收訖|收(?=[了，,。；;、]|$))';
const unseen=new RegExp('(?:不確定|不知道|不清楚|未知|未確認|沒有確認|是否|有沒有|尚未|還沒|沒|未|沒有)[^，,。；;：:？?]{0,13}'+receiptWord+'|'+receiptWord+'[^，,。；;：:？?]{0,8}(?:還不知道|不確定|未確認|不明|未知|不知道|沒有(?=[，,。；;？?]|$))|不知道收件日');
const future=/(?:明天|後天|下(?:週|禮拜|月)|預定|預計)[^，,。；;：:？?]{0,15}(?:收到|收件|簽收|送達)|(?:要等|等到|等他|將由|預計|假如|如果|若|一旦|待|請理事長)[^，,。；;：:？?]{0,10}(?:收到|收件|簽收|送達)|(?:簽收|收到|收件|送達)(?:之)?後(?:才|再|起算|怎|幾|多久)/;
const receiptDate='(?:(?:[0-9]{2,4}年)?[0-9]{1,2}月[0-9]{1,2}[日號]|[0-9]{1,2}/[0-9]{1,2}|[一二三四五六七八九十]+月[一二三四五六七八九十]+[日號])';
const received=new RegExp('(?:理事長|主席)(?:已|也|於|在){0,3}'+receiptDate+receiptWord+'|(?:理事長|主席)(?:也|確實|確定|已經|已|當天|當日|剛|正式|有|在回執上|在回執)(?:也|確實|已經|已|有){0,3}'+receiptWord+'|(?:已|有|確實|確認|確定|真的|剛)(?:經|由理事長|由主席|給理事長|拿到他的|在回執上){0,2}'+receiptWord+'|(?:理事長|主席)'+receiptWord+'(?:了)?(?=[，,。；;、]|$)|也(?:已經|已|有)?'+receiptWord+'(?=[了，,。；;、]|$)|實際(?:簽收|收到|收件)了|交到理事長(?:手裡|手上|手中)');
const source=(n,p='D0020094')=>({title:(p==='D0020094'?'人民團體會務輔導辦法':'人民團體法')+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const receipt=s=>{
 const portions=s.split(/[，,。；;：:？?、]/);
 return unseen.test(s)?null:portions.some(p=>!future.test(p)&&received.test(p))?true:null;
};
function parse(q,prior){
 const s=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>390||excluded.test(s)||/^(?:換(?:新)?(?:一)?題|另一題|另問|改問)/.test(s))return null;
 const compare=s.match(/(?:跟|和|比)(?:臨時)?會員(?:代表)?大會(?:的|要)?(?:三十|30)[天日](?:一樣|相同)(?:嗎|嗎[？?])/);
 if(compare&&assoc.test(s)&&board.test(s)&&directors.test(s)&&written.test(s)&&!/兩件|兩封|監事會|[；;]/.test(s)){
  return {direct:true,guarded:true,category:'一般協會｜請求臨時理事會',title:'臨時理事會不是 30 日',summary:'過半數理事依法書面連署時，臨時理事會要在理事長實際收到有效連署後 15 日內開完，不是會員大會的 30 日。',steps:[['寄件、實際送達與召開是三件事','以雙掛號寄理事長，取得回執後報主管機關備查。不能只在 15 日內發通知。'],['逾期未開完','可附連署和回執向該團體主管機關反映，符合要件時由主管機關指定一名理事召集。']],refs:[source(13),source(14),source(15),source(32,'D0050091')],questionState:{focus:'cross-dual-meeting-requests'}};
 }
 let dates;
 const chip=s.match(/^櫃檯確認兩份會議請求:([01])([yn])$/);
 if(chip){
   if(prior?.scope!=='dual-meeting-requests'||prior.dates[+chip[1]]!==null)return null;
   dates=[...prior.dates];dates[+chip[1]]=chip[2]==='y'?true:null;
 }else if(prior?.scope==='dual-meeting-requests'&&/^(?:只更正|更正|補充|只改)/.test(s)){
   const head=s.replace(/^(?:只更正|更正|補充|只改)[：:，, ]?/,'').split(/[；;。]|(?:，|,)(?:其餘|其他|理事連署那封仍|監事會那封仍|理事(?:的)?(?:書面)?(?:連署|聯名)(?:不變|一樣|仍)|監事會(?:的)?(?:正式)?函(?:不變|一樣|仍)|臨時理事會的書面連署|臨時會員大會的正式函)/)[0];
   const target=[/臨時理事會|理事(?:的)?(?:書面)?(?:連署|聯名)|理事那封/.test(head),/會員(?:代表)?(?:臨時)?大會|監事會.{0,7}(?:那封|正式|發函)|監事.{0,3}函/.test(head)];
   if(target.filter(Boolean).length!==1||(!received.test(head)&&!unseen.test(head)))return null;
   dates=[...prior.dates];dates[target[0]?0:1]=receipt(head);
 }else{
   if(!assoc.test(s)||!both.every(x=>x.test(s))||!/分別|兩(?:封|件|邊)|各.{0,6}(?:多久|幾|怎)|各算各的|同時|另(?:有|一|由|函|外|還)/.test(s))return null;
   const clauses=s.split(/[；;。]|[，,](?=乙|甲|監事會另|理事會另|另外(?:過半|監事|理事)|另有(?:過半|監事|理事))|(?<=已收到|也收到|不知道收件日)[，,](?=另一)/);
   const a=clauses.find(x=>board.test(x)&&directors.test(x)&&written.test(x));
   const b=clauses.find(x=>assembly.test(x)&&/監事會/.test(x)&&notice.test(x));
   if(!a||!b||a===b||/沒有書面|未連署|未過半|不足半數|未正式發函|不是監事會(?:正式)?發函|監事個人/.test(a+'；'+b))return null;
   dates=[receipt(a),receipt(b)];
 }
 const textFor=(flag,n)=>flag?'確認已收件：從理事長實際收到這份有效請求後起算 '+n+' 日內開會完畢。':'這件的規則是理事長實際收件後 '+n+' 日內開完；實際收件尚未確認，不能用寄出日代算。';
 const steps=[
 ['臨時理事會｜15 日','過半數理事以書面連署請求。'+textFor(dates[0],15)],
 ['臨時會員（代表）大會｜30 日','監事會以團體名義正式發函請求；這不是會員自行連署，因此不另套會員五分之一門檻。'+textFor(dates[1],30)],
 ['若未依法開完','兩件都不能只在期限內發通知；兩份都須用雙掛號寄給理事長，分別取得回執後報主管機關備查。逾期可附兩份原件、各自送達和會議紀錄向該團體主管機關反映。符合法定條件時，主管機關得指定理事一人召集，不能自行假定已取得召集權。']
 ];
 const missing=dates.flatMap((x,i)=>x===null?[i]:[]);
 const label=['臨時理事會書面連署','臨時會員大會正式函'];
 const choices=missing.length===1?[{label:'已確認理事長收到'+label[missing[0]],question:'櫃檯確認兩份會議請求:'+missing[0]+'y'},{label:'還沒有確認收到'+label[missing[0]],question:'櫃檯確認兩份會議請求:'+missing[0]+'n'}]:null;
 return {direct:true,guarded:true,category:'一般協會｜兩份召集請求',title:'臨時理事會 15 日；監事會函請的臨時會員大會 30 日',summary:'兩種會議依各自書面實際送達理事長的日期分開起算。'+(missing.length===1?'只需要確認'+label[missing[0]]+'的實際收件日。':missing.length===2?'請先核對兩份書面各自的實際收件日。':''),steps,refs:[source(13),source(14),source(15),source(32,'D0050091')],questionState:{focus:'cross-dual-meeting-requests'},dualMeetingRequestsContext:{scope:'dual-meeting-requests',dates},...(choices?{choiceHeading:'只確認尚未確定的那一份',choices}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=parse;
else root.verifiedAssociationDualMeetingRequests=parse;
})(typeof window==='object'?window:globalThis);
