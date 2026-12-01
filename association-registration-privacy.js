(function(root){
'use strict';
const stat=(n,p='I0050021',name='個人資料保護法')=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const health=/過敏|病史|病歷|用藥|就醫證明|健康檢查|醫療紀錄|健康(?:狀況|資料|欄)/;
function route(question,prior){
 const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:換個問題|換一題|另問|新題|換題)[,。;:!?]?/.test(raw);
 const t=raw.replace(/^(?:換個問題|換一題|另問|新題|換題)[,。;:!?]?/,'');
 if(!t||t.length>450||/呼吸困難|喉嚨腫|急救|休克|昏倒|過敏發作|吃了.{0,8}(?:不舒服|喘)/.test(t))return null;
 if(/醫院|診所|學校|政府機關|財團法人|工會|工業公會|商業公會|合作社|信用合作社/.test(t))return null;
 const form=/報名|參加者|參加人|參與者|學員|活動表單|活動名單/.test(t);
 const org=/協會|社會團體|社團法人|總幹事/.test(t);
 const events=/活動|課程|工作坊|講座|營隊/.test(t);
 const follow=!reset&&!!prior?.eventRegistrationHealth&&/^(?:那|如果|所以|補充|更正|不傳|只|已經|改成|我們想)/.test(t)&&
  /過敏|名單|姓名|名字|電話|群組|廠商|商家|下屆|明年|刪除|公開|備份|留存|交接|保留|提供給/.test(t)&&
  !/薪資|員工|戶籍|社員|投票|股金|理監事名冊|出席簿/.test(t);
 const request=/交接|交給|貼|傳|公開|轉給|提供|分享|留|刪|保存|交付|廠商|商家|群組|商業聯絡|個資|用途|給誰/.test(t);
 if(!follow&&!(form&&(org||events)&&health.test(t)&&request))return null;
 const shared=/(?:已經|剛剛|不小心|已把|有人).{0,16}(?:貼|上傳|外流|轉傳|發布|分享|看過|散出)/.test(t)&&!/(?:還沒|尚未|未曾|沒有).{0,6}(?:貼|上傳|轉傳|公開)/.test(t);
 const broker=/廠商|商家|協辦|外包|外部|合作單位/.test(t);
 const later=/明年|下屆|下次|隔年|之後還想|保存|保留|留存|刪除|留多久/.test(t);
 const recipientKnown=/廠商|商家|群組|新任|接任|明年|下屆|協辦|承接|交接/.test(t);
 const generic=!recipientKnown&&!follow&&/給誰|怎麼處理|怎麼給|誰能/.test(t);
 const steps=[
   ['活動安全資料不等於公開名單','不要把姓名與過敏欄或可看出誰有過敏的名單貼群組。即使只貼姓名，若名單本身就是依有無過敏篩選，也會讓人知道個人的健康情形。只由確有工作必要且經授權的人，在必要範圍內留存或安全交接。'],
   ['先查誰接收、要做什麼','外部商家若是為了自行聯絡或行銷，不能直接把報名電話或健康資料轉給他；那不是當初的活動安全目的。若是受協會委託、依原內容執行仍然必要的工作，才核對委託範圍、必要欄位、存取限制及其他適用依據；活動結束後不自動延用。'+(broker?'因此在沒有適用依據前，不把整份報名表交給協辦廠商。':'')],
   ['不是每個過敏欄都屬法定病歷，但仍需保護','自行填寫的過敏欄，不能只憑名稱就當成醫師診療或法定健康檢查資料。若實際附有病歷、醫療或健康檢查資料，須另外符合個資法第6條的例外；原本同意活動使用，不等於同意轉傳。'],
   ['原目的消失或保存期限到了，就處理留存','依個資法第11條，應刪除或停止處理、利用，除非有執行職務或業務所必須、當事人書面同意等適用依據。'+(later?'不因明年可能辦類似活動就留著重用；若依法須保存特定文件，只限必要欄位與有權人員。':'先確認有無必須留存的紀錄，不假設所有報名表都有同一保存天數。')]
 ];
 if(shared)steps.unshift(['已傳出去時先限縮存取','停止繼續轉傳、撤除原公開連結或群組檔案，保留不含原資料的時間、範圍與處理紀錄，請有權人員評估是否需要啟動個資事故程序。不要為了回報再貼出原表。']);
 const group=/群組|貼|公開/.test(t);
 const reception=/交接|新任|接任|承接/.test(t);
 const mode=Number(group)+Number(broker)+Number(reception)+Number(later)===1?
  group?'group':broker?'vendor':reception?'handover':'retain':'all';
 const headlines={all:'活動報名電話與過敏欄不能任意轉傳',group:'不要把活動報名或過敏清單貼到群組',vendor:'活動結束後，不要直接把報名表交給廠商',handover:'新承辦只接收仍有工作需要的報名資料',retain:'原本活動用完，別為下屆方便就留著'};
 const summaries={
  all:'不要把活動報名的電話、姓名與健康資料貼公開或一般群組，也不要在活動後任意轉給商家。新任只接收仍有合法工作需要的資料；不能因為方便就留到下一次活動。',
  group:'不宜貼到群組。只列「有過敏的人」的姓名，也等於透露他們的健康情形，並沒有去識別。',
  vendor:'活動結束後，不要直接把報名電話與過敏欄傳給廠商。若對方是要自行聯絡或行銷，不能把原本的活動安全用途當成轉傳依據。',
  handover:'由團體確認誰受授權、哪些欄位仍有合法的工作需要，再用受控方式點交；接任不等於可以拿走全部報名表。',
  retain:'不能只因下屆可能用到而繼續留存。原目的消失或保存期限屆滿，應依法刪除或停止處理、利用，適用例外須另有依據。'
 };
 return {direct:true,title:shared?'活動報名個資已傳出，先停止繼續分享':headlines[mode],
  category:'協會活動｜報名個資與健康資料',summary:shared?'先撤除不必要的分享並停止再傳，讓團體有權人員查看曾接觸的範圍，不再轉傳原表。':summaries[mode],
  steps,refs:[stat(5),stat(6),stat(11),stat(19),stat(20),stat(4,'I0050022','個人資料保護法施行細則')],
  ...(generic?{choiceHeading:'您想確認哪個情況？',choices:[
    {label:'交給新任承辦',question:'那交接給新任活動承辦呢？'},
    {label:'提供給協辦廠商',question:'那要交給協辦廠商呢？'},
    {label:'下次活動與保存期限',question:'那這能留到下屆活動嗎？'}
  ]}:{}),eventRegistrationPrivacyContext:{eventRegistrationHealth:true},questionState:{focus:'cross-event-registration-privacy',domain:'privacy-incident'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAssociationRegistrationPrivacy=route;
})(typeof window==='object'?window:globalThis);
