(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const refs=[ref('人民團體會務輔導辦法第16條：成會人數','D0020094',16),ref('人民團體會務輔導辦法第17條：經費審議及糾正','D0020094',17),ref('社會團體財務處理辦法第22條：財務查核','D0050097',22)];
const review=['每次理事會先審議','經費收支和工作執行情形應在每次理事會提出審議，再由理事會送監事會監察，不是只做年度決算。'];
const correction=['監事會發現不當的下一步','依法由監事會提出糾正意見，送理事會處理；理事會不處理時，監事會可提會員（代表）大會審議，不是監事會直接替理事會決議。留存查核依據、意見及送達資料，提大會時依法及章程排入議程；向縣府反映不等於一定會抽查或代為處理。'];
function make(title,summary,steps){return {direct:true,guarded:true,category:'一般協會｜財務監察',title,summary,steps,refs};}
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>300||/商業|公會|合作社|工會|基金會|財團法人|公益勸募|個資|停止付款|被罷免|國稅|罰鍰|雇用|舉債|停權/.test(t))return null;
 const ordinary=/一般協會|普通協會|一般社會團體|一般的協會/.test(t);
 const money=/經費收支|收支|帳務|錢花|帳目|財務|會計/.test(t);
 if(!money)return null;
 const member=/不確定.*(?:監事會|普通會員)|不知道.*(?:監事會|普通會員)/.test(t)&&/監事會.*(?:會員|會員.*監事會)/.test(t)&&/協會/.test(t);
 if(member)return make('先確認是監事會正式糾正，還是會員想了解帳務','可先看有沒有監事會的正式糾正意見或會議紀錄。',['若已正式糾正：送理事會，未處理時可由監事會提大會審議。','若只是會員個人有疑問：不能用監事會的名義糾正。可先向協會詢問哪筆收支及可閱資料，或向監事會反映。'].map((s,i)=>[i?'會員個人':'正式糾正',s]));
 if(!ordinary)return null;
 const audit=/監事會|監事盯|監事.{0,5}(?:監察|看|查)|交.*監事|誰監察/.test(t);
 const work=/工作執行|工作進度|工作情形|做了啥|做了什麼|工作做/.test(t);
 const each=/每次|每回|每場|例會|平時/.test(t)&&/理事會/.test(t);
 const fix=/糾正|理事會不處理|不理糾正/.test(t)&&audit;
 if(!fix&&!(audit&&work&&each))return null;
 if(/表決|幾票|通知期限|紀錄.*報備|收支預算.*何時|要出示|證件|個人資料|每季|查閱憑證/.test(t))return null;
 if(!fix)return make('每次理事會審議收支及進度，再送監事會','要。不是只到年度決算時才審議。',[review,correction]);
 const steps=[correction];
 if(work)steps.unshift(review);
 const m=t.match(/([0-9]{1,3})名監事.{0,12}?([0-9]{1,3})(?:位|人)(?:親到|到場|出席)/);
 if(/可(?:以)?開監事會|能(?:不能)?開監事會|過半|成會/.test(t)){
   if(!m)return null;
   const total=+m[1], present=+m[2];
   if(total<1||present>total)return null;
   const min=Math.floor(total/2)+1;
   steps.unshift(['先算監事會能不能成會',`應出席監事 ${total} 人，過半數至少 ${min} 人；題示 ${present} 人親自出席，${present>=min?'已達':'未達'}出席門檻。實際確認依法召集、簽到和其他適用程序。`]);
 }
 return make('監事會先提糾正，再依理事會有無處理分流','由監事會送理事會處理。理事會仍不處理，監事會可以提會員（代表）大會審議。',steps);
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedAssociationBoardFinanceOversight=route;
})(typeof window!=='undefined'?window:null);
