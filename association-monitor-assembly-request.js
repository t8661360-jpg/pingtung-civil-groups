'use strict';
(function(root){
const types=/一般(?:立案)?(?:社會團體|協會)|(?:只是|只有|僅)?(?:縣府|主管機關)立案(?:的)?(?:協會|社會團體)/;
const block=/商業|公會|工會|合作社|勞工|農會|漁會|法人|財報|收支|決算|改選|罷免|解散|修章|改章|出席|表決|代理|連署|理事會|監事個人|自行(?:已|先)?開完|監事會(?:的)?紀錄|報備期限|變更(?:章程|理事長)|[0-9一二三四五六七八九十]+份(?:請求|信函)|兩(?:封|件|種)/;
const meeting=/臨時(?:的)?會員(?:代表)?大會|會員(?:代表)?臨時大會/;
const request=/監事會[^。；;]{0,14}(?:正式函|發(?:了)?(?:正式)?函|函請|書面請求|書面正式函)|(?:監事會的|監事會這封)正式函/;
const timing=/多久|幾[天日]|何時|期限|哪天|開完|光(?:發|寄).{0,6}通知|只(?:發|寄).{0,6}通知|算不算|怎麼算|先算|寄出日|投郵日|起算|逾期|不召集|不開/;
const actual=/(?:理事長|他)(?:也|確實|有|已經|已|正式|親自|已在回執上|在回執上){0,4}(?:收到|簽收|收件|收了|實收)|(?:已|有|確實|真的)(?:經|由理事長|正式|在回執上){0,3}(?:收到|簽收|收件|收了)|[0-9]{1,2}月[0-9]{1,2}[日號](?:理事長)?(?:已)?(?:簽收|收到|收件)|(?:收到|已收|簽收)了/;
const unsure=/(?:不確定|還沒|未確認|還不知道|不知道|沒有|尚未|是否|有沒有|未|沒|預計|如果|假如|只寄出|才寄出)[^；;。]{0,17}(?:收到|簽收|收件|送達)|(?:只|才)寄出|(?:收到|簽收).{0,4}(?:了嗎|沒|沒有)(?=[？?，,。；;]|$)/;
const received=t=>unsure.test(t)?null:actual.test(t)?true:null;
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
function monitor(raw,prev){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>300||/^(?:換(?:新)?(?:一)?題|另問|另外想問)/.test(q))return null;
 const active=prev?.scope==='monitor-assembly-request';
 const chip=q.match(/^櫃檯確認監事會正式函收件:([yn])$/);
 let state;
 if(chip){if(!active||prev.received===true)return null;state=chip[1]==='y'?true:null;}
 else {
  // A denial of calling a supervisors' meeting does not negate the board's letter.
  const t=q.replace(/(?:不是|並非|不問)(?:要|想|問|在){0,3}(?:開|召開)?(?:監事會(?:會議|議)?)(?=[，,。；;喔哦、]|是)/g,'');
  if(block.test(t)||/(?:沒有|沒|未|不曾|不是)(?:依法|正式)?(?:發函|函請|發正式函)|不確定.{0,8}(?:是否|有無)(?:正式)?發函/.test(t))return null;
  if(active&&/^(?:只更正|更正|補充|只改)/.test(t)&&/收件|收到|簽收|送達/.test(t)){state=received(t);}
  else if(types.test(t)&&meeting.test(t)&&request.test(t)&&timing.test(t)){state=received(t);}
  else return null;
 }
 const summary=state===true?'理事長實際收到監事會的正式函後，應在 30 日內把臨時會員（代表）大會開完。光發開會通知不算完成。':'須從理事長實際收到監事會正式函起算，30 日內把臨時會員（代表）大會開完。尚未確認實收，不要先用投郵日算，也不能只寄開會通知。';
 const steps=[
 ['先分清誰召集','監事會正式發函是請求，不是自己取代理事長召集，也不另要求會員五分之一連署。正式函以雙掛號寄理事長，取得回執後報主管機關備查。'],
 ['會前通知和開完期限分開','大會原則在會前 15 日通知應出席會員（代表），並報主管機關派員列席；確有緊急事故而依法召開時，才適用開會前一日送達的例外。'],
 ['已收件後屆期仍未開完','保留函件、回執及有無召開的證明，向原主管機關反映；主管機關可依法指定理事一人召集，不是監事會逕自開會。']
 ];
 const choices=state===null?[{label:'已確認理事長簽收監事會函',question:'櫃檯確認監事會正式函收件:y'},{label:'還沒確認理事長實收',question:'櫃檯確認監事會正式函收件:n'}]:null;
 return {direct:true,guarded:true,category:'一般協會｜監事會函請開臨時會員大會',title:'實際收件後 30 日內開完，不只發通知',summary,steps,refs:[ref('人民團體會務輔導辦法第15條','D0020094',15),ref('人民團體法第26條','D0050091',26),ref('人民團體法第32條','D0050091',32)],questionState:{focus:'cross-monitor-assembly-request'},monitorAssemblyRequestContext:{scope:'monitor-assembly-request',received:state},...(choices?{choiceHeading:'只確認理事長是否實際收件',choices}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=monitor;
else root.verifiedAssociationMonitorAssemblyRequest=monitor;
})(typeof window==='object'?window:globalThis);
