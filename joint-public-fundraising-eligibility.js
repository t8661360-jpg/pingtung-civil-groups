(function(root){
'use strict';
const src=(title,source)=>({title,source});
const charity=src('公益勸募條例第 5、6、7、13、15、16 條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138');
const permit=src('公益勸募許可辦法第 2 條：申請時程及文件','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050147');
const coop=src('合作社法第 1、2 條：合作社之目的及法人身分','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112');
const donation=src('內政部：社會團體被動接受非會員捐贈的處理','https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256737');
const county=src('屏東縣政府對民間團體補助經費作業要點','https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454');
const normal=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
const reset=/^(?:換(?:個|新)?(?:問題|題)|另問|再問別的)/;
const follow=/^(?:那|如果|更正|我更正|補充|剛才|剛剛|其實|不是)/;
function route(q,prior){
 const raw=normal(q);
 const t=raw.replace(/(?:不是|並非|不屬)(?:在問)?(?:信用合作社|信合社)(?=[,、。；;!?？！])/g,'');
 if(!t||t.length>450||/信用合作社|信合社|政治獻金|競選|募資平台|股權募資/.test(t))return null;
 if(/(?:不是|並非)(?:一般)?(?:合作社|協會|學會)(?=[,、。；;!?？！]|是)/.test(t))return null;
 if(/(?:已收|已經收|收到了).{0,15}(?:退款|退還|撤回|撤銷)|募款.{0,8}(?:期滿|違法|被檢舉)|許可.{0,6}(?:撤銷|廢止)/.test(t))return null;
 const both=/協會|社會團體|學會/.test(t)&&/合作社/.test(t)&&!/(?:不是|並非)(?:一般)?(?:合作社|協會|學會)(?=[,、。；;!?？！]|是)/.test(t);
 const active=/勸募|募款|對外邀捐|公開邀捐|募集財物/.test(t);
 const carry=prior?.jointPublicFundraising&&follow.test(t)&&!reset.test(t)&&/捐|募|許可|收據|帳戶|協會|合作社/.test(t);
 if(!(both&&active)&&!carry)return null;
 const passive=/沒有(?:對外|公開)?(?:募集|募款|邀捐)|不是(?:要|在)?(?:對外|公開)?(?:募集|勸募|募款)|沒有邀請|沒有叫人捐|沒發募款|沒向外|沒對外|未對外/.test(t)&&/主動|自己捐|沒有|未對外/.test(t);
 const combined=/合辦|一起辦|協辦|共同|聯合/.test(t);
 const justFiled=/只有|只是|僅有|只辦|只在/.test(t)&&/立案|沒有.{0,5}法人登記|尚未.{0,5}法人登記/.test(t);
 const result={direct:true,category:'公益勸募｜協會與合作社',questionState:{focus:'compound'},jointPublicFundraisingContext:{jointPublicFundraising:true},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(passive){
  return {...result,title:'自發捐贈與向公眾募款是兩件事',summary:'若確實沒有向外發出募款邀請、只是對方主動捐，不能直接當成公開勸募，也不能因此免做會計或收據。',steps:[
   ['已立案的協會先按實際捐贈入帳','請留存捐贈事實、來源、金額或物品及指定用途，依適用財務規則開正式收據。若團體本身屬公益勸募條例第 5 條的勸募團體，仍查第 6 條所列收據、公開徵信及年度報備，不套用公開募款許可流程。'],
   ['合作社不是只憑協會的資格收款','如擬由合作社收受或運用，另外核對自身章程、捐贈意旨及適用的合作社財務規則。若後續要在市集或網路主動公開邀捐，須另按第 5、7 條核資格及先取得許可。']
  ],refs:[charity,donation,coop]};
 }
 return {...result,title:'協會與合作社不能一律直接對外募款',
  summary:'對不特定公眾發起公益募款，先查誰能當申請人，再取得活動許可。'+(justFiled?'協會只有立案，不能單憑立案證書申請公開公益勸募。':'協會須符合公益性社團法人資格，只有立案不夠。')+'合作社有法人身分，也不等於已符合勸募資格。',
  steps:[
   ['先確認能不能用團體名義申請','公益勸募條例第 5 條只列公立學校、行政法人、公益性社團法人與財團法人。協會循公益性社團法人途徑要有法院法人登記及公益資格；一般合作社依合作社法成立的法人身分不能當然套成公益性社團法人。未確認合格前，合作社不要自行發起，先拿登記及章程請勸募主管機關核對。'],
   ['一起辦活動，不等於兩邊都能掛名收款',combined?'合辦時先由確實符合第 5 條的團體提出活動計畫，取得許可後依核准角色辦理並負責。合作社可討論協助場地或服務，但不以未確認合格的一方、私人帳戶或未載明的方式對外募款；協辦安排要讓主管機關核對。':'若一起辦，先由確實符合第 5 條的團體按計畫申請及負責，再確認其他協辦方可做的事；不能借用許可文號、自行掛名募款或用私人帳戶代收。'],
   ['公開邀捐、展示收款資訊前先拿到許可','原則於活動開始二十一日前送件，緊急救災等例外另查。單一縣市實體活動向活動所在地縣市主管機關；跨縣市辦理向衛福部。只透過網路等媒體者，先依官方說明向團體會址所在地主管機關核對。不是送件就能先公開收款。'],
   ['許可、專戶、收據與其他錢分開','依核准期間、地區、方式及用途辦；開捐款專戶並按第 13 條報備，收據記錄許可文號、捐贈等法定事項。主動捐贈或補助款另按來源及用途記帳，別用私人帳戶代收、互相墊支或重複核銷。']
  ],refs:[charity,permit,coop,src('衛福部：勸募活動查詢與申辦','https://www.gov.tw/News_Content_2_375010'),...(/補助|核銷|墊/.test(t)?[county]:[])]};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedJointPublicFundraisingEligibility=route;
})(typeof window==='object'?window:globalThis);
