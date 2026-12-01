(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const act=n=>ref('人民團體法第'+n+'條','D0050091',n);
const guide=n=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const guild=n=>ref('商業團體法施行細則第'+n+'條','D0050101',n);
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>340||/合作社|工業同業公會|工業會|職業工會|社會企業|教育會|同業公會的員工|本公司/.test(t))return null;
 const reset=/^(?:另案|另問|換一題|換題|新題|換個問題)/.test(t);
 const follow=!reset&&!!prior&&/^(?:更正|補充|改一下|那|其實|如果|另補)/.test(t);
 const org=t.replace(/(?:不是|並非)(?:商業(?:同業)?公會|一般協會|社區發展協會|協會)[，,。；;]?(?:而是|是)?/g,'');
 const commerce=/商業(?:同業)?公會/.test(org)||follow&&prior.type==='commerce'&&!/一般協會|社區發展協會|不是公會/.test(org);
 if(!commerce&&/公會|工會/.test(org))return null;
 const joint=/理監事聯席|理事(?:及|和|、|與)?監事聯席|聯席會議|聯席會/.test(t)&&!/(?:不是|尚未|沒有)(?:一場|真的|召開|開)?(?:理監事)?聯席/.test(t);
 const assembly=/會員(?:代表)?大會/.test(t)||/(?:第一場|頭一場|前一場|前場)大會/.test(t)&&/協會|社會團體/.test(org);
 const board=/理事會(?!長|員)/.test(t);
 const audit=/監事會/.test(t);
 const distinct=t.replace(/(?:不是|並非)(?:分開|分成|分)?(?:兩|二|2)(?:場|次)/g,'');
 const separate=/兩場|兩個會議|分(?:成)?(?:兩|二|2)次|各開|另開|分開開|連開|接著|跟著|之後還有|(?:第一|頭一|前一)場.{0,25}(?:第二|後一|下一)場|先開.{0,18}再開|不同時間|同一天|同日|同一晚/.test(distinct)&&!/是否能只開一場|可以只開一場|能不能只開一場/.test(distinct);
 const record=/紀錄|記錄|議程|簽到|簽名|代簽|補簽|補寫|報備|送縣府/.test(t);
 const voting=/過半|出席|成會|表決|門檻|要幾人|合計|合算|通知|幾天|代理|委託|請假/.test(t);
 if(/不是(?:一般)?協會/.test(t)&&!commerce)return null;
 if(!joint&&(!separate||!record||!((board&&audit)||(assembly&&audit)||(assembly&&board))))return null;
 if(joint&&!(record||voting))return null;
 if(commerce&&!joint)return null;
 if(/選票作廢|選票印章|罷免案結果|補助變更|銀行提款/.test(t))return null;
 const title=commerce?'商業同業公會聯席會：各算各的，不以代理補人':joint?'一場正式聯席會：理事與監事仍須分開計算':'同日兩場會議，紀錄分開，不能代簽補票';
 let summary,steps,refs;
 if(commerce){
  summary='商業同業公會召開理監事聯席會議，理事與監事都要各自過半數出席；決議也要出席理事、出席監事各自過半數同意。監事請假不能委託理事代簽或算監事出席。';
  steps=[['不要套會員代表大會的書面代理','會員代表在會員大會的代理出席規則不適用理監事聯席。會議紀錄應如實列出兩邊出席、表決和決議，不能合計兩邊的人數充門檻。']];
  refs=[guild(29),guild(30),ref('商業團體法第19條：僅會員代表出席會員大會的代理','D0050100',19)];
 }else if(joint){
  summary='一般協會若依法只召開一場真正的理監事聯席會議，可以留存該場聯席會議的紀錄；出席和表決仍由理事、監事各自計算，不是把兩邊人數合在一起過半。';
  steps=[['兩邊召集人同意後召集，按聯席規則通知','理事長與監事會召集人都要同意。應於開會7日前通知應出席者會議種類、時間、地點及議程；緊急事故召集臨時會議才看開會前1日送達的例外。一般依兩人共同主持，另有章程規定或會議決議者從其規定。'],
  ['每邊分開核算並如實記載','理事和監事各過半數出席；出席的理事和監事依各自過半數或較多數同意行之。不拿一邊補另一邊的人數或票數，也不把代理當成本人出席。聯席會議的決議如另有法令要求報備，附文件依規定辦理。']];
  refs=[guide(11),guide(12),act(31)];
 }else{
  summary='如果是一般協會，同一天先後實際召開兩場會議，仍要分別製作會議紀錄，按各自法定召集、出席和表決規則辦理。即使一起寄通知，也要分清每場的會議時間、應出席者與議程，不能用一份不分場次的紀錄取代。';
  steps=[['實到、離席和表決要按各場記錄','兩場各記開會日期、時間、應出席和實際出缺席、各項決議。理事和監事本人應親自出席各自會議；監事離席後不能由理事代簽或補寫他沒投的票。當時不符出席或表決門檻，不補寫成通過。']];
  if(assembly)steps.push(['大會期限不一併套到另場會議','會員（代表）大會紀錄在該場閉會後30日內報主管機關備查；另場的理事會、監事會紀錄留存供會員依規查閱，只有依法規需報的決議才檢附文件報辦，各算各的。']);
  else steps.push(['另查是否有依法必須報送的決議','理事會和監事會各自留存紀錄。僅依法令須報核辦或備查的決議，才依相關程序檢送，不使用會員大會閉會後30日的統一規則。']);
  refs=[guide(11),guide(12),guide(16),act(31)];
 }
 return {direct:true,category:commerce?'商業同業公會｜聯席會議':'協會會務｜分開開會或聯席',title,summary,steps,refs,questionState:{focus:'cross-meeting-separate-or-joint'},meetingRecordsScopeContext:{type:commerce?'commerce':'association'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedMeetingRecordsScope=route;
})(typeof window==='object'?window:globalThis);
