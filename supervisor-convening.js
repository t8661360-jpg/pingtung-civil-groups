(function(root){
'use strict';
const r=(n,c,a)=>({title:n+'第'+a+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+c+'&flno='+a});
const C=a=>r('合作社法','D0050112',a), M=a=>r('人民團體會務輔導辦法','D0020094',a), A=a=>r('人民團體法','D0050091',a), B=a=>r('商業團體法','D0050100',a), R=a=>r('合作社監事監查規則','D0050122',a);
const zh=s=>{
 if(!s)return null;
 if(/^\d+$/.test(s))return Number(s);
 const n=x=>({零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9})[x];
 if(!s.includes('十'))return n(s)??null;
 const [a,b]=s.split('十');return (a?n(a):1)*10+(b?n(b):0);
};
function route(input,last){
 const coopDeadline=root.verifiedCoopAnnualClosing?.(input,null);if(coopDeadline?.coopDeadlinePriority)return null;
 const q=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>520)return null;
 const deny=/(?:不是|並非|而非|不屬於)(?:普通|一般)?(?:協會|社會團體|合作社|商業同業公會|信用合作社|監事|社員)(?=$|[，,、。；;]|的|[，,]?是)/g;
 const t=q.replace(deny,'');
 // Match the requested meeting, not the membership assembly the user just rejected.
 const rejectedAssembly=/(?:不是|而非|並非|不問)(?:要(?:開|問))?(?:臨時)?會員(?:代表)?大會/;
 const monitorQuestion=t.replace(rejectedAssembly,'');
 const ordinaryMonitor=/協會|社會團體/.test(monitorQuestion)&&!/合作社|公會|工會|農會|漁會|依法規另定/.test(monitorQuestion)&&
  !/(?:不是|並非)(?:普通|一般)?(?:協會|社會團體)/.test(monitorQuestion);
 const ownMonitor=/臨時監事(?:會|會議)|監事會(?:臨時|要臨時)/.test(monitorQuestion)&&
  !/(?:不是|並非|不問)(?:要開)?臨時監事會/.test(monitorQuestion);
 const majorityMonitor=/(?:過半(?:數)?|超過半數|多過半數|逾半(?:數)?)(?:的)?監事.{0,12}(?:連署|聯署|簽名)|監事.{0,7}(?:過半(?:數)?|超過半數|逾半(?:數)?).{0,10}(?:連署|聯署|簽名)/.test(monitorQuestion);
 const written=/書面|書信|紙本|連署書|聯署書/.test(monitorQuestion);
 const monitorFollow=last?.group==='am'&&/^(?:那|所以|補充)/.test(q)&&q.length<40&&/幾(?:天|日)前|通知|能不能代投|可(?:以)?代理|召集人|回執/.test(q)&&
  !/理事會|會員大會|會員代表大會|合作社|公會|換題|另問/.test(q);
 if(monitorFollow||(ordinaryMonitor&&ownMonitor&&majorityMonitor&&written&&
   !/會員(?:代表)?大會|社員大會|臨時理事會/.test(monitorQuestion))){
  const got=monitorFollow?last.received===true:/收到|已收件|簽收|送達|寄達/.test(monitorQuestion)&&!/未(?:曾)?收到|沒(?:有)?收到|尚未送達|沒(?:有)?送達|無法確認|還不知道/.test(monitorQuestion);
  const card={direct:true,category:'一般協會｜臨時監事會',title:'臨時監事會：收件後15日內召開完畢，不是會員大會',
    summary:(got?'召集人既已收到過半數監事的書面連署，就從實際收件算。':'須先由過半數監事書面連署，確認送達召集人。')+' 監事會召集人應在收件後15日內把臨時監事會開完，不是30日，也不只是發出通知。',
    steps:[
      ['召集與通知分開','由監事會召集人（常務監事）召集；不能親自召集時，依章程由代理人召集。原則須在開會7日前通知應出席者；只有因緊急事故召集且通知在會前一日送達，才適用例外。'],
      ['保留送達紀錄，逾期走正式程序','書面連署以雙掛號函知召集人，取得回執後報主管機關備查。逾期未開完，由主管機關依法決定是否指定一名監事召集，不由連署人自行發正式通知。'],
      ['代理召集不等於代理投票','監事應親自出席，不能委託別的監事代出席、代投或充作出席人數。']
    ],refs:[M(11),M(13),M(14),A(31),A(32)],supervisorConveningContext:{group:'am',received:got},questionState:{focus:'verified-supervisor-convening'}};
  return card;
 }
 if(/信用合作社|信合社|工業(?:同業)?公會|職業工會|醫師公會|律師公會|管委會|農會|漁會|罷免|改選|例行理事會/.test(t))return null;
 const coop=/合作社|社員大會/.test(t), assoc=/協會|社會團體/.test(t), biz=/商業(?:同業)?公會/.test(t);
 if([coop,assoc,biz].filter(Boolean).length>1)return null;
 const assembly=/臨時.{0,6}(?:社員|會員|代表)?大會|開.{0,4}(?:社員|會員|代表)大會|(?:召集|召開).{0,6}大會/.test(t);
 const monitor=/監事/.test(t);
 const ask=/召集|召開|自己.{0,9}(?:通知|寄|開)|誰.{0,5}開|發函|開成|沒開|沒回|書面通知/.test(t);
 const roleMember=/不是監事|我(?:是|們是).{0,10}(?:一名|一個|普通)?社員|我們社員|社員.{0,8}(?:願意|要).{0,8}(?:連署|簽名)/.test(q)&&!/不是社員|不是(?:由)?大家連署/.test(q);
 const shortage=/有|只有|共有|共|全體|[0-9一二兩三四五六七八九十]+個社員/.test(t)&&/願意簽|連署|簽名/.test(t);
 const follow=!!last&&/^(?:所以|那|如果|更正|補充|其實)/.test(q)&&!/換個|換一題|另問|新題/.test(q)&&!assoc&&!biz&&!roleMember&&/十天|10天|書面通知|哪天通知|幾天|不等|沒回/.test(t)&&(/監事|不是.*連署/.test(q)||/^(?:所以|那).{0,6}(?:還要|也要|要等|通知)/.test(q));
 const group=coop&&roleMember&&shortage&&/自己.{0,8}(?:召開|召集|開)/.test(t)?'cm':
   coop&&monitor&&assembly&&ask&&!roleMember?'cs':
   assoc&&monitor&&assembly&&ask&&/發函|掛號|寄|收.{0,7}(?:天|日)|請理事長/.test(t)?'as':
   biz&&monitor&&assembly&&ask&&/函請|發函|五分之一|不召集|不開|等明年/.test(t)?'bs':follow?last.group:null;
 if(!group)return null;
 const steps=[];let summary,title,refs;
 if(group==='cm'){
  const n=zh(Array.from(t.matchAll(/([0-9一二兩三四五六七八九十]+)[個名位]?社員/g)).at(-1)?.[1]);
  const k=zh(t.match(/([0-9一二兩三四五六七八九十]+)[個名位]?(?:人)?(?:願意簽|已連署|簽名)/)?.[1]);
  const min=n?Math.ceil(n/4):null;
  title='合作社社員連署和監事召集不同';
  summary=min&&k!==null&&k<min?''+n+' 名社員至少要 '+min+' 人書面請求；'+k+' 人不夠，不能自行發通知開會。':'社員不能跳過程序自行開會：須全體社員四分之一以上書面請求理事會。提出後 10 日內理事會未發召集通知，才能呈報主管機關後依法自行召集。';
  steps.push(['先核有效社員和連署','書面要載明提議事項、理由，並保留提出證明。10 日是看理事會有沒有發召集通知，不是要求 10 日內開完。監事因有必要執行監查召集，是另一條途徑，不適用在普通社員身上。']);
  refs=[C(39),C(46),C(47)];
 }else if(group==='cs'){
  title='合作社監事因監查有必要，可召集臨時社員大會';
  summary='監事為了執行法定監查、確有必要時，可以召集臨時社員大會。不用先湊社員連署，也不用等理事會 10 日；這兩個條件是由社員請求召集時才適用。';
  steps.push(['把必要性、通知與主席分開','先把監查事項、召集原因和提議事項留下書面。社員大會原則仍於 7 日前書面通知社員，不因帳務緊急就自行省掉通知。由監事召集的臨時大會，經出席人數過半數同意，臨時公推一人當主席。'],
             ['財務疑義要查證和保全，不當成已查明','保存可依法調閱的帳冊和往來紀錄。應請理事會處理的事項，依監事會程序送理事會並請其書面答覆；對外不公開尚未查明的指控或社員個資。']);
  refs=[C(39),C(46),C(47),r('合作社法施行細則','D0050113',12),R(2),R(7),R(8),R(9),R(11)];
 }else if(group==='as'){
  title='協會監事會可函請開會員大會，不能自行召集';
  summary='這是臨時會員大會，不是監事會。監事會發函是請理事長召集；不能直接代發大會通知或開會表決。理事長實際收到後 30 日內仍未召開完畢，可請原主管機關依法決定是否指定一位理事召集。';
  steps.push(['按回執算，不按寄出日或有無回信','保存雙掛號函及回執，按規定報主管機關備查。30 日是要開完，不是回覆或發通知的期限。大會原則仍須在 15 日前通知並報請主管機關派員列席；緊急事故召集臨時會議才另看前一日送達的例外。出席以最近一次理事會審定的名冊核對。']);
  if(/財報|決算|查帳/.test(t))steps.push(['先按程序補足資料，再審決算','缺的經費資料由理事會釐清，監事會可寫明糾正事項；理事會不處理，得提報會員大會。不能把監事會的函直接當成決算表決。']);
  if(/改章程|修章/.test(t))steps.push(['章程案要另行按議案處理','修章由合法召集的會員（代表）大會依章程和法定表決門檻處理。不要在召集或議案資格未確定前，把這次會議當成已可表決。']);
  refs=[A(25),A(26),A(27),A(32),A(34),M(15),M(17)];
 }else{
  title='商業同業公會臨時大會：先確認召集人和議程';
  summary='商業同業公會經理事會決議，由理事長召集；會員代表五分之一請求或監事會函請，是召開臨時大會的法定途徑。不能依法召集時，主管機關得指定一位理事召集，不由連署人自行公告，也不要套用一般協會的 30 日。';
  steps.push(['原則 15 日前通知','只有緊急事故召開臨時會議，且已送達、確能適時到會，才適用例外。不能只以會議叫「臨時」或有人催促就縮短。'],
             ['財報、修章要各按自己的門檻','財報依規定送監事會審核，再提大會通過並報備。若另依法納入章程變更案，須全體會員代表三分之二以上出席、出席代表三分之二以上同意；能開臨時會，不等於任何新增案都已可表決。']);
  refs=[B(27),B(28),B(29),B(37)];
 }
 return {direct:true,category:'會務｜臨時大會的召集權',title,summary,steps,refs,supervisorConveningContext:{group:group==='cs'?'cs':null},questionState:{focus:'verified-supervisor-convening'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedSupervisorConvening=route;
})(typeof window!=='undefined'?window:globalThis);
