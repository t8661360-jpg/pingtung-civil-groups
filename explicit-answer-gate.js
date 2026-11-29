(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const src=(title,source)=>({title,source});
const law=(title,pcode)=>src(title,'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+pcode);
const sources={
 association:law('人民團體法：籌組、立案與法人登記','D0050091'),
 meetings:law('人民團體會務輔導辦法：會議召集與按章程代理','D0020094'),
 election:law('人民團體選舉罷免辦法：理事長真正出缺','D0050093'),
 coop:law('合作社法：法人、設立、社股與書面代理','D0050112'),
 civil:law('民法：契約解除及回復原狀','B0000001'),
 consumer:law('消費者保護法：適用及消費爭議處理','J0170001'),
 tax:law('稅捐稽徵法第48條之1：自動補報補繳','G0340001'),
 donation:src('財政部：機關團體受贈物品公益轉贈','https://law-out.mof.gov.tw/LawContent.aspx?id=GL008678'),
 funding:src('屏東縣社會處：魅力社區活化計畫及附件','https://www.pthg.gov.tw/planjdp/cp.aspx?n=869576B0BC09C36D')
};
const card=(title,summary,steps=[],refs=[])=>({direct:true,alignmentChecked:true,category:'小屏先核對適用情況',title,summary,steps,refs,questionState:{focus:'cross-explicit-answer-gate'}});
const contest=(q,a)=>{
 const t=norm(q),title=norm(a?.title),cat=norm(a?.category),body=norm(a?.summary);
 if(!t||t.length>1400||!title||/^小屏先核對適用情況$/.test(cat))return null;
 // Do not displace safety/first aid, including follow-ups that happen to mention an organization.
 if(/急救|先打119|立刻打119|立即打119|聯絡119|緊急求助|撤離|避免觸電/.test(title))return null;
 if(/(?:不是|並非|不是在問)(?:協會的?)?(?:會員)?會費/.test(t)&&/報名|課程|學費|材料費/.test(t)&&/退費|退錢|取消|退款|折抵/.test(t)&&/會費/.test(title)&&!/課程|材料費|學費|報名費/.test(title)){
  return card('課程報名退費，不套用會員會費規則','先分清是學員退出、還是主辦單位取消。報名費與材料費不是會員會費，不能直接套章程的會費退費規則。',[
   ['向承辦報名的單位核對','拿報名條件、付款及取消通知，請契約相對方列明已上課、教材有無交付、退款金額與依據。主辦取消時，不必先答應只換下期折抵；是否須退款及哪些項目能扣除，待核對約定及適用法。'],
   ['不猜統一比例','屬消費交易可向1950諮詢；如涉及補助，另由團體向原核定機關查核銷更正。不在小屏貼帳號或收據個資。']
  ],[sources.civil,sources.consumer]);
 }
 const chairStatusUnknown=/(?:是不是|是否|有沒有)(?:已|正式)?(?:辭職|辭任|出缺|准辭)|(?:不確定|不知道|還沒查清).{0,22}(?:辭職|辭任|出缺|准辭)|(?:有人說|聽說).{0,10}(?:出國|請假|辭職|辭呈)/.test(t);
 if(/理事長/.test(t)&&!chairStatusUnknown&&/(?:不是|並非|沒有|沒)辭職|未辭任|沒有出缺|還在任|仍在任|未(?:提出|提|提交|送交)?辭呈/.test(t)&&/出國|暫時|請假|住院|休假/.test(t)&&/補選|出缺/.test(title)&&!/暫時|請假|不必補選/.test(title)){
  return card('暫時不能到場，不等於理事長出缺','如果只是出國或請假、仍在任，不能直接套用出缺補選。先查章程的代理規定。',[
   ['分開確認誰能做什麼','召集理事會、主持會議、代表團體簽公文與銀行授權未必是同一件事。先照章程、決議或授權文件辦，留代理期間與權限；銀行事項向原銀行核對。'],
   ['真正出缺才走補選或依法代理','若實際有辭任、死亡或其他出缺事由，另查剩餘任期及人民團體選舉罷免規定；不要從出國天數推定。']
  ],[sources.meetings,sources.election]);
 }
 if(/(?:不是|並非|沒有)(?:社員)?(?:身故|死亡|過世)/.test(t)&&/(?:本人|我(?:是|要|想))/.test(t)&&/社股|股金/.test(t)&&/轉給|讓與|轉讓/.test(t)&&/死亡|身故|過世/.test(title)){
  return card('本人轉讓社股，和請人代投是兩件事','您問的不是身故繼承。若是一般合作社，社股讓與原則上要先經合作社同意；不是社員的朋友不能替您代理社員大會。',[
   ['與合作社確認轉股及會籍','核對章程、同意程序和受讓人入社資格；不能用口頭先轉，把對方當成已經入社。'],
   ['不要把出席授權混在轉股裡','一般合作社社員不能出席社員大會，可書面委託其他社員；同一代理人不得代理二人以上。若是信用合作社或選舉等有特別規定，另核身分與適用規則。']
  ],[sources.coop]);
 }
 const already=/(?:縣府|主管機關)(?:已|已有|准予|同意|准)?立案|(?:已|已經|辦好)立案/.test(t);
 const courtCorrection=/法院/.test(t)&&/要求補件|補文件|退件|補件|退回/.test(t)&&/(?:不是|並非)(?:已經)?(?:取消|撤銷|廢止)立案/.test(t);
 if(already&&courtCorrection&&(!/法院/.test(title)||/撤銷|清算|解散/.test(title))&&!/已完成法人登記/.test(t)){
  return card('法院要補件，不等於縣府撤銷立案','若縣府立案仍有效，可按章程辦理一般會務；法院法人登記尚未完成，不能自稱社團法人。',[
   ['法院、國稅局與租約分開','照法院書面通知補件；扣繳統編向轄區國稅局確認申請文件，統編不是法人證明。租約應照實際立案名稱與授權簽署，先跟對方確認文件和責任，不用尚未取得的法人名義。'],
   ['法院登記完成才開始算備查期限','法院完成登記後，30日內將證書影本送原主管機關備查。']
  ],[sources.association,src('司法院：社團法人登記','https://www.judicial.gov.tw/tw/cp-1358-2734-9a89f-1.html')]);
 }
 if(/(?:我們是|我是|本會屬|本社是|^)(?:一般|普通)合作社/.test(t)&&/(?:不是|並非)(?:一般)?協會/.test(t)&&/法院|法人|開始經營/.test(t)&&/協會|社團法人/.test(title)&&!/合作社/.test(title)){
  return card('一般合作社，不用套協會的法院法人登記','一般合作社依合作社法辦妥成立登記後為法人，不另辦協會的法院社團法人登記。',[
   ['核對設立證明和開業時間','原則上設立後六個月內開始經營；天災事變或不可抗力，可向主管機關申請展延。若持有的只是其他通知，先找合作社主管機關確認登記狀態。']
  ],[sources.coop]);
 }
 if(/補報|補繳/.test(t)&&/漏|未報/.test(t)&&/報稅|國稅局|原申報|申報|稅款/.test(t)&&/利息|加息/.test(t)&&/存款利息/.test(title)){
  return card('申報更正的加計利息，不是存款利息','先請轄區國稅局核對是不是要更正，以及有沒有應補稅額。沒收到來信，不代表還沒被檢舉或調查。',[
   ['有漏稅才核對適用條件','在未被檢舉且未進入稽徵機關或指定人員調查前，自動補報並補繳所漏稅款，依法核對免罰及按日利息。是否適用要依案件狀態，不能保證。'],
   ['若涉及捐贈物資','若只是未轉售的實物公益轉贈，先按財政部令及留存簿據核對，不硬補作現金收入。']
  ],[sources.tax,sources.donation]);
 }
 if(/好讚/.test(t)&&/魅力社區/.test(t)&&/查無|名冊/.test(title)&&/團體查詢/.test(cat+title)){
  return card('好讚認證與魅力社區補助是不同程序','您不是在查團體名冊。好讚是成果認證，魅力社區是方案補助；曾得認證不表示一定能領補助，也不表示不能再申請。',[
   ['先查當年度計畫','對照各自公告的資格、收件程序與附件。已有補助的核銷依原核定，不把認證當成補助結案；不拿去年的日期當今年期限。']
  ],[sources.funding]);
 }
 if(/(?:不是|並非)(?:要|想|在)?(?:查團體|找團體|查名冊|找名冊)|不查(?:名冊|團體資料)/.test(t)&&/團體查詢/.test(cat)&&/怎麼|如何|能不能|要不要/.test(t)){
  return card('這不是團體名冊查詢','您問的是辦理方式，不是在查團體資料。小屏目前沒掌握足夠的依據，先不要拿查詢結果當答案。請補充您要辦的事項，或洽原承辦確認。');
 }
 return null;
};
contest.mayCheck=q=>/不是|並非|沒有出缺|未辭任|沒有辭職|沒辭職|不查名冊|補報|補繳|好讚|還在任|仍在任|未(?:提出|提|提交|送交)?辭呈/.test(norm(q));
if(typeof module==='object'&&module.exports)module.exports=contest;else root.verifyExplicitAnswerAlignment=contest;
})(typeof window==='object'?window:globalThis);
