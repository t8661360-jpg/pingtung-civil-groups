(function(root){
'use strict';
const county={title:'屏東縣政府對民間團體補助經費作業要點第8、10、11點',source:'https://portal.ptc.edu.tw/bulletin/attachment.php?a_sn=33872&b_sn=B114003910'};
const national={title:'行政院主計總處：中央補（捐）助預算執行應注意事項第4點',source:'https://law.dgbas.gov.tw/LawContent.aspx?id=FL033828&media=print'};
const publicFund={title:'公益勸募條例第13、18、19、20條：專戶、用途、餘款及徵信',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'};
const publicLedger={title:'公益勸募條例施行細則第8、14條：專簿與徵信資料',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050146'};
const countyDual={title:'屏東縣政府對民間團體補助經費作業要點第3、8、8之一、11點',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'};
function mixedAid(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const isNew=/^(?:再)?(?:換個(?:新)?問題|換新問題|換一題|換題|新問題|新題|另問)/.test(raw);
 const t=raw.replace(/^(?:再)?(?:換個(?:新)?問題|換新問題|換一題|換題|新問題|新題|另問)[,:。;!?]*/,'');
 if(!t||t.length>500||/合作社|信合社|商業同業公會|工業同業公會|工會|個人募款|個人自己募|清算|解散|公職選舉/.test(t))return null;
 const knownGrant=/縣府補助|縣政府補助|政府補助|縣府給|公所補助|公部門補助|縣府.{0,8}核定/.test(t);
 const collect=/公益勸募許可|公益勸募(?:的)?(?:款|經費|所得)|(?:勸募|募款)專戶|核准.{0,7}(?:勸募|募款)|勸募.{0,5}(?:許可|核准)/.test(t)&&!/(?:還沒|尚未|沒有|並無).{0,5}(?:許可|核准)|不是(公益)?勸募/.test(t);
 const anchor=/同一|同一張|兩邊|兩頭|分攤|核銷|實報|先墊|墊款|補回|專戶|分開記|帳能|帳可以|各列/.test(t);
 const follow=!isNew&&!!prior&&/^(?:那|我不是|更正|補充|如果|所以|只想|已經|還沒|還不確定|還未)/.test(t)&&
   /單據|發票|收據|核銷|雙報|重複報|專戶|分攤|兩邊|徵信|名單|動支|墊款/.test(t)&&!/不是(?:縣府|政府)補助|沒有(?:縣府|政府)補助|不是公益勸募|這次是另一案/.test(t);
 if(!(knownGrant&&collect&&anchor||follow))return null;
 const local=(/屏東|屏縣/.test(t)||!!(follow&&prior.local))&&!/不是屏東|外縣市|新北|台北|臺北|高雄/.test(t);
 const sent=/兩邊.{0,5}已(?:各|經)?(?:報|請|核銷)|已(?:經)?向兩邊|已雙報|已(?:經)?(?:各報|重複報|報給兩邊)|各(?:已)?報了|各用全部.{0,4}核銷/.test(t)&&!/(?:還沒|還未|尚未).{0,5}(?:送|報|核銷)/.test(t);
 const pending=/還沒(?:送|報|核銷)|尚未(?:送|報|核銷)|還未(?:送|報|核銷)/.test(t);
 const clarify=!sent&&!pending&&!follow&&/還不確定|不曉得|不清楚/.test(t)&&/有沒有報|是否已核銷|是不是已送件/.test(t);
 const summary=sent?'同一筆已向兩邊報了，就先停止重送或再領款。保留原始單據和兩邊的明細，逐筆對照，向原補助、勸募主管機關確認更正。':'同一筆支出不能兩邊各報全額，也不要把募款專戶當補助的臨時周轉金。如果兩邊的核定都允許分攤，只按每個來源實際負擔的金額列帳。';
 const steps=[
 ['先核對兩份核定，再安排付款','同場活動不等於兩份錢都能付每個項目。把原補助核定函、預算表及勸募使用計畫放一起，核對用途、期間、各項上限和付款方式。有疑義先向各原核定或許可機關確認。不能為了等補助而把勸募款暫借到別的用途。依施行細則第8條，勸募款要專戶、專簿，不能和補助混用。'],
 ['同一張單據，留原件和分攤明細','只有兩邊的規定都允許，才把同張原始單據的實支分列：例如1萬元合規支出，確由補助負擔6千元、勸募負擔4千元，各自只列各負擔的金額，合計不超過實支。保留單據號碼、實際付款證明及分攤表；原件由誰留、附影本要如何註記，以兩邊書面規定為準，不自行複製成兩份原件。'+(local?'若案適用屏東縣通案要點，第8點按核定函報實支明細；有兩個以上補助機關時列各機關項目及金額。第11點禁止同年度同案分向縣府不同單位重複申請；公益勸募不是另一個補助機關。':'')],
 ['兩種剩款分開結案','補助餘款按核定函與原單位處理，不能和勸募結餘沖抵。'+(local?'若適用屏東縣通案要點，計畫完竣後20日內辦核銷，補助剩餘應繳回；有方案特別規定另看。':'')+'勸募款先按許可計畫使用；完竣後有剩餘，依第19條於三個月內就原同類目的提出計畫，經同意才動支，再執行不超過三年。不要自行轉成協會的一般收入。'],
 ['勸募徵信不等於公開整張名冊','勸募期滿翌日起30日內公告、公開徵信並報備；使用計畫執行完竣另依第20條辦成果及報備。公開用法律及主管機關要求的必要欄，不順手附電話、住址或完整內部名冊；捐款人要求不具名時，查原許可機關的公開格式，原始帳證仍照實留存。']
 ];
 if(sent)steps.unshift(['已報過先比對，不修改原單據','列出各來源已報與實際負擔、原補助與勸募案號、原單據與付款紀錄，向各原窗口查更正、撤回或應繳回數字。不要另造單據、刪改原件，或直接自行將兩筆互相沖銷。']);
 return {direct:true,category:'團體財務｜補助與勸募分開核銷',title:sent?'同一筆已雙報：停止重送、逐筆更正':'補助與勸募各自列帳，不把同一筆報兩次',summary,steps,refs:[...(local?[countyDual]:[]),publicFund,publicLedger],dualAidContext:{local},questionState:{focus:'cross-grant-and-licensed-fundraising',domain:'grant-multiple-sources'},
  ...(clarify?{choiceHeading:'這筆單據送出了嗎？',choices:[{label:'兩邊都還沒核銷',question:'那還沒送這張單據，兩邊都未核銷。'},{label:'同一筆已向兩邊報',question:'那同一筆已經向兩邊核銷。'}]}:{})};
}
function oralDuplicate(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>430||!/協會|社會團體/.test(t)||/合作社|工會|解散|清算|公益勸募|捐款|私人贊助|停辦|取消活動|分屬不同活動/.test(t))return null;
 const sponsors=/兩(?:個|家)(?:機關|單位)|兩機關|甲(?:機關)?.{0,30}乙(?:機關)?|向甲機關.{0,32}(?:向|給)乙機關/.test(t);
 const same=/同一(?:張|筆)(?:費用|支出|場租|收據|發票|憑證)|(?:場租|場地費|費用).{0,12}只有一張(?:收據|發票)|(?:某|這)張(?:場租)?(?:收據|發票)/.test(t);
 const reimburse=/各(?:請|報|核).{0,5}(?:全額|一次)|全額(?:請報|核銷|報帳|請款)|(?:再向|再給).{0,10}(?:全額|整筆)|乙(?:想|要|擬)(?:再)?核/.test(t);
 if(!sponsors||!same||!reimburse||/(?:不是|並非|沒有要)(?:想|要)?(?:兩邊|各|都).{0,5}報全額/.test(t))return null;
 // Keep the earlier, stricter local rule when the two applicants' offices are explicitly inside the same county government.
 if(/屏東縣府|屏東縣政府|屏縣/.test(t)&&/(?:社會[處局].{0,28}教育[處局]|教育[處局].{0,28}社會[處局]|縣府.{0,8}兩(?:個|處|局)|兩(?:個|處|局).{0,10}縣府|兩個都是屏東縣府單位)/.test(t))return null;
 const pair=t.match(/(?:某|這|同一)張(?:場租)?(?:收據|發票)(?:為|共|金額)?([1-9][0-9,]{0,10})(?:元)?[，,、;；]甲(?:機關)?已核銷([1-9][0-9,]{0,10})(?:元)?[，,、;；]乙(?:機關)?(?:想|擬|要)(?:再)?核/);
 const cash=n=>Number(n.replace(/,/g,''));
 const cap=pair&&cash(pair[1])>=cash(pair[2])?cash(pair[1])-cash(pair[2]):null;
 const local=/屏東縣府|屏東縣政府|屏東縣補助/.test(t);
 return {direct:true,guarded:true,category:'補助｜同一支出避免重複核銷',
  title:'同一筆費用不能向兩個機關各請一次全額',
  summary:'不能。即使兩機關都核定同一活動，也不能把同一筆實際支出分別全額請領。'+(cap===null?'':'依題述金額，這張單據扣除甲已核銷的款項後，還有 '+cap.toLocaleString('en-US')+' 元的實支差額；不是乙已核准或一定可報這個金額。'),
  steps:[['如要分攤，先核對兩份核定','兩案都須允許同一計畫及分攤，才按實際金額分列，不得超過實支或各案核定上限；按各機關要求保留原憑證、註記及分攤表。列出全部實支、各機關核定與實收／核銷、自籌各是多少。'],
   ['已重複報或有餘款','保留原單據與兩邊核銷明細，向各原核定機關補正或繳回不應領的款，不自行塗改或沖抵。剩餘補助按原核定函結案；'+(local?'適用屏東縣通案要點第8點之一時，補助餘款要繳回原核定機關。':'若適用屏東縣通案要點，未支用補助須繳回；其他機關依各案規定。')+'不能當作下次活動經費。']],
  refs:[national,countyDual],notes:[],docs:[],laws:[],actions:[{label:'回到常見問題',view:'home',sub:''}]};
}
// One receipt, competing reimbursement: keep the paid amount and leftover award separate.
function sameReceiptOral(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>260||/公益勸募|捐款|合作社|公會|公司|停辦|取消|清算|解散|發票遺失|場地租約|私人贊助|不同活動|不同計畫/.test(t))return null;
 if(!/發票|單據|憑證|收據/.test(t)||(!/補助|縣府|縣政府/.test(t)&&!/(?:兩(?:個)?機關).{0,7}書面(?:核可|核准).{0,18}分攤/.test(t)))return null;
 const sources=/(?:另(?:一|個)?|第二|其他)(?:個)?(?:補助)?機關|另(?:一)?邊|另外一邊|兩(?:個)?機關|兩邊|分攤/.test(t);
 const duplicate=/(?:兩邊|各自).{0,10}(?:全額|整筆|整張)|(?:再報|再領|再請|再核).{0,10}(?:全額|整筆|整張|一次整筆)|(?:已向|已用|已經|已報).{0,13}(?:全額|整筆|整張).{0,13}(?:核銷|報|去另一)|整張錢都核過/.test(t);
 const approved=/(?:兩(?:個)?機關|兩邊).{0,8}(?:書面)?(?:都)?(?:已核准|已核可|核准|核可|同意).{0,13}(?:分攤|分列)|(?:書面核可|書面核准)同一張(?:單據|憑證).{0,12}分攤/.test(t)&&!/並非.{0,10}(?:核准|核可)|不是(?:兩邊|兩機關).{0,7}(?:核准|核可)|尚未|不確定/.test(t);
 if(!sources||(!duplicate&&!approved))return null;
 const corrected=/(?:不是|並非|不再)(?:要|想)?(?:重複|再)?(?:全額|整筆)(?:報|請)?|不是重複全額/.test(t);
 if(duplicate&&approved&&!corrected)return null;
 const sameCounty=/都是(?:屏東)?縣府|縣府(?:的)?兩(?:個|家)?(?:單位|機關|處|局)|(?:社會[處局].{0,20}教育[處局]|教育[處局].{0,20}社會[處局])/.test(t);
 const asksBalance=/有剩|剩下|餘款|賸餘|結餘/.test(t);
 const locality=!/不是屏東|非屏東|外縣市/.test(t)&&/屏東|屏縣/.test(t);
 const a=approved&&!sameCounty?'若兩個機關依各自規定都書面核准分攤，可據實分列各自負擔額，合計不得超過實支或核定上限；不是讓兩邊各報全額。':'不能把同一筆支出向兩邊各報全額。已用這張發票把同一筆實支向一邊全額核銷，不要再送另一邊請領整筆。';
 const steps=[['依核定文件分列並留憑證','分攤必須同時符合兩邊的計畫與書面核定，保留原憑證、付款證明及各自負擔表，依機關要求註記、存放原件或附核准的影本。同年度同一案如屬屏東縣府同體系兩單位，先核對通案第11點，不把分列當成可重複申請。']];
 if(asksBalance)steps.push(['補助餘款不是下一案經費',(locality?'如果這筆適用屏東縣通案要點，第8點之一規定未支用補助餘款應繳回原機關。':'先核對原核定函；若適用屏東縣通案，未支用補助餘款應繳回。')+' 不自行留下、挪到下一場或與另一機關補助互抵。']);
 return {direct:true,guarded:true,category:'補助｜雙報與核准分攤',title:'同一筆費用不能雙報，核准分攤與餘款分開',summary:a,steps,refs:[countyDual,national],questionState:{focus:'grant-same-receipt-oral'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q){
 const oral=oralDuplicate(q);if(oral)return oral;
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>430||/解散|清算|停辦|取消活動|補助.{0,4}(?:撤銷|廢止)|政府採購.{0,4}招標|營業稅怎麼|賣東西|公務員利衝迴避/.test(t))return null;
 const local=/屏東|屏縣/.test(t)&&!/不是屏東|非屏東|不在屏東|不是.{0,4}屏東縣府/.test(t);
 const away=/新北|台北|臺北|桃園|新竹|苗栗|台中|臺中|彰化|南投|雲林|嘉義|台南|臺南|高雄|台東|臺東|花蓮|宜蘭|基隆|澎湖|金門|連江|外縣市/.test(t);
 const gov=/縣府|縣政府|市府|市政府|鄉公所|鎮公所|區公所|中央|縣(?:的)?(?:社會處|教育處)|縣內.{0,8}局處/.test(t);
 const nationalNamed=/中央|部會|內政部|文化部|衛福部|教育部|農業部|體育署|運動部|勞動部|原民會/.test(t)&&!/沒有(?:申請|向)?中央|不是中央|非中央/.test(t);
 const countyPair=local&&!away&&!nationalNamed&&(/社會[處局].{0,28}教育[處局]|教育[處局].{0,28}社會[處局]|兩個都是屏東縣府單位|縣府.{0,8}兩(?:個|處|局)|兩(?:個|處|局).{0,10}縣府|第.?個縣府單位|縣府不同局處/.test(t));
 const inferred=/報|申請|請款|核銷|送件|告訴中央/.test(t)&&/(?:場租|場地|講師|印刷|保險|耗材|費用|單據|收據|發票)/.test(t);
 if(!/補[捐款助]|政府經費/.test(t)&&!(gov&&(inferred||/補(?:場地|場租|保險|印刷|講師)/.test(t))))return null;
 const multi=/兩(?:邊|筆|份|家|個|處|場)|二個以上|另(?:一個|一筆|一邊)|各自|各向|各一筆|多(?:個)?機關|同時|重複|重覆|雙邊|各報/.test(t)||countyPair||(gov&&nationalNamed&&/縣|市|公所/.test(t));
 if(!multi)return null;
 const distinct=/不同(?:活動|企劃|計畫|案|場次)|兩場.{0,5}不同|各辦一場|不是同一(?:場|案|計畫)/.test(t);
 const singleActivity=countyPair&&/同年|同年度/.test(t)&&/都報.{0,4}一場活動|都(?:申請|送).{0,4}一場活動/.test(t);
 const same=(singleActivity||/同一(?:場|案|活動|個案|計[畫劃]|件)|同年度同一|同個活動|同件事|同一計/.test(t))&&!distinct;
 const condition=/重[複覆](?:申請|核銷|請領|請款|報)|同(?:一|張|筆).{0,12}(?:單據|發票|收據|憑證|費用|支出)|兩邊.{0,5}(?:申請|核銷|請款|報)|能.{0,5}都申請|可以.{0,8}申請|要.{0,6}(?:寫|揭露|列)|報帳|補救|更正|分攤|補保險|補印刷|各報/.test(t);
 if(!(same||distinct||condition))return null;
 // Give way to existing guidance when a primarily different fiscal question names two sources in passing.
 if(/抬頭|轉項|挪用|改列|餐費改|改成餐|個人名義/.test(t)&&!same&&!distinct&&!/重[複覆]|兩邊都核銷/.test(t))return null;
 const done=/已(?:經)?(?:都|先|各)?核銷|已(?:經)?向兩邊核銷|都(?:已經?|各|先)?核銷|(?:核銷|結案)(?:完|後)|已(?:經)?請過款|都撥款|各報整筆/.test(t)&&!/尚未核銷|還沒核銷|未核銷|還沒報/.test(t);
 const sent=!done&&/已(?:經)?(?:送|申請|報)|已經兩邊|都送了|都報(?:了)?.{0,4}一場活動|送兩邊|送出(?:後|了)|都(?:先)?送件|先報了|送件之後|已送件/.test(t);
 const marked=/；來源確認：/.test(raw);
 const acrossYears=/不同年|跨年|去年.{0,20}今年|今年.{0,20}去年/.test(t);
 const external=away&&!/其實是屏東|因屏東縣府核定|是屏東縣府核定/.test(t);
 const division=/分攤|(?:只|各|分別)報.{0,9}金額|費用分開|分開.{0,10}(?:申請|補助)|各補不[同一]/.test(t);
 // 第307輪：只問「補助可不可以同時／重複申請好幾個單位」、沒有提到機關、單據、費用或進度時，交給規則層的直接答案（作業要點第11點、第8點）。
 if(!(countyPair||nationalNamed||away||done||sent||division||marked||acrossYears||distinct||/單據|發票|收據|憑證|核銷|請款|報帳|場租|場地|講師|印刷|保險|耗材|金額|費用|已送|送件/.test(t)))return null;
 const scopes=[];
 if(external)scopes.push(['外縣市：不能直接套屏東規定','要看實際撥款機關與該案規定。若是中央機關另有補助，中央的揭露規範仍要核對；不能拿屏東縣要點直接判斷外縣市的申請。']);
 if(countyPair||local&&!external&&!nationalNamed){
  const v=distinct?'你說是不同活動、時間和計畫。只是同一協會在同一年分別辦兩案，不等於第11點說的「同一案件」；仍要核對有沒有把同一計畫拆件，及各計畫的年度上限或其他限制。':(countyPair&&same&&!acrossYears?'兩邊都是屏東縣府的單位，又是同年度同一案，不能兩邊都送。':'如果兩筆都是屏東縣府同年度的同一案，不能兩邊都送。')+' 屏東縣通案要點第11點要求，只向縣府一個機關或單位申請；把場租和講師費分開或用不同發票，不會讓同一案變兩案。';
  scopes.push(['縣府內兩個單位：先分辨是不是同一案',v]);
 }
 if(nationalNamed||!countyPair&&!local&&!external){
  const v=(nationalNamed?'有中央補助時，同一案有兩個以上受理機關，':'如果其中有中央機關的補助，同一案有兩個以上受理機關，')+'依中央注意事項第4點，申請時要揭露全部預算，以及向各機關申請的項目及金額；結報時另列用途、全部實支費用與各機關實際補助金額。明列不等於一定可併補，仍要按各計畫規定和核定函。'+(local&&!external?' 若適用屏東縣通案要點，第8點也要求實際支用明細表列出各機關補助項目與金額。':'');
  scopes.push(['兩個機關之間有中央補助：分項仍要揭露',v]);
 }
 const sameCost='不可以拿同一筆支出向兩邊各請領全額。'+(division||condition?' 若原機關同意同一張憑證分攤，仍須據實列各自負擔金額，合計不能超過實際支出，並依兩個核定機關要求註記及留存。':' 是否能分攤，先查兩個核定案。');
 const fix=done?'已核銷：先停止重送或再領款，留好原憑證、兩份核定函與已核銷明細，作一張逐筆對照表。用原收件窗口向各原核定機關說明，請確認更正書件及實際應繳回金額。不能逕斷兩案都全額退，也不能以改原單據方式補救。':sent?'已送件：把同一案的預算、已申請別處的項目及金額補充給各原受理機關，請確認能否補正、須否撤回其中一案；不要等撥款或改憑證日期。':'如果還沒送件：先列完整預算、各來源和各支出分攤，核對各計畫是否允許，再按正確管道送件。已送或核銷則先找原受理／補助機關補正，不要另送一件當更正。';
 const consequences=(local&&!external?' 如查有未按原用途支用或虛報等，屏東要點第10點規定可按實際情事追繳全部或一部分。':'')+(nationalNamed?' 若查實屬隱匿不實或造假，中央注意事項第4點規定撤銷並收回已撥款；不能僅憑一句「報了兩邊」就判定已構成。':'');
 const choices=!marked&&!countyPair&&!nationalNamed&&!external&&!done&&!distinct&&(local||!gov)?[
  {label:'兩個都是屏東縣府單位',question:raw+'；來源確認：兩個都是屏東縣府單位。'},
  {label:'其中有中央機關補助',question:raw+'；來源確認：其中有中央機關補助。'},
  {label:'同一筆已向兩邊核銷',question:raw+'；來源確認：同一筆已向兩邊核銷。'}
 ]:null;
 let summary=done?'先把兩邊的核銷金額逐筆對齊，找原機關更正；同一筆支出不能重複請領。':external?'不能直接套用屏東的規定。先分開核對地方與中央的計畫。':countyPair&&same&&!acrossYears?'同年度同一案不能向屏東縣府兩個單位重複申請，即使兩邊報的是不同費用。':distinct?'不同活動不因同一協會同一年就算重複申請，仍須核對兩案是否實質分開。':nationalNamed?'即使把不同費用分開，向中央申請時也要據實揭露同案向另一機關申請的金額與項目。':'先分清補助是哪兩個機關，以及是同一案或兩案；同一筆支出不能在兩邊各報全額。';
 return {direct:true,category:'補助｜多機關申請與分開核銷',title:'同一筆支出不能向兩個機關重複請領：先分清是不是同一案、哪些機關補助',summary,steps:[...scopes,['同一張憑證不等於能請領兩次',sameCost],['依目前進度處理',fix+consequences]],refs:[...(local&&!external?[county]:[]),...(nationalNamed||!local&&!external?[national]:[])],questionState:{focus:'compound',domain:'grant-multiple-sources'},...(choices?{choiceHeading:'是哪兩個機關，還是同一筆費用已經核銷？',choices}:{}),...(!external?{actions:[{label:'聯絡承辦',view:'contact',sub:''}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,mixedAid,sameReceiptOral};return;}
root.verifiedGrantMultipleSources=route;root.verifiedGrantSameReceiptOral=sameReceiptOral;
root.verifiedGrantAndLicensedFundraising=mixedAid;
})(typeof window!=='undefined'?window:globalThis);
