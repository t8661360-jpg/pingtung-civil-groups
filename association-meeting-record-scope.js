(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const act=n=>ref('人民團體法第'+n+'條','D0050091',n);
const guide=n=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const guild=n=>ref('商業團體法施行細則第'+n+'條','D0050101',n);
function commercialJointTally(input,prior){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>240||/工業|職業|合作社|一般協會|社會團體|社團法人|工會|退出|罷免|退費|候選|改選|董事會|會員大會代理/.test(raw))return null;
 const follow=prior?.kind==='guild-joint-tally'&&/^(?:更正|補充|剛才說錯|改成)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:單獨|只有|只開)?(?:理事會|監事會)[，,。；;]?/g,'');
 const joint=/聯席(?:會議|會)?/.test(t);
 if(!(follow||joint&&/商業(?:同業)?公會|(?:做生意的|做買賣的)同業公會/.test(t))||/商業同業公會聯合會|不是(?:一場)?(?:理監事)?聯席|(?:另外|另問|換題).{0,8}另一家/.test(t))return null;
 if(/商業會/.test(t))return null;
 if(/買|購置/.test(t)&&/抵押|處分|賣掉/.test(t))return null;
 const units={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 const n=t.replace(/[零〇一二兩三四五六七八九十]{1,3}(?=[個位名人票席\/、，,；;。與和]|理事|監事|來|到|出席|同意|贊成|點頭|說好)/g,s=>{
  if(!s.includes('十'))return String(units[s]??s);
  const [a,b]=s.split('十');return String((units[a]??1)*10+(units[b]??0));
 });
 const buckets=follow?[...prior.numbers.map(x=>({...x}))]:[{},{},{}];
 let stage=0, any=false, lastSolo=null, labeledOrder=follow||/理事(?:員額|總額|各有|有|共)?\d{1,3}(?:人|位|名|個|席)?[、,，]?監事/.test(n);
 const votes=/同意|贊成|點頭|說好|[0-9]票|表決票/;
 const attendees=/出席|實到|到場|親到|(?:有|只|才|真的|人|位|名|個)到|來(?=[0-9理監])|到(?=[0-9])|[0-9]到/;
 const explicitTotal=/總額|全體|員額|編制|依法在任/;
 for(const original of n.split(/[，,。；;]+/)){
  const s=original.replace(/(?:而)?不是\d{1,3}(?:人|位|名|個|票)?(?:同意|贊成)?/g,'');
  if(!/\d/.test(s))continue;
  if(explicitTotal.test(s))stage=0;else if(votes.test(s))stage=2;else if(attendees.test(s))stage=1;
  const dual=s.match(/(?:到|出席|贊成|同意|實到)?(\d{1,3})(?:位|名|人|票)?(?:\/|和|與)(\d{1,3})(?:位|名|人|票)?(?:到|同意|贊成)?/);
  if(dual&&labeledOrder&&(stage===1||stage===2)){buckets[stage].理事=Number(dual[1]);buckets[stage].監事=Number(dual[2]);any=true;continue;}
  const oral=s.match(/(理事|監事)(\d{1,3})(?:個|位|人)?來(\d{1,3})(?:個|位|人)?/);
  if(oral){buckets[0][oral[1]]=Number(oral[2]);buckets[1][oral[1]]=Number(oral[3]);any=true;continue;}
  const inline=follow&&s.match(/(理事|監事)(\d{1,3})(?:位|名|人)出席(?:其中)?(\d{1,3})(?:位|名|人|票)(?:同意|贊成|點頭)/);
  if(inline){buckets[1][inline[1]]=Number(inline[2]);buckets[2][inline[1]]=Number(inline[3]);any=true;continue;}
  const before=s.match(/(?:^|[^0-9理監事])(\d{1,3})(?:個|人|位|名|票|席)?理事(\d{1,3})(?:個|人|位|名|票|席)?監事/);
  if(before){buckets[stage].理事=Number(before[1]);buckets[stage].監事=Number(before[2]);any=true;if(stage===0)labeledOrder=true;continue;}
  const sole=follow&&lastSolo&&s.match(/^其中(\d{1,3})(?:位|名|人|票)(?:同意|贊成|點頭)/);
  if(sole){buckets[2][lastSolo]=Number(sole[1]);lastSolo=null;any=true;continue;}
  const ms=[...s.matchAll(/(理事|監事)(?:的)?(?:總額|員額|共|有|只有|只|出席|同意|贊成|點頭){0,2}(\d{1,3})(?!\d)/g)];
  if(ms.length){lastSolo=stage===1&&ms.length===1?ms[0][1]:null;for(const m of ms){buckets[stage][m[1]]=Number(m[2]);any=true;}if(ms.length===2&&ms[0][1]==='理事'&&ms[1][1]==='監事'&&stage===0)labeledOrder=true;continue;}
  for(const m of s.matchAll(/(\d{1,3})(?:個|人|位|名|票|席)?(理事|監事)(?!會|聯席|\d)/g)){buckets[stage][m[2]]=Number(m[1]);any=true;}
 }
 const [total,att,yes]=buckets;
 if(follow&&!/其他.{0,7}(?:不變|沒變)|其餘.{0,7}(?:不變|沒變)/.test(t)){
  const priorAttendance=prior.numbers[1];const changedTotal=['理事','監事'].some(k=>total[k]!==prior.numbers[0][k]);
  const newVote=/同意|贊成|點頭|說好/.test(t);
  if(!newVote&&(changedTotal||['理事','監事'].some(k=>att[k]!==priorAttendance[k])))delete yes.理事,delete yes.監事;
 }
 if(!any||!['理事','監事'].every(k=>Number.isInteger(total[k])&&total[k]>0&&Number.isInteger(att[k])))return null;
 if(['理事','監事'].some(k=>att[k]>total[k]||(Number.isInteger(yes[k])&&yes[k]>att[k])))return null;
 const min=k=>Math.floor(k/2)+1;
 const wait=['理事','監事'].filter(k=>att[k]<min(total[k]));
 const missingVote=['理事','監事'].filter(k=>!Number.isInteger(yes[k]));
 const haveVotes=missingVote.length===0;
 const fail=haveVotes&&['理事','監事'].filter(k=>yes[k]<min(att[k]));
 const met=haveVotes&&!fail.length;
 const summary=wait.length?'未達成會門檻。'+wait.join('及')+'出席不足，不能用另一組人數、代簽或事後補票補足。':!haveVotes?'兩組出席都達成會門檻。要判定是否通過，只需補'+missingVote.join('與')+'的有效同意票數。':met?'出席及表決的數字都達標；仍要核對召集、議程及其他法定條件。':'可以成會，但這案沒有通過。'+fail.join('及')+'的同意票不足。';
 const steps=[['先算能否開會','理事 '+total.理事+' 人，至少 '+min(total.理事)+' 人出席，實到 '+att.理事+' 人；監事 '+total.監事+' 人，至少 '+min(total.監事)+' 人出席，實到 '+att.監事+' 人。兩組都要過半。']];
 if(!wait.length)steps.push(['成會後再分開算同意票','理事實到 '+att.理事+' 人，至少 '+min(att.理事)+' 票；監事實到 '+att.監事+' 人，至少 '+min(att.監事)+' 票。'+(haveVotes?'實際理事同意 '+yes.理事+' 票、監事同意 '+yes.監事+' 票。':'')]);
 steps.push(['按實際狀況記錄','各列應到、實到及同意票，沒成會或沒通過不得補寫成通過。理監事本人應出席，不得代理；未正式遞補的候補即使列席，也不補現任的出席或同意票。']);
 const refs=[{...guild(30),source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'},guild(29),ref('商業團體法第25條','D0050100',25),ref('商業團體法第31條','D0050100',31)];
 if(/購置|買新|買會館/.test(t)&&/大會|聯席/.test(t)){
  steps.push(['若這是大會先授權聯席審議的特殊購置',wait.length||!met?'聯席未達成會或表決門檻前，不能依特殊購置程序先簽。大會的授權不等於聯席已通過；合法通過後才能辦理，辦理後仍須提大會追認並報主管機關備查。':'確認特殊需要、本案確在大會事前有效授權內，且聯席決議合法後才處理；買入後須提大會追認並報主管機關備查。']);
  refs.push({title:'工商團體財務處理辦法第16條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050106'});
 }
 return {direct:true,guarded:true,category:'商業同業公會｜理監事聯席會議',title:'理事和監事分開算出席、分開算表決',summary,steps,refs,questionState:{focus:'guild-joint-tally'},meetingRecordsScopeContext:{type:'commerce',kind:'guild-joint-tally',numbers:buckets},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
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
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.commercialJointTally=commercialJointTally;}else{root.verifiedMeetingRecordsScope=route;root.verifiedCommercialJointTally=commercialJointTally;}
})(typeof window==='object'?window:globalThis);
