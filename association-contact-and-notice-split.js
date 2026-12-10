(function(root){
'use strict';
const scope='association-contact-and-notice-split';
const other=/合作社|工會|公會|縣(?:市)?商業會|農會|漁會|基金會|管委會|法院|行政處分|政府資訊公開法|縣府持有|態樣外洩|個資外洩|帳冊|財報|決算|退信|寄錯|寄到舊|選舉名冊|不是(?:一般|普通)協會/;
const normalize=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const reset=/^(?:換題|換一題|換個問題|換新問題|換個題|新問題|另問|改問)/;
const correction=/^(?:只更正|更正|只改|只補充|補充)/;
const contactChoice=/^櫃檯確認查閱對象:(?:own|roster)$/;
const nextNotice=/(?:例行|緊急|下次|本次|下一次|下一場|這次|這一場|會前|開會前).{0,18}(?:理事會|監事會|聯席會|通知|發出|寄出|寄|送達|收到)|(?:理事會|監事會|聯席會).{0,25}(?:通知|發出|寄出|寄|送達|收到)/;
const privateAsk=/(?:查|看|閱覽|核對|更正|改|公布|公開).{0,15}(?:電話|手機|地址|住址|個資|聯絡資料|名冊)|(?:電話|手機|地址|住址|個資|聯絡資料|名冊).{0,12}(?:查|看|閱覽|核對|更正|公布|公開)/;
const oldAssembly=/(?:會員(?:代表)?大會).{0,7}(?:已(?:經)?|都)?(?:閉會|散會|開完|開過|已開|結束).{0,12}(?:紀錄|記錄)|(?:已閉會|已散會|已開完)的?(?:會員(?:代表)?大會).{0,5}(?:紀錄|記錄)|(?:前次|上次|上回)(?:會員(?:代表)?大會).{0,9}(?:紀錄|記錄)/;
const hasTime=r=>Object.values(r?.socialNoticeTimelineContext?.states??{}).some(s=>s.sent!=null||s.received!=null);
function combine(contact,notice){
 // The dedicated notices component owns procedural facts, including the identification of previous meetings.
 const n=notice.steps;
 const nctx=notice.socialNoticeTimelineContext;
 const meetingRefs=notice.refs;
 const contactSteps=contact.steps.filter(([k])=>!k.startsWith('理事會、監事會或聯席會議紀錄')&&!(nctx.records&&k.startsWith('團體的前次')));
 const steps=[...n,...contactSteps];
 const refs=[...new Map([...meetingRefs,...contact.refs].map(x=>[x.source,x])).values()];
 return {direct:true,guarded:true,title:'會議通知、紀錄和資料查閱分開算',category:'一般協會｜會務與個資',summary:'先按不同事項處理。會議通知以各場自己的時點判斷，團體紀錄的報備期限與會員的個資請求期限不互相影響。',steps,refs,...(contact.choices?.length?{choiceHeading:contact.choiceHeading,choices:contact.choices}:{}),associationContactNoticeSplitContext:{scope,notice,contact},questionState:{focus:scope}};
}
function personalAccuracy(t,prior){
 const scoped='association-personal-accuracy';
 if(reset.test(t)||/法院|合作社|基金會|信用合作社|縣府持有|外洩|洩漏|被盜|誤寄|資安|查帳|財報|會議紀錄|退會|不是本人|替我(?:爸|媽|朋友)/.test(t))return null;
 const follow=prior?.scope===scoped&&correction.test(t)&&/只(?:有|要|想|是).{0,20}(?:查|閱覽|看)/.test(t)&&/(?:副本|複本)/.test(t)&&/自己的資料|本人資料/.test(t);
 const initial=/協會/.test(t)&&/(?:我(?:的|本人|要)|自己|當事人|本人)/.test(t)&&/電話|地址|聯絡|個資|本人資料/.test(t)&&
  /更正|寫錯|抄錯|補正|申請改/.test(t)&&/暫停|停(?:止|用)|正確性.{0,5}爭議|傳給|傳了|已取得|曾提供|通知哪/.test(t)&&!/不是.{0,3}要更正|只要查閱|全體會員.{0,3}改/.test(t);
 if(!follow&&!initial)return null;
 const pd=n=>({title:'個人資料保護法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno='+n});
 const read=follow||/查閱|查自己|看自己|副本|複本/.test(t);
 const recipient=initial&&/傳給|傳了|已取得|曾提供|通知哪|通知嗎/.test(t);
 const action=read?['只查閱本人或拿本人複本','向持有資料的協會正式提出；受理後 15 日內作成准駁，必要時最多再延 15 日並書面說明原因。依法不予提供的例外另核對，不因此請求整份會員名冊。']:null;
 const steps=follow?[action]:[
  ['先向持有資料的協會提出','說明是哪一項本人資料有誤、適當釋明並經正式管道核身；更正或補充申請受理後 30 日內作成准駁，必要時最多再延 30 日，並書面通知原因。'],
  ['有正確性爭議時，原則先停用','協會應主動或依本人請求停止處理或利用該筆資料。只有執行職務或業務所必須，或當事人書面同意，並且註明爭議時，才有例外。'],
  ...(recipient?[['曾提供給其他對象，不等於改自己檔案就好','如果因可歸責於協會的事由，資料原先未更正或補充，協會應在更正或補充後通知曾提供利用的對象，例如曾收到該筆資料用於印製的受託方。不是把全體會員的個資一併通知或交給申請人。']]:[]),
  ...(read?[action]:[]),
  ...(/(?:全體|整份|其他)會員.{0,6}(?:電話|聯絡|名冊)/.test(t)?[['別人的電話不是本人請求範圍','本人個資請求不包含全體會員的電話。只有另有合法依據時才可按必要的範圍提供。']]:[])];
 return {direct:true,guarded:true,category:'一般協會｜本人資料正確性',title:follow?'只申請查閱本人資料或副本':'更正本人資料，先處理有爭議的使用',summary:follow?'這次只查本人資料或拿複本，不走更正期限。':'先向持有資料的協會提出；資料正確性有爭議時，原則上先停止處理或利用。',steps,refs:[...(!follow?[pd(11)]:[]),...(read?[pd(10)]:[]),pd(13)],associationContactNoticeSplitContext:{scope:scoped},questionState:{focus:'association-contact-and-notice-split'}};
}
function route(raw,prior,contactRoute,noticeRoute){
 const t=normalize(raw);
 const accuracy=personalAccuracy(t,prior);if(accuracy)return accuracy;
 if(!t||t.length>430||reset.test(t)||other.test(t)||typeof contactRoute!=='function'||typeof noticeRoute!=='function')return null;
 const old=prior?.scope===scope?prior:null;
 if(old&&contactChoice.test(t)){
  const contact=contactRoute(t,old.contact.ownContactAndRecordsContext);
  return contact?combine(contact,old.notice):null;
 }
 if(correction.test(t)){
  if(!old||!nextNotice.test(t)||!/(?:理事會|監事會|聯席會)/.test(t))return null;
  // If this turn also asks to alter a contact fact, don't preserve it by assumption.
  if(/(?:同時|另外|並且)(?:也|把|要|改|想|要改)?.{0,12}(?:更正|改|改成|不是)(?:本人|手機|地址|名冊|查閱)/.test(t))return null;
  const notice=noticeRoute(t,old.notice.socialNoticeTimelineContext);
  return hasTime(notice)?combine(old.contact,notice):null;
 }
 if(!nextNotice.test(t)||!privateAsk.test(t)||!oldAssembly.test(t)||!/(?:一般|普通)(?:立案)?(?:協會|社會團體)|我們(?:的)?協會/.test(t))return null;
 let contact=contactRoute(t);
 const notice=noticeRoute(t);
 if(!hasTime(notice)||!contact?.ownContactAndRecordsContext||!notice.socialNoticeTimelineContext.records)return null;
 const c=contact.ownContactAndRecordsContext;
 if(!(c.rd||c.fx||c.roster||c.publicRoster||c.unclear))return null;
 if((c.rd||c.fx)&&/(?:不是|並非)(?:要|想)?(?:看|查|閱覽)(?:其他會員|別人|他人)/.test(t)&&!/公開|公布|上網|社群|名冊/.test(t)){
  contact={...contact,steps:contact.steps.filter(([name])=>!name.startsWith('不要把他人聯絡資料整份公開'))};
 }
 return combine(contact,notice);
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedAssociationContactNoticeSplit=(q,p)=>route(q,p,root.verifiedAssociationContactAndRecords,root.verifiedSocialNoticeTimeline);
})(typeof window==='undefined'?globalThis:window);
