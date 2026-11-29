(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const docs={
 law:ref('勞動基準法第59條：職業災害雇主補償','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0030001&flno=59'),
 leave:ref('勞工請假規則第6條：公傷病假','https://laws.mol.gov.tw/FLAW/FLAWDOC01.aspx?flno=6&id=FL014935'),
 insured:ref('勞工職業災害保險及保護法第42、88條：傷病給付及請假','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050031'),
 route:ref('勞保局：勞工職業災害保險職業傷病審查準則','https://www.bli.gov.tw/0106616.html'),
 claim:ref('勞保局：未加保或雇主不協助時的申請方式','https://events.bli.gov.tw/Activities/202608_02/'),
 notice:ref('職業安全衛生法第37條：事故調查與通報','https://laws.mol.gov.tw/FLAW/FLAWDOC01.aspx?flno=37&id=FL015013'),
 volunteer:ref('志願服務法第16條：志工意外事故保險','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050131&flno=16'),
 labor:ref('勞動部：勞動契約的實質從屬性','https://www.mol.gov.tw/1607/28162/28296/28340/28342/28344/'),
 payroll:ref('勞動基準法第22、23、30條：工資及出勤紀錄','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0030001'),
 canceled:ref('民法第487條：雇主拒絕接受約定勞務時的報酬','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=487')
};
const titles={employee:'員工工作受傷：先留下紀錄，再分職災、請假和保險',volunteer:'志工服務中受傷：先找運用單位確認事故和意外保險',coop:'合作社受傷：分清實際工作身分，再核對通勤與保障',index:'活動或通勤受傷：先確認事發時的身分'};
const labels={employee:'協會或其他單位的受僱人員',volunteer:'志願服務隊的志工',coop:'合作社社員或另受僱的職員'};
const evidence=['先留能說明事故與工作的資料','留事故時間、地點、工作內容、出勤或報到、指派紀錄、可作證者、就醫證明和費用單據。通勤事故另留路線、工作起訖與必要的事故證明。請單位留下事故紀錄；不要把診斷、證號或其他人名單貼在小屏或公開群組。'];
const employee=['雇主補償、勞保局給付和活動保險分開','兼職在受指派布置或工作時受傷，先按職災程序查明。符合職災時，雇主依《勞動基準法》第59條負擔法定補償；醫療中不能工作時原領工資數額之補償，與勞保局依法核算的職災給付不同。公共意外責任或活動保險不能取代；有同一事故可否抵充，不能不分款項直接扣。雇主不協助，可以帶診斷、出勤、領薪或事故等證明，敘明雇主不協助的原因，向勞保局自行送件請其審查；符合強制納保也不因雇主漏保就失去申請資格。雇主補償爭議也可洽實際工作地勞工主管機關。'];
const leave=['先請普通傷病假，不等於放棄職災權益','尚未認定職災，勞工可先請普通傷病假；假期屆滿申請留職停薪，依法辦理。確認屬職災後，治療、休養期間改以公傷病假處理，保留原請假和更正紀錄。勞保局傷病給付另核不能工作、未取得原有薪資等條件。'];
const volunteer=['先找服務計畫的志願服務運用單位','屬志願服務法適用的志工，由運用單位辦理意外事故保險。聯絡運用單位或帶隊窗口，請它登記事故並核對保單、承保期間、服務任務、理賠申報期限和單據，再依實際保單聯繫承保機構。當時確實受僱就不能只以「志工」稱呼排除職災；志工保障也不等同雇主的工資補償。'];
const coop=['社員和受僱職員，按這次實際工作分開','先查是共同承攬分配出工收入，還是受雇主指揮、排班、領報酬的工作；社員身分或給付名稱都不能單獨決定。另有受僱的職員，就其工作關係及投保資料判斷。帶契約、實際排班、報酬和指揮紀錄向勞工主管機關、勞保局確認，不把社員一律當員工或一律排除。'];
const commute=['上下班途中要核對實際路線及時間','對符合適用規定的被保險人，核對是否在適當時間由日常居住處所往返勞動場所的應經途中，並有無排除情形。留出勤時間、路線與中斷事由。通勤事故給付不等同於每一次都要按工作場所重大職災做八小時通報。'];
const notify=['誰通報，先分對象和事故程度','先讓雇主或運用單位知道並留紀錄。工作場所事故依職安法由雇主採取必要措施、調查並紀錄；勞動場所的死亡、三人以上受災、至少一人需住院或公告指定情況，雇主依法八小時內通報勞動檢查機構。不是所有門診擦傷都套八小時；志工案件也先走各自運用單位和適用保單程序。'];
function answer(q,prev){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>850||/^(?:換個問題|換一題|換題|新題|另問)/.test(t))return null;
 if(/叫不醒|沒呼吸|沒有呼吸|失去意識|正在流血|大量出血|呼吸困難|卡在車內|CPR|現在.{0,9}(?:動不了|站不起來|不能動|剛摔)/i.test(t))return null;
 const noVolunteer=/(?:不是|並非|不屬於|並不是)(?:受傷的|原本的|真正的|無給的|一般|單純|名稱上的){0,3}(?:志工|志願服務人員|志願服務者|志願服務隊員)/.test(t);
 const correction=/^(?:更正|修正|其實|補充|剛才|剛剛|他不是|不是|如果不是|確認一下|確認|這次|後來)/.test(t);
 const roleWords=t.replace(/(?:不是|並非|不屬於|也非|未受)(?:一位|一名|有薪的){0,2}(?:員工|受[僱雇](?:者|人員)?|工讀生|兼職(?:人員|員工)?|有薪(?:員工|助教|人員))/g,'');
 const paidEvidence=/(?:是|改成|其實|有|原為)(?:一名|一位|名|本來就|領時薪的|領薪的|有排班的|(?:協會|團體|該單位|本會|廠商|主辦方)的?){0,3}(?:員工|受[僱雇](?:者|人員)?|工讀生|兼職(?:人員|員工)?|有薪(?:員工|助教|人員))/.test(roleWords)||(/時薪|日薪|按小時領薪/.test(roleWords)&&/排班|派班|打卡|聽.{0,9}指揮|出勤|受指派/.test(roleWords));
 const wageMix=/時薪|減薪|薪水|工資|出勤|停班|取消|補助沒|補助也沒/.test(t);
 const injuryCarry=(prev==='volunteer'||prev==='index'||prev==='employee')&&correction&&noVolunteer&&paidEvidence&&!/合作社|社員/.test(t);
 if(injuryCarry&&wageMix&&!/(?:先別|先不)談(?:原本的)?薪資/.test(t)){
  return {direct:true,category:'實際聘用｜薪資與事故保障',title:'不是志工：薪資、出勤和受傷保障分開處理',summary:'先按實際工作關係認定，不能只因是短期助教或補助沒有撥就當成志工。已工作的工資不能因此被減掉，也不能刪掉真實出勤。',steps:[
   ['看實際誰指揮、排班、付薪，不只看職稱','保存原排班、工作指令、報到／工作時間及時薪約定，查清雇主是協會、承辦廠商或其他單位。領時薪及受排班控制是判斷受僱的重要線索，仍以實際整體關係認定。'],
   ['已工作和取消而未做的班分開','已給付的勞務依約與勞基法給付工資、保留出勤及工資明細；單位不能把沒收到補助當減薪或抹掉實際出勤的理由。取消前尚未工作時段另看既定班表、是否已到班或準備提供勞務、取消原因與契約，不先承諾一律有薪或無薪。若雇主沒有法定理由、也沒與勞工合意就叫人停掉約定班，因而構成拒絕受領勞務，民法第487條規定勞工仍可請求報酬。可帶紀錄向工作地的勞工主管機關確認。'],
   ['若承上是執行工作時受傷，另外核對職災','查受指派工作、事故紀錄、就醫和投保資料，找實際雇主及勞保局確認是否適用職災保險和補償。不能用志工意外保險取代，也不以補助是否撥款決定員工保障；不要將保單或診斷等私資料貼到群組。']
  ],refs:[docs.labor,docs.payroll,docs.canceled,docs.law,docs.insured],workInjuryContext:'employee',questionState:{focus:'cross-work-injury'}};
 }
 const pick=t.match(/;櫃檯工作傷害確認:(employee|volunteer|coop)$/)?.[1];
 const role=/員工|受[僱雇]|兼職|打工|工讀|志工|志願服務|社員|職員|雇主|勞工/.test(t);
 const incident=/職災(?!保險|保費)|公傷病假|職業災害(?!保險|保費)|摔傷|扭傷|骨折|受傷|工作.{0,6}出事|通勤事故/.test(t);
 const scope=/協會|社團|社區|團體|合作社|志願服務|雇主|運用單位|活動|職災|公傷病假|下班|上班/.test(t);
 const admin=/看醫生|就醫|出院|證明|單據|紀錄|報案|通報|保單|保險|請假|給付|薪|工資|補償|理賠|核對|勞保局|怎麼辦|怎樣處理/.test(t);
 const following=injuryCarry||!!prev&&/^(?:更正|補充|那|不是|如果|其實)/.test(t)&&/事故|前面|當天|這次|這筆|受傷|工傷|病假|醫療|診斷|理賠|不協助/.test(t);
 const isIndex=/不確定|不知道|分不清/.test(t)&&/先選|選項|哪一種/.test(t)&&/受僱|社員|志工/.test(t)&&(/社員|受僱/.test(t)&&/志工|社員/.test(t));
 if(!pick&&!(isIndex&&(prev||incident||/工傷/.test(t))||(role||injuryCarry)&&(incident||following&&admin)&&(scope||following)&&admin))return null;
 if(!pick&&/預計|未來|還沒發生|只是想投保|保費可以核銷/.test(t)&&!/已.{0,5}(?:受傷|就醫)|事故後|出院/.test(t))return null;
 const volunteerOnly=!noVolunteer&&/(?:志願服務|志工|服務隊)/.test(t)&&(!/員工|受[僱雇]|工讀/.test(t)||/不是.{0,10}(?:員工|受[僱雇]|工讀)|沒有僱傭/.test(t));
 const coopOnly=/合作社|社員|出工酬勞/.test(t);
 if(!pick&&noVolunteer&&!paidEvidence&&!coopOnly&&!isIndex)return null;
 const k=pick||(isIndex?'index':coopOnly?'coop':injuryCarry?'employee':volunteerOnly?'volunteer':/員工|受[僱雇]|兼職|打工|工讀|雇主|勞工/.test(t)?'employee':following?prev:role?'employee':null);
 if(!k||!titles[k])return null;
 const commutes=/通勤|下班|上班途中|路線|返家|回家路上/.test(t);
 const step=k==='index'?[evidence]:k==='employee'?[evidence,employee,leave,...(commutes?[commute]:[]),notify]:k==='volunteer'?[evidence,volunteer]:[evidence,coop,commute,employee,leave,notify];
 const refs=k==='index'?[docs.law,docs.volunteer,docs.labor]:k==='volunteer'?[docs.volunteer,docs.labor]:[docs.law,docs.leave,docs.insured,...(commutes||k==='coop'?[docs.route]:[]),docs.notice,docs.claim,...(k==='coop'?[docs.labor]:[])];
 const summary=k==='index'?'先就醫並保留事故資料；受僱工作、志工服務和合作社出工的確認程序不同。':k==='employee'?'先請雇主記錄事故。兼職執行受指派的工作時受傷，可以循職災程序，不會因有活動保險或先請普通傷病假就排除。':k==='volunteer'?'執行服務受傷，先找運用單位留事故紀錄、核保單和申請期限；真正志工不是以員工身分直接申請職災補償。':'先確認受傷的是受僱職員，或只是依社員身分出工。上下班遇事故，時間、路線、投保及實際工作關係會影響保障。';
 return {direct:true,category:'活動或工作受傷｜保險、請假與後續',title:titles[k],summary,steps:step,refs,workInjuryContext:k,questionState:{focus:'cross-work-injury'},...(k==='index'?{choiceHeading:'這次受傷時是哪一種身分？',choices:Object.entries(labels).map(([id,label])=>({label,question:raw+'；櫃檯工作傷害確認:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=answer;else root.verifiedAssociationWorkInjury=answer;
})(typeof window==='object'?window:globalThis);
