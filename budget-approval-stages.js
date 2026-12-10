(function(root){
'use strict';
const l=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>l('人民團體法','D0050091',n), sf=n=>l('社會團體財務處理辦法','D0050097',n), cf=n=>l('工商團體財務處理辦法','D0050106',n);
const meet=l('人民團體會務輔導辦法','D0020094',12), commerce=l('商業團體法','D0050100',37), c=n=>l('合作社法','D0050112',n);
const menu={assoc:'一般協會／社會團體',guild:'商業同業公會／工商團體',coop:'普通合作社'};
function route(q,previous){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>390)return null;
 const selected=raw.match(/^櫃檯確認預算團體:(assoc|guild|coop)$/)?.[1];
 const base=selected?previous?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|沒有|不涉及)(?:一般|普通)?(?:社會團體|協會|工會|公司|商業同業公會|商業公會|合作社)(?=[，。,！？!?、；;:：]|$)/g,'');
 if(/信用合作社|信合社|工會|公會浮濫|里辦|財團法人|公司股東|管委會|撥款核銷|報政府補助|基金會|政黨|董事長|借用場地/.test(t))return null;
 const assoc=/協會|社會團體/.test(t);
 const guild=/商業同業公會|商業公會|工業同業公會|工商團體/.test(t);
 const cooperative=/普通合作社|一般合作社|合作社/.test(t);
 const budget=/預(?:算|決算)|年度計畫|收支預算/.test(t)||!!previous?.q&&/預(?:算|決算)|年度計畫/.test(previous.q)&&/大會|理事會|監事會/.test(t)&&!/換題|另問|新題|補助|契約|改選/.test(t);
 const finance=/決算|年度會計|年度財報/.test(t);
 const procedure=/追認|備查|核備|先.{0,6}(?:報|送|花|支|用|執行)|報(?:預算|縣府|上去)|送件|主管|大會.{0,12}(?:改期|延期|不同意|沒通過|沒開)|沒.{0,5}通過|不(?:同意|敢花)|會議紀錄/.test(t);
 const conflict=/開不成|沒開|還沒開|還(?:未|沒).{0,6}召開|未能.{0,5}(?:開|召開)|開不成|流會|沒過半|沒達半|人數不夠|取消|改期|延[期後]|下月|下個月|月底|先報|追認|不同意|事前沒開|只有.{0,6}監事|沒有會議紀錄|監事.{0,6}(?:未審|沒審)|理事會.{0,8}(?:沒通過|不過半)|已過.{0,8}(?:日期|期限)/.test(t);
 const narrow=!!(previous?.group)&&raw!==previous?.q&&/^(?:那|更正|如果|所以|補充)/.test(t)&&/追認|不同意|過期|備查|期限|先送|沒同意/.test(t)&&!/另外|換一題|新題|房屋|租約|會址|投票|補助核銷/.test(t)&&!assoc&&!guild&&!cooperative;
 const org=selected||(coopTest()? 'coop':guild?'guild':assoc?'assoc':narrow?previous.group:null);
 function coopTest(){return cooperative&&!guild&&!assoc;}
 const state={q:base,group:org};
 const explicitReset=/^(?:換(?:新)?題|換一題|另問|新題)/.test(raw);
 const correction=!!(previous?.group==='guild'&&!explicitReset&&/^(?:更正|補充|其實|不是|剛剛)/.test(raw)&&!assoc&&!guild&&!cooperative);
 // Do not read an interrogative "能不能當沒開" as a fact about an actual meeting.
 const reports=t.split(/[，。；！？?!]/).filter(part=>! /^(?:如果|假如|要是|萬一|是否|是不是|那(?:還)?能|這(?:也)?能)/.test(part));
 const facts=reports.join('，').replace(/(?:不是|並非|不曾|沒有)(?:說|指)?(?:[^，。；]{0,7})?(?:否決|沒通過|未通過|投反對票)(?=[，。；]|$)/g,'');
 const rejected=/(?:拒絕承認|否決|表決[^，。；]{0,5}(?:沒過|未過|未通過|沒通過|不通過)|大會[^，。；]{0,17}(?:決算|報表|去年帳)[^，。；]{0,7}(?:沒過|未過|未通過|沒通過|不通過)|反對票比較多)/.test(facts);
 const held=/(?:大會|會議)[^，。；]{0,17}(?:開成|有開|開完|開了|已召開|如期召開|確實召開|照常開|投票|表決|否決)|(?:已經|確實|實際|當天|如期|照常)(?:有|召)?開(?:了|過|成)?(?:會員)?(?:代表)?大會/.test(facts);
 const delayedFacts=facts.replace(/(?:不是|並非)(?:說|指)?[^，。；]{0,14}(?:沒開|沒召開|開不成|沒開成|未召開)(?=[，。；]|$)/g,'');
 const delayed=/(?:大會|會議)[^，。；]{0,18}(?:開不成|不能在[^，。；]{0,10}開|排不進|未能召開|沒有召開|沒召開|未能(?:如期|及時)?開|來不及開|還開不了|仍開不了|仍開不成|要延到|只能延到)|(?:確因故|因故|不能|來不及|未能)[^，。；]{0,12}(?:開|召開)(?:會員)?(?:代表)?大會|(?:[5五]月)[^，。；]{0,6}排不進(?:會員)?(?:代表)?大會/.test(delayedFacts);
 const onlyAnnual=(finance||/去年(?:的)?帳/.test(t)||correction&&/決算|去年帳/.test(previous.q??''))&&!budget;
 if((guild&&!assoc&&!cooperative||correction)&&onlyAnnual&&(held&&rejected||delayed&&!rejected)){
  const down=held&&rejected;
  const steps=[down?['留下本次否決的事實','應如實留存大會議案與表決紀錄，確認退回原因，補正後依程序送監事審核、再提大會。不要補寫同意或倒填日期。期限已近或已過，向團體原主管機關說明已開會而未通過，確認補正方式。']:['依真正的會議進度先報','向團體原主管機關說明未能及時開會的原因、報表及監事審核進度、預計再召開的時間。之後提會員（代表）大會追認，保留先報收件及實際決議，不可寫成大會已通過。'],
   ['通常流程','年度終了後三個月內由理事會編造，送監事會（或監事）審核並作成意見，再提會員（代表）大會。正常是大會通過後於五月底前報主管機關備查。']];
  if(/補助|核銷/.test(t))steps.push(['補助核銷另外辦','補助依原補助機關、核定文件及其期限辦理。決算先報或已留存大會否決紀錄，都不取代補助核銷。']);
  const commercial=/商業(?:同業)?公會|商業團體/.test(t)||correction&&/商業(?:同業)?公會/.test(previous.q??'');
  if(commercial&&down&&/紀錄|記錄/.test(t))steps.push(['會議紀錄另算','商業同業公會原則上須在該場會議後十五日內分送各會員並報團體主管機關和目的事業主管機關，不因決算沒通過就不作紀錄。']);
  return {...make(down?'大會已否決，不能當作沒開':'確因故未能及時開會，先報再追認',down?'不能。大會已經開會並否決年度決算，不適用「大會因故未能及時召開」的先報後追認例外，也不能送成大會已通過。':'要先報團體原主管機關，再提大會追認。這是確因故未能及時召開大會的情形，不是把決算報成已通過。',steps,[cf(12),...(commercial&&down&&/紀錄|記錄/.test(t)?[l('商業團體法施行細則','D0050101',25)]:[])],{q:correction?previous.q:base,group:'guild'}),explicitGuildClosingDecision:true};
 }
 // A question about the delayed-meeting exception does not negate a recorded vote.
 const voteNotPassed=rejected||/預算(?:案|表)?(?:經表決)?(?:當場)?(?:未通過|沒通過|沒有通過|沒過|未過)|(?:會員|大會)[^，。；]{0,10}(?:沒讓|沒給)[^，。；]{0,8}預算[^，。；]{0,3}過/.test(facts);
 const affirmativeHeld=/(?:會員(?:代表)?)?大會(?:(?:確實已|確實|真的|已經|已|如期|依法|合法|當天)(?:有開|開成|開過|開完|開了|開會|召開|有召開)(?!前)|(?:有開|開成|開過|開完|開了)(?!前))|(?:確實|已經|依法)(?:開了|開過|開成|召開)(?:的)?(?:會員(?:代表)?)?大會/.test(facts);
 const settledApproval=/(?:會員(?:代表)?)?大會(?:確實|明確)?(?:已(?:依法|合法)?(?:開成|開會|召開|開)並)?(?:已經|已)(?:依法|合法)?(?:表決)?通過[^,，。；;]{0,18}(?:預算|工作計畫|決算)|(?:會員(?:代表)?)?大會[^,，。；;]{0,8}(?:工作計畫|預算|決算)[^,，。；;]{0,5}(?:已經|已)(?:依法|合法)?(?:表決)?通過/.test(facts);
 if(assoc&&!guild&&!cooperative&&(budget||finance)&&/會員(?:代表)?大會|大會/.test(t)&&!/補助核銷|契約效力|換屆|罷免|除名|任期|財產(?:購置|出售|處分)|代理投票|委託出席/.test(t)){
  if(affirmativeHeld&&voteNotPassed){
   return make('已開會表決未過，不適用沒開大會的例外','不能。大會已經開成並表決未通過，不適用未能如期召開的例外，不能用理事會、監事會或聯席會的同意取代。',[
    ['照實記錄，不能改填通過','把實際出席、表決與未通過的結果載明；會員（代表）大會紀錄按閉會後30日內報主管機關備查。這不是預算已通過或已正式備查。'],
    ['修正後再提大會','由理事會依反對意見修正預算或工作計畫，依法提下次會員（代表）大會審議，通過後再按程序報主管機關。個別已生效契約或有期限的補助另向承辦核對。']
   ],[p(27),sf(11),meet],state);
  }
  if(settledApproval&&!voteNotPassed){
   return make('已由大會依法通過，依實際決議報備','若會員（代表）大會已依法通過所問的預算或決算，按實際通過的文件報主管機關備查，不重走未開大會的暫行或追認程序。',[
    ['按實際決議及文件辦理','保留實際通過的工作計畫、預算或決算及會議紀錄；已表決與尚未通過的項目分開。大會紀錄自實際閉會後30日內辦理備查。']
   ],[p(34),sf(11),meet],state);
  }
 }
 if(!narrow&&(!procedure||!conflict||(!budget&&!(guild&&finance))||!org&&!/理事會|監事會|會員大會/.test(t)))return null;
 if((assoc&&guild)||(assoc&&cooperative)||(guild&&cooperative))return null;
 const boardFailed=!/有理事會決議|理事會(?:已經|已|有|和監事會).{0,4}(?:有效|合法)?通過/.test(t)&&/理事會[^,，、。;；]{0,11}(?:開不成|沒開|沒過半|流會|還沒開|不足|人數不夠|沒通過)|(?:人數不夠|沒達半).{0,10}理事會/.test(t);
 const ratifiedBefore=/大會.{0,6}(?:都|已經|已)?合法通過|大會已追認/.test(t)&&!/還沒追認|沒有追認|大會.{0,4}(?:尚未|未|沒|尚沒)通過/.test(t);
 const hasBoth=/理事會.{0,4}(?:和|跟|及|以及)監事會.{0,8}(?:都|已|合法|有效)?通過|理監事聯席.{0,10}(?:已|合法|有效)?通過/.test(t);
 const afterNo=/(?:後來|之後|最後).{0,7}(?:沒通過|不同意|不通過|否決|不追認)/.test(t);
 if(!org)return make('先分團體，再判斷何時能報預算',(boardFailed?'理事會沒開成，不能把未通過的文件當作已通過送件。':'如果大會還沒通過，就不能把預算或決算說成已通過。')+'能不能先向機關說明、事後再追認，要看團體適用的規則。',[
 ['一般協會與工商團體程序不同','先保留流會或審議未完成的紀錄，不自行補寫或回溯決議。告訴我要問的團體種類，我再說明選出的程序。']
 ],[p(29),p(34),sf(11),cf(11)],state,'您的團體屬於哪一類？');
 if(org==='coop')return make('普通合作社須看合作社的會議與年度書類','普通合作社不適用一般協會的預算補追認規則。理事會沒過半不能寫成已決議，社員大會也要依自己的召集和議決程序辦。',[
 ['先查章程與理事會權限','依合作社法第46、53條及章程先處理合法召集與提案。理事會應有理事過半數出席，不能以自行簽名代替；不要假設社員大會一定能跳過理事會的法定工作。'],
 ['年度財務書類另外報送','第36條的年度工作與財務書類經監事會審核後提社員大會，承認後一個月內書面報備。這個一個月是該條年度書類，不一定是個別預算的期限；按本社業別和章程核對。']
 ],[c(36),c(46),c(48),c(53)],state);
 if(org==='guild')return make('工商團體可先如實報明延後，再提大會追認','若代表大會因故未能及時召開，工商團體應先報主管機關，事後提大會追認。可以先報明進度，不可送成「大會已通過」。',[
 ['預算與決算是兩份報告','第11條：年度開始前2個月由理事會編年度工作計畫及收支預算，送監事會審核、提大會通過，原則於年度開始前備查。第12條：年度終了後3個月內編工作及決算等報告，送監事審核、提大會通過，原則於5月底前備查。'],
 ['不能如期開會或原期限已過','按第11、12條先向原主管機關如實說明哪一場還沒開、哪些程序已完成、什麼時候補開；大會追認後補送真正通過的文件。不是把預算或決算的期限都起算於改期後那一天，也不要預填不存在的會議紀錄。']
 ],[commerce,cf(11),cf(12)],state);
 const summary=afterNo?'如果大會最後沒有追認，就不能當作已通過的預算報備查。請保存紀錄並依實際決議處理。':boardFailed?'理事會沒開成，不能把預算當已通過送縣府；監事看過或理事長簽名也不能補掉理事會沒作決議。':ratifiedBefore?'大會已合法通過或追認，才按實際會議紀錄備查；不要用不同版本取代決議。':hasBoth&&(delayed||/(?:會員(?:代表)?)?大會(?:當天|臨時)?(?:已)?取消/.test(facts))?'大會未如期開，可以先走暫行程序；待大會追認後才報備查，不能先當已通過送。':'一般協會的大會還沒通過預算，不能把兩份文件先報成已通過。先完成該有的審議。';
 const steps=[
 ['先釐清哪一關沒有完成','理事會編擬預算及年度工作計畫；理事會如人數不足，依人民團體法第29條、核備章程證明出席資格和合法重召，不靠監事意見、簽到或個人蓋章代替。年度決算另須先送監事會審核，並將審核結果一併提交大會。'],
 ['只有符合條件，才走大會延期的暫行程序','依社會團體財務處理辦法第11條，會員（代表）大會因故未能如期召開時，得先由理事會及監事會各自合法通過，或由理監事聯席會議合法通過；事後提大會追認，再報主管機關備查。不能憑理事會單獨通過、監事看過或尚未開會代替，也不要視為所有新支出的事前概括許可。'],
 ['先報客觀情形與正式備查不是一回事','若原定期限將到，可如實詢問主管機關如何處理；不得寫已通過或倒填紀錄。若大會不追認，保留原案、異議和審議紀錄，依決議重新提案或補正。已支出的款項要依實際核決、用途、章程或補助條件另查，不能一概說有效或無效。'],
 ['大會紀錄有自己的期限','若大會已召開，大會紀錄原則應於閉會後30日內報主管機關備查，即使有未通過的議案也要照實記錄；不能把這個30日起算套給尚未通過的預算。']
 ];
 return make('理事會或大會沒開成，不當成預算已通過',summary,steps,[p(29),p(34),sf(11),meet],state);
}
function make(title,summary,steps,refs,context,ask){
 return {direct:true,category:'會務｜預算、決算與大會追認',title,summary,steps,refs,budgetApprovalContext:context,questionState:{focus:'cross-budget-approval'},...(ask?{choiceHeading:ask,choices:Object.entries(menu).map(([k,label])=>({label,question:'櫃檯確認預算團體:'+k}))}:{})};
}

function financeRatification(q,previous){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const continued=!!previous?.verifiedLateRatification&&/^(?:那|更正|補充|所以|如果|承上)/.test(t)&&!/換題|另外問|新題/.test(t);
 if(!t||t.length>300||/公會|工商團體|商業會|合作社|工會|財團法人|基金會|管委會|改選|罷免|除名|不動產|補助|委託|代理|臨時會/.test(t))return null;
 if(!continued&&!/協會|社會團體/.test(t))return null;
 const formal=/追認|(?:跳過|不用|免去).{0,5}(?:會員(?:代表)?大會|追認)/.test(t);
 const filings=/預算|決算|會計報告|工作報告|今年.{0,8}怎麼花|去年的帳/.test(t);
 const delayed=/沒辦法如期開|未能如期|大會[^，。；]{0,12}(?:改期|延期|開不成|趕不上|沒開|不能如期)|大會[^，。；]{0,12}開不成/.test(t);
 const canMeet=/大會(?:這次|本次|這回)?(?:能|可|可以)(?:按時|如期|照常)(?:開|召開)/.test(t);
 const dual=/理監事(?:聯席|各自)|理事會和監事會|理事會及監事會|理事會過.{0,8}監事會|理事會和監事會都過了/.test(t);
 if(!formal||!(filings||dual||continued)||!(delayed||canMeet||continued))return null;
 const onTime=canMeet||continued&&previous.canMeet&&!delayed;
 const steps=[
 ['編報時間不能混在一起','理事會在會計年度開始前編當年度工作計畫與收支預算表，並於會計年度終了後三個月內編上年度工作報告及會計報告。三個月是理事會編造期限，不是從大會延期或理監事會通過重新起算的備查期限。'],
 ['正式備查和說明現況不同','需要先向主管機關說明延期，可據實說明；不能把尚未經會員大會審議的文件報成已通過。另有大會紀錄報備期限，不取代財務資料的程序。']
 ];
 const summary=onTime?'不能跳過。大會能如期召開，就走正常程序：年度資料由會員（代表）大會通過後，再報主管機關備查；理事會及監事會通過不能代替。':'大會確實無法如期召開，可先由理事會及監事會合法通過，或由理監事聯席會議合法通過；事後仍要由會員（代表）大會追認，再報主管機關備查。理監事個別點頭不是正式決議。';
 return make(onTime?'大會能照開，不適用延期追認':'大會延期：先審議，會員追認後才備查',summary,steps,[sf(11),p(34)],{verifiedLateRatification:true,canMeet:onTime});
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,financeRatification};return;}
root.verifiedBudgetApproval=route;
root.verifiedLateFinanceRatification=financeRatification;
})(typeof window!=='undefined'?window:globalThis);
