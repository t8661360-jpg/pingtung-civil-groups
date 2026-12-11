(function(root){
'use strict';
const src=(title,pcode,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n});
const coop=n=>src('合作社法第'+n+'條','D0050112',n);
function route(input){
 const q=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=q.replace(/(?:不是|非|不問)信用合作社[，。,；;：:]?/g,'');
 if(!t||t.length>300||!/合作社/.test(t)||/信用合作社|信合社|保險合作社|協會|公會|工會/.test(t))return null;
 const roles=/(?:理事|監事|主席)/.test(t);
 const clerk=/兼(?:任|做|當)?(?:這家合作社的)?(?:事務員|技術員)/.test(t);
 const former=/(?:曾任|以前.{0,16}|之前.{0,12})[^，。；;]{0,15}理事.{0,18}(?:沒有|尚未|還未|沒|仍未)解除責任|曾任理事[^，。；;]{0,12}責任(?:未|沒|尚未)解除/.test(t);
 const cross=/(?:同業同級|同級同業|業務相同、同一級|業務性質相同.{0,5}同級|同級.{0,5}業務性質相同|同種業務.{0,4}同級|同級.{0,4}同種業務|競爭的公司|競爭關係)/.test(t)&&/兼|同時/.test(t);
 const inspect=/監事/.test(t)&&/查財產|監查財產|查帳|查理事|查閱.{0,8}紀錄/.test(t)&&/提供(?:資料|簿冊)|監查.{0,8}資料|理事會放的社員大會紀錄/.test(t);
 const convene=/召集臨時社員大會|開臨時社員大會/.test(t);
 const personnel=/(?:公務員|公務人員|機關職員|機關人員|機關承辦|縣府承辦|(?:縣府|縣政府|市政府|主管機關).{0,10}(?:上班|監督|人員))/.test(t)&&roles;
 const exact=/負有監督.{0,12}合作社.{0,6}行政責任|對(?:這家|該|本)合作社.{0,10}負.{0,4}監督|主管合作社的公務員|(?:負責|承辦|實際負責)監督(?:我們|這|那|該|本).{0,5}(?:社|合作社)|承辦(?:這間|該|本)社的監督工作/.test(t);
 const noDuty=/(?:沒有|不負|未負|不負有|不負責|並非|不是).{0,6}監督(?:這家|該|本)?合作社|不在監督該社|(?:沒有|不是|不負責|未負責).{0,8}(?:管或)?監督(?:這|那|該|本).{0,5}(?:社|合作社)/.test(t);
 if(!((personnel&&/(?:可|能|擔任|當|選|任職)/.test(t))||former&&/監事/.test(t)||cross&&roles||inspect))return null;
 // The officer question alone does not establish actual assigned supervisory duty or membership.
 const multi=/甲.{0,55}乙/.test(t);
 if(multi)return null; // one candidate's duty cannot be assigned to another candidate
 const confirmed=personnel&&exact&&!noDuty&&!/(?:不是|非|尚未成為|還沒成為)(?:(?:普通|一般)?合作社|該社|本社)?社員/.test(t)&&/是(?:(?:普通|一般)合作社)?社員|身為(?:本社|合作社)?社員|也是社員|有入(?:這個|該|本)合作社/.test(t);
 const steps=[],refs=[];
 const add=(title,body,...rs)=>{steps.push([title,body]);refs.push(...rs);};
 if(personnel){
  add('先認定是否負責行政監督這一家合作社',noDuty?'你已說不是負責監督這一家合作社的人，若不具該監督身分，第40條之1的特別限制不因此適用。但能否當理事仍須查社員資格、章程、公務員適用的人事規定及個案迴避。':confirmed?'你提供的兩個條件都具備：你是該社社員，並在主管機關對該社負行政監督責任。合作社法第40條之1規定：不得當選理事，得當選監事；監事仍須具備其他適任條件。':'如果你是該社社員，而且在主管機關對這一家合作社負有行政監督責任，合作社法第40條之1規定：不得當選理事，但得當選監事。若不具該監督身分，不能用這一條直接認定禁止或允許，仍須查社員資格、適用人事規定及個案迴避。',coop('40-1'),coop(32));
 }
 if(former)add('曾任理事而責任尚未解除','即使仍是社員，理事的責任沒有解除前，不得當選監事。',coop(40));
 if(clerk||personnel&&/監事/.test(t))add('同社職務不得兼任','監事不得兼任同一合作社的理事、事務員或技術員。',coop(40));
 if(cross)add('跨社同業與競爭職務分開看','理事、監事不得另兼業務性質相同的同級合作社的理事或監事，也不得兼任與合作社有競爭關係的團體或事業職務。違反第40條時，第74條之1明定對合作社裁罰新臺幣4,000元至50,000元並限期改善；不是把這條罰鍰直接開給該理監事。',coop(40),coop('74-1'));
 if(inspect)add('執行監查可請理事會提供資料','監事得監查財產、理事執行業務和審查第35、36條書類（包含社員大會紀錄），並可請理事會提供所需簿冊、書表及依法應備書類；不能因文件由理事會保管就一概拒絕。',coop(35),coop(36),coop(39),src('合作社監事監查規則第7條','D0050122',7));
 if(convene)add('有監查需要時可召集','為執行監查職務有必要時，監事得召集臨時社員大會，仍應依合作社法第47條於會議七日前以書面通知召集事由與提議事項。',coop(39),coop(47));
 const summary=personnel?(noDuty?'若不是負責監督這一家合作社，第40條之1不會因你在縣府上班就禁止你當選理事；仍需核對其他資格。':confirmed?(cross?'可以依法當選監事，不能當選理事。但監事仍須遵守同級同業或競爭職務的兼任限制。':'可以依法當選監事，不能當選理事。'):'重點是你是否為該社社員，而且在主管機關負責行政監督這一家合作社。兩者都符合，就不得當選理事，但得當選監事。'):former?'原任理事的責任未解除，不能當選監事。':cross?'兩種兼任都不行，且要分清誰受處罰。':'可以監查，所需書類可請理事會提供。';
 return {direct:true,category:'一般合作社｜監事資格與監查',title:personnel?'先分監督該社的職務身分，再判斷理事或監事':'監事資格、兼任及監查權逐項處理',summary,steps,refs:[...new Map(refs.map(x=>[x.source,x])).values()],questionState:{focus:'cross-coop-supervising-officer'}};
}
if(typeof module!=='undefined'&&module.exports)module.exports=route;else root.verifiedCoopSupervisingOfficer=route;
})(typeof window!=='undefined'?window:globalThis);
