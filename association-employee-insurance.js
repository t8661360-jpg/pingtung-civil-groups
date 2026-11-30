(function(root){
 "use strict";
 const norm=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'');
 const fresh=/^(?:換個問題|換一題|換題|新題|新問題)[，,：:。；;]*/;
 const ins=/勞保|就保|就業保險|職災保險|災保|職業災害保險|加保|投保|勞工保險|任何保險|志工險/;
 const org=/協會|社會團體|社團法人/;
 const emp=/受[僱雇]|聘[僱雇]|[僱雇](?:用|了|一|二|兩|三|四|五|六|七|八|九|\d)|員工|工讀|兼職|臨時工|約聘|固定工時|發薪|領薪|薪水|有薪|到職/;
 const exclude=/合作社|信合社|公會|基金會|社區發展協會|農會|漁會|公司行號/;
 const onlyVolunteer=/(?:只有|純粹|純屬|只是|單純|確實是|擔任)志工|不支薪|無薪|不是員工|沒有[僱雇]傭|並非受[僱雇]/;
 const route=(question,previous)=>{
   const q=norm(question), t=q.replace(fresh,'').replace(/(?:不是|並非)(?:一般)?(?:合作社|信合社|公會|基金會|社區發展協會)/g,'');
   if(!t||t.length>420||exclude.test(t)||onlyVolunteer.test(t)||/理事長.{0,6}(?:親屬|女兒|兒子|配偶)|理事兼|監事兼/.test(t))return null;
   const own=org.test(t)&&ins.test(t)&&emp.test(t);
   const follow=!fresh.test(q)&&previous&&/^(?:補充|那|更正|對方|他|她)/.test(t)&&/工會.{0,10}(?:加保|投保|勞保)|(?:受[僱雇]|員工|兼職|工讀).{0,8}(?:加保|職災|就保)/.test(t);
   if(!own&&!follow)return null;
   const union=/工會.{0,10}(?:加保|投保|勞保)|(?:加保|投保).{0,6}工會/.test(t);
   const steps=[
     ['勞保：按投保單位類別及僱用人數確認','勞工保險條例第6條列有強制投保類別，例如屬公益事業且僱用勞工滿5人，符合條件者應由雇主投保。未滿5人不代表所有保險都免辦；一般未達強制勞保門檻者，可依第8條自願加勞保。有其他強制投保身分或曾自願加保者，請用協會立案資料與實際人數向勞保局核對。'],
     ['就保：符合資格就由雇主申報','就業保險法第5、6條有受僱人身分、年齡及例外條件。符合資格時，即使只有1位兼職員工，雇主也應於到職日依法申報；同時受僱於多個雇主，就保得依規擇一。'],
     ['災保：符合登記雇主及受僱條件即可適用','依法登記或設有稅籍等符合條件的協會，僱用符合規定的勞工，不論人數及兼職、全職，依法由雇主於到職當日申報職災保險。不要以志工險取代。若已到職但不確定有沒有申報，先查投保紀錄，再向勞保局確認處理方式。']
   ];
   if(union)steps.push(['工會已加保，也要分開核對','工會投保不免除實際雇主依法應辦的申報。先查清楚工會目前保的是什麼、受僱工作是否另有雇主依法申報，不自行假定可用一張投保紀錄取代。']);
   return {direct:true,questionState:{focus:'association-employee-insurance'},insuranceFollow:true,category:'一般協會｜受僱人員投保',title:'協會雇用員工：勞保、就保、災保要分開看',
     summary:'是受僱的員工，就不能只以兼職、工讀或人少當成志工。不論是否必須加勞保，仍要分別確認就保及職災保險；符合規定時，即使只有一人，協會也要依法申報。',
     steps,refs:[
       {title:'勞工保險條例第6、8條：強制及自願投保',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050001'},
       {title:'就業保險法第5、6條：身分及到職申報',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050021'},
       {title:'勞工職業災害保險及保護法第6、12條：受僱勞工及到職申報',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050031'},
       {title:'勞保局：受僱者已有工會保險是否仍須申報',source:'https://www.bli.gov.tw/0017380.html'}
     ]};
 };
 if(typeof module==='object'&&module.exports)module.exports=route;
 else root.verifiedAssociationEmployeeInsurance=route;
})(typeof window==='object'?window:globalThis);
