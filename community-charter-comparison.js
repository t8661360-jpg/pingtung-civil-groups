// Issue #1057: verified community-association charter comparison; not a conversion or counted-vote route.
(function(root){
'use strict';
const law=(title,pcode,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n});
const p=n=>law('人民團體法第'+n+'條','D0050091',n);
const m=n=>law('民法第'+n+'條','B0000001',n);
const g=n=>law('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const community={title:'衛福部：社區發展工作要點（114年7月1日生效），第3、4、17點',source:'https://www.mohw.gov.tw/dl-95694-5dc346e5-6659-487b-9bb3-42e733c51da1.html'};
const repeal={title:'原社區發展工作綱要（114年7月1日廢止）',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050077'};
const faq={title:'內政部：社會團體修章常見問答',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=84&sms=9015'};
const legalFaq={title:'內政部：法人登記及章程變更之常見問答',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'};
const counsel={title:'法務部法律字第11103502450號：法人採會員代表制之適用疑義',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype1&id=FE357325&type=E'};
const court={title:'司法院：法人登記聲請書及變更登記',source:'https://www.judicial.gov.tw/tw/cp-1365-57442-44b2f-1.html'};
const courtRule={title:'法人及夫妻財產制契約登記規則',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0010017'};
const floor={title:'內政部台內團字第1080022434號：大會修章議案可於臨時動議提出',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'};
const shared=['兩類協會的共同法源','衛福部社區發展工作要點自民國114年7月1日生效，第17點將組織、會員、職員、會議、經費及會計等事項依人民團體法及相關法規辦理。社區發展協會並非另有一套較低的修章票數。原社區發展工作綱要已廢止；仍須核對現行章程、組織區域及強制規定。'];
const filed=['未辦法院法人登記：兩類均按人民團體法第27條','應由會員（會員代表）大會決議，具資格應出席者須過半數出席，出席者須有三分之二以上同意，不是理事會自行決定，也不是全體會員三分之二。主管機關核准立案不等於法院法人登記；依法得申請，不因是社區發展協會就必須登記。'];
const legal=['已完成法院法人登記：全體會員大會另依民法第53條','依內政部一般作法，社團法人採全體會員大會時，須全體會員過半數出席且出席者四分之三以上同意；或另以全體會員三分之二以上書面同意方式辦理（不是把書面同意票混加到大會票數）。受設立許可之社團另須取得主管機關許可；涉及法院登記事項須另向原登記法院聲請變更登記。'];
const rep=['已登記且採會員代表制：不逕套全體會員算法','民法未就代表制設專門規定，法務部111年4月12日函說明兩法適用存在疑義。請原立案主管機關與原登記法院先確認適用規則，不能自行把全體會員的門檻改成代表席次，也不能逕以出席三分之二認定通過。'];
const meeting=['召集、決議及期限','採大會表決時，原則由理事會先審議提案、審定有權出席名冊，並由理事長在大會前15日發會議通知及議程。建議附修正對照表；內政部函釋一般人民團體依法仍可於大會提出臨時動議。通過後依人民團體法第54條在章程異動後30日內報主管機關核備，若召開大會，其紀錄另依人民團體會務輔導辦法第12條在閉會後30日內報備查。若章程另定選任職員職稱、選任或解任，另依第41條辦理核准。'];
const where=['社區發展協會修改章程：屏東送件窗口及公所轉報','社區發展工作要點第3、4點明定地方及公所的社區輔導分工。依屏東縣現行承辦流程，社區發展協會先由所在地鄉鎮市公所社區業務窗口檢核文件，再由公所轉報屏東縣政府社會處；一般縣府立案社會團體則直接向原立案主管機關函報。公所的收件或函轉不等於縣府核備；各公所收件方式、個案授權及份數請先向承辦人確認，注意30日期限。'];
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>180||!/社區(?:發展)?協會/.test(t)||!/修章|改章程|修(?:正|訂|改)章程|變更章程|章程.{0,4}(?:修正|修訂|修改|變更|改)/.test(t))return null;
 // Keep transformations, special agenda items, exact tallies, and corrections with their existing dedicated handlers.
 if(/轉型|改成|改為|變成|另(?:行)?成立|重設|跨鄉|會址|遷址|改名|名稱|宗旨|服務區|組織區域|會員資格|理監事.{0,5}(?:名額|職稱|改選)|連任|連選|會費|決算|財務|募款|解散|合作社|公會|工會|農會|漁會|牴觸|抵觸|衝突|不符|另外|順便|沒有要改章程|不是要修章|不修章|更正|[0-9一二三四五六七八九十百千]+(?:人|位|名|票)/.test(t))return null;
 const compare=/一般(?:社會團體|人民團體|協會|團體)|普通(?:協會|社團|社會團體)|其他(?:協會|社會團體)/.test(t);
 const unknown=/不確定|不知道|不清楚|是否|有沒有|還在審|尚在審|只收件|尚未完成/.test(t)&&/法人|法院/.test(t);
 const neg=/未(?:曾|辦|向|在|完成).{0,8}(?:法人登記|法院登記|登記)|沒有.{0,5}(?:法院|法人登記)|還沒.{0,8}(?:法人|登記)|只有.{0,8}立案/.test(t);
 const pos=/已.{0,9}(?:法人登記|登記成社團法人|法院登記)|已法人化|是社團法人|法院發.{0,5}法人證書|有法院法人登記/.test(t);
 const status=compare||unknown?'unknown':neg?'filed':pos?'legal':'unknown';
 const isRep=/會員代表(?:大會|制|席次)|代表大會/.test(t);
 const steps=[shared];
 if(status!=='legal')steps.push(filed);
 if(status!=='filed'){
   if(status==='legal'&&isRep)steps.push(rep);
   else {steps.push(legal);if(status==='unknown'||isRep)steps.push(rep);}
 }
 if(status==='unknown')steps.push(['試算例（全體會員大會）','假設全體100人、有效出席60人：未登記至少40人同意；已登記至少45人同意；若另採全體書面同意方式，須至少67人。如只有50人出席，兩種大會方式均未達過半數。']);
 steps.push(meeting,where);
 const docs=['呈報公文','會員（會員代表）大會會議紀錄（應出席、實際出席、同意及不同意等票數）','出席簽到簿及依法有效的委託書（如有）','章程修正條文對照表（含修正理由）','修正後完整章程','相關會員（代表）名冊及其他證明，依變更事項及承辦要求檢附'];
 if(status!=='filed')docs.push('已法人登記者：另依原登記法院要求準備變更登記聲請書、決議或書面同意證明、修正後章程、主管機關核准或核備文件等；確認登記事項及期限，不把行政核備30日直接當成法院期限。');
 return {direct:true,category:'社區發展協會｜章程變更',title:'社區發展協會與一般社會團體修章：共同法源、法人身分及送件差異',summary:status==='filed'?'未辦法院法人登記，兩類協會一般皆依人民團體法第27條：大會過半數出席，出席者三分之二以上同意。屏東社區發展協會另經公所檢核轉報。':status==='legal'?(isRep?'已辦法院法人登記且採會員代表制，須先確認主管機關及法院適用門檻，不能直接認定出席三分之二即可。':'已辦法院法人登記並採全體會員大會，另依民法第53條：過半數出席及出席者四分之三以上同意，或全體會員三分之二以上書面同意。'):'基本規則相同，但不是所有協會的門檻、送件流程都完全一樣。先確認法院法人登記與會員大會型態，社區發展協會另有公所輔導及送件分工。',steps,docs,refs:[community,repeal,p(3),p(11),p(26),p(27),p(41),p(54),g(10),g(12),faq,floor,...(status==='filed'?[]:[m(31),m(53),p(28),legalFaq,counsel,court,courtRule])],notes:['立案證書與法院法人登記證書不同。請先查明各該團體身分；若章程或特別法另有適法規定，應一併核對。','涉及社區組織區域、宗旨、轉型等變更，應另作個案審查，不宜只按一般修章處理。'],questionState:{focus:'compound'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommunityCharterComparison=route;
})(typeof window!=='undefined'?window:globalThis);
