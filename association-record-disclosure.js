(function(root){
 "use strict";
 const group=/協會|社會團體|人民團體|社團法人|商業同業公會|工業會/;
 const specialized=/合作社|信合社|農會|漁會|工會|公會|工業會|社區發展協會|管委會|基金會/;
 const deny=/(?:不是|並非|不屬於)(?:一般|普通|商業同業|職業|信用)?(?:合作社|信合社|農會|漁會|工會|商業同業公會|公會|工業會|社區發展協會|管委會|基金會)/g;
 const disclose=/上網|公開|張貼|貼在|貼到|貼出|放網路|全發|整批寄|轉傳|全體傳|全部分享|下載|拍照帶走|發布/;
 const read=/查閱|閱覽|調閱|現場看|本人.{0,6}(?:看|查看)|現場查|想看/;
 const minutes=/會議(?:紀)?錄|會議決議|大會決議|理事會決議|理監事聯席|會議紀錄|原決議|章程/;
 const list=/名冊|簽到簿|簽到表|出席名單|委託書/;
 const data=/個資|電話|住址|地址|姓名|聯絡資料|候選資料|申訴單|投票內容|個別選票|個別.{0,4}選票|醫療證明|病歷|健康檢查|未成年.{0,8}(?:資料|個資)|會費紀錄|帳簿|查帳照片|錄影/;
 const med=/醫療證明|病歷|健康檢查/;
 const sensitive=/未成年|志工.{0,10}(?:個資|資料)|申訴單/;
 const ballot=/投票內容|個別.{0,9}(?:選票|表決|票件)|無記名|選票/;
 const reset=/^(?:新題|新問題|換題|換一題|換個問題|另外一題)/;
 const notPublic=/(?:不是|並非|不會|不打算|不要|不用|不想|不會也不應)(?:要|把|將|去)?(?:放(?:上|到)?網(?:路)?|上網|公開|傳(?:送|出去)?|下載)|只(?:想|是|要).{0,12}(?:現場|查閱|閱覽).{0,14}(?:看|決議|章程|紀錄)/;
 const law=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 function route(question,previous){
   const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
   if(!q||q.length>480||reset.test(q)||/^(?:我要報警|緊急求救)/.test(q))return null;
   const grp=group.test(q);
   const carry=!!previous&&/^(?:更正|補充|不是|如果|那|只|改問理事會)/.test(q)&&((read.test(q)&&minutes.test(q))||(disclose.test(q)&&(list.test(q)||data.test(q))));
   if(!grp&&!carry)return null;
   if(!(disclose.test(q)&&(list.test(q)||data.test(q))||carry&&read.test(q)&&minutes.test(q)))return null;
   const org=grp?!specialized.test(q.replace(deny,'')):previous.ordinary;
   const viewing=read.test(q)&&minutes.test(q)&&notPublic.test(q);
   const refs=[law('個人資料保護法第5條：特定目的及必要範圍','I0050021',5),law('個人資料保護法第20條：非公務機關利用個資','I0050021',20)];
   if(med.test(q))refs.push(law('個人資料保護法第6條：醫療等個資','I0050021',6));
   if(org)refs.push(law('人民團體會務輔導辦法第10條：應出席名冊提供會員閱覽','D0020094',10),law('人民團體會務輔導辦法第12條：會議紀錄留存與會員查閱','D0020094',12));
   const viewingText=org?'一般協會應提供會員（代表）查閱依法留存的會議紀錄，會員可向協會確認所需的章程版本和決議。可安排有權人員在場，分開提供適用的文件；不把無關的個資當成查閱必要項目，也不要用遮蔽不當妨礙法定查閱。':'向該團體受理窗口確認成員身分、文件和依據。先核對本團體適用的專法及章程，不能直接套用一般協會規定；如只需要決議或章程，先分開保留，不出示無關資料。';
   const steps=[
     ['先分公開與限定查閱',viewingText],
     ['名冊不等於網路公告',org?'一般協會的應出席名冊依法應提供會員閱覽，但這不等於可以公開網路、整批寄送，或交出完整簽到簿、委託書、收費紀錄。確認閱覽對象、用途與必要範圍；若另需提供複本或公告，先確認依據，再按用途處理。':'成員名冊、會費與出席資料是否有特定公告或查閱規定，按該團體適用規則核對；如須公告決議，優先提供不含無關個資的版本，不附可識別個人的原始附件。']
   ];
   if(ballot.test(q))steps.push(['候選資料和個別選票分開','依法需要公告的候選資訊或結果，依適用規定及必要欄位辦理；不把無記名選票和投票人對應，也不因決議可查就公開原始票件。']);
   if(med.test(q)||sensitive.test(q))steps.push(['醫療、未成年及申訴資料另外管控','醫療證明可能涉及第6條個資，須按適用例外及安全維護要求處理，不能當成一般會務附件上網。未成年或申訴材料須另核對必要性、授權及安全，不公開足以識別個人的原件；對外只需統計或結論時，改用確實無法識別個人的摘要。']);
   if(/查帳|帳簿|傳票|會費紀錄/.test(q))steps.push(['查帳不等於把財務原件公開','財務查核依該組織的職權與程序。對外只需說明決議或彙整數字時，不把含個資的帳簿、查帳照片或憑證一併公開。']);
   return {direct:true,questionState:{focus:'cross-association-record-disclosure'},category:'會務與個資｜公開、查閱與留存分開',title:viewing?'會員現場查閱，與上網公開是兩件事':'不要把可識別個人的會務資料整批上網或轉傳',summary:viewing?viewingText:'不應把這些資料整批公開。若會員只想看章程和決議，先按身分與規定安排查閱。依法須閱覽或公告的文件、會內資料和醫療等受限制的個資，分開處理；有法定依據也只提供必要範圍。',steps,refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationDisclosureRecordContext:{ordinary:org}};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationRecordDisclosure=route;
})(typeof window==='object'?window:globalThis);
