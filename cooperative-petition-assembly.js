(function(root){
'use strict';
const coop={title:'合作社法第39、46至50條：臨時社員大會',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const detail={title:'合作社法施行細則：大會主持及社員社籍',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050113'};
const pick=[['wait','還沒送正式書面請求'],['deadline','已滿10日，理事會仍未發通知'],['notice','理事會已發召集通知']];
const norm=q=>String(q||'').normalize('NFKC').replace(/\s+/g,'');
const newTopic=/^(?:換(?:個|一個)?(?:新)?(?:問題|題目)|另外問|另問|新題|再問另一個)/;
const petition=/連署|書面.{0,10}(?:請|要|提|聲請)|提出.{0,4}請求|要求.{0,7}(?:開|召集)|請(?:理事會|求).{0,8}(?:開|召集)|自行召集|自己開|理事會.{0,20}(?:沒|未|不).{0,5}通知/;
function num(t,re){const m=re.exec(t);return m?+m[1]:null;}
function timelyPetitionNotice(t){
 if(!/(?:一般|普通|消費|運銷|勞動|生產)合作社|(?:我們|本社)是合作社/.test(t)||!/社員|臨時(?:大會|會議)/.test(t))return false;
 if(/信用合作社|儲蓄互助社|公會|協會|社員代表大會|流會|解散|除名|核銷|決算|改選|備查|個資|另一題|順便/.test(t))return false;
 if(!/[連聯]署|請求書|書面請求|臨時社員大會|社員臨時會|社員.{0,8}請求.{0,6}(?:臨時會|臨時大會)/.test(t)||!/自行(?:另開|召集|開會)|自己.{0,8}(?:開|召集)|另開|再發.{0,8}通知/.test(t))return false;
 if(/(?:未|沒(?:有)?|未曾|不確定).{0,14}(?:發|寄|通知)|若已|假設|如果已|超過.{0,6}(?:十|10)(?:日|天)才/.test(t))return false;
 const inTime=/(?:十|10)(?:日|天)內.{0,9}(?:發|寄|通知)|(?:按時|準時|在(?:法定)?期限內).{0,8}(?:發|寄|通知)|第(?:[一二三四五六七八九十]|[1-9]|10)(?:日|天).{0,10}(?:發|寄).{0,7}通知/.test(t);
 const delayed=/會期|會議日期|(?:第|再|要|到).{0,8}(?:日|天).{0,6}開|排到|排在|才開|比較晚|晚幾天|第二週/.test(t);
 return inTime&&delayed;
}
function route(q,last){
 const clean=norm(q); const id=/[;；]櫃檯社員大會呈報確認:(wait|deadline|notice)$/.exec(clean);
 const t=id?clean.slice(0,id.index):clean;
 if(!t||t.length>400||/信用合作社|儲蓄互助社|公會|財團法人|聯合社|社員代表大會|已自行召集.{0,12}(?:撤銷|無效)|兩次.{0,5}流會|流會.{0,5}兩次|同一批郵件/.test(t))return null;
 const continuation=last&&!newTopic.test(t)&&/^(?:更正|補充|其實|剛才|那要是|那如果)/.test(t)&&/第.{1,4}天|通知|書面|理由|已滿|期限|提案/.test(t)&&!/協會|會員大會|理事會.{0,4}會議|監事會議|另家合作社/.test(t);
 const timely=timelyPetitionNotice(t);
 const deadlineFollow=continuation&&/^更正/.test(t)&&
  /(?:已滿|已經過|已過|超過|逾)(?:十|10)(?:日|天)|(?:十|10)(?:日|天)(?:期)?(?:已滿|屆滿)/.test(t)&&
  /(?:仍|還)?(?:沒有|沒|未)(?:發|寄)(?:出)?(?:召集|開會)?通知/.test(t)&&
  /(?:社員)?四分之一|[連聯]署|書面請求/.test(t)&&/呈報|自行召集|自己(?:開|發)|直接.{0,8}通知/.test(t)&&
  !/不確定|還沒滿|尚未滿|如果|決算|核銷|表決|已發|早已寄|沒收到/.test(t);
 const established=timely||/(?:一般|普通|消費|勞動|運銷|有限責任)?合作社/.test(t)&&(/社員大會/.test(t)||/社員/.test(t)&&/呈報|自行召集|四分之一/.test(t))&&petition.test(t);
 if(!id&&!continuation&&!established)return null;
 if(/(?:不是社員大會|不是臨時社員大會)[，,]|是要(?:開|召集)臨時理事會/.test(t))return null;
 const total=num(t,/(?:全體(?:社員)?|社員總數|社員共有|總共|一共)(\d{1,6})(?:位|名|人|個)/)??num(t,/(\d{1,6})(?:位|名|人|個)(?:社員)?中(?=\d)/)??(continuation?last.total:null);
 const signed=num(t,/(\d{1,6})(?:個|位|人|名)(?:社員|人)?(?:已經|已|都)?(?:書面|連署|提出|簽名|簽)/)??(continuation?last.signed:null);
 const internallyLate=/理事會.{0,10}(?:已發|已經發|有發|發出|寄出)通知|第\d{1,3}(?:天|日)(?:已|便|就|才)(?:發|寄)(?:出)?(?:召集|開會)?通知|收到(?:召集|開會)通知|有發召集通知|已發(?:召集|開會)通知/.test(t)&&!/沒(?:有)?收到|未收到|沒發/.test(t);
 const neverAsked=/還沒.{0,8}(?:提|送|交|寄)|尚未.{0,10}(?:申請|提出|送)|只有口頭|只在群組|只是打算.{0,5}(?:提|連署)/.test(t);
 const yesExpired=/(?:已|確定|完整|超過|逾|滿)(?:經)?(?:滿)?(?:10|十)(?:個)?(?:日|天)|(?:10|十)(?:日|天)(?:期間)?(?:已滿|屆滿|已過)|第(?:1[1-9]|[2-9]\d|十一|十二|二十)(?:日|天)/.test(t)&&/沒|未|不發|無|沒有/.test(t);
 const atTen=/第(?:10|十)(?:日|天)/.test(t);
 const status=id?.[1]||(timely?'notice':neverAsked?'wait':internallyLate?'notice':yesExpired?'deadline':atTen?'day10':'');
 const isBad=total!==null&&(total<1||(signed!==null&&signed>total));
 const need=total!==null&&total>0?Math.ceil(total/4):null;
 const short=!isBad&&need!==null&&signed!==null&&signed<need;
 const intro=short?'目前 '+signed+' 人未達全體 '+total+' 人的四分之一（至少 '+need+' 人），不能據此直接自行召集。':status==='deadline'?'如果合格書面請求提出後已滿10日，理事會仍未發出召集通知，社員可以先呈報主管機關，再依法自行召集。':status==='notice'?(timely?'不能只因會期在第10日之後，就由社員自行另開。依你所說，若如你所說，理事會已在提出請求後10日內有效發出通知，不能只因日期較晚就依第47條另行呈報自召。第47條看有沒有在10日內發通知，不是要在10日內開完。':'先看理事會何時發出召集通知。合作社法第47條看的是有沒有在10日內發通知，不是要求10日內把大會開完。'):status==='wait'?'先由全體社員至少四分之一提出載有議案及理由的書面請求，交合作社理事會並留送達證明。':status==='day10'?'第10日還沒收到通知，不宜直接當成可以自行開會。先核對期限是否走完，以及理事會有沒有在期限內發出召集通知。':'一般合作社要分清「請求」、「10日內有沒有發通知」、「呈報後自行召集」，不是請縣府指定理事。';
 const steps=[
  ['先核對社員人數和書面請求',isBad?'提供的人數不相容，先確認全體具資格社員及實際簽署名冊，不先判定。':(need!==null?'以全體 '+total+' 位社員計，至少 '+need+' 位。'+(signed!==null?'你提到 '+signed+' 位，'+(short?'人數尚不足。':'若皆具資格，人數達門檻。'):''):'全體社員至少四分之一。')+' 請求應書面記載提議事項及理由，送理事會並留實際提出日期及證明；不要把協會的五分之一套過來。'],
  ['十日內須發通知，不是開完大會','合作社法第47條以提出請求後10日內是否發出召集通知為準。越接近屆滿，越應核對提出日期、是否已發通知和送達紀錄；若理事會在期限內已通知，只因會期排在第10日後，不當然取得自行召集權。通知遲發或有瑕疵，請帶實際日期及通知向原主管機關核對，不任意開兩場。'],
  ['書面呈報後再依法召集','符合門檻並逾期仍未發通知者，由社員向原主管機關呈報再自行召集，不是等機關依人民團體法指定理事。備書面請求、提案理由、社員資格及提出證明，依法於大會七日前以書面載明召集事由及提議事項，通知合格社員（第46條），依章程／施行細則及適用法規辦理主持、出席和表決。若涉及選舉等特定議程，另核其專門規定。不要在聊天貼社員姓名、住址或完整簽名。']
 ];
 return {direct:true,category:'一般合作社｜臨時社員大會請求',title:short?'臨時社員大會：連署尚未達四分之一':'合作社社員請求臨時大會：十日看發通知，不是開完',
 summary:intro,steps,refs:[coop,detail],questionState:{focus:'cross-cooperative-petition-assembly'},coopPetitionContext:{total,signed},timelyCoopPetitionNotice:timely,coopPetitionDeadlineFollow:deadlineFollow,actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(!status&&!short?{choiceHeading:'現在進行到哪一步？',choices:pick.map(([value,label])=>({label,question:t+'；櫃檯社員大會呈報確認:'+value}))}:{})};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route};else root.verifiedCooperativePetitionAssembly=route;
})(typeof window!=='undefined'?window:globalThis);
