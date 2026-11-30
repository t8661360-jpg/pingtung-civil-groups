(function(root){
 "use strict";
 const org=/協會|社會團體|社團法人|人民團體/;
 const other=/合作社|信合社|公會|工會|工業會|農會|漁會|基金會|社區發展協會/;
 const denial=/(?:不是|並非|不屬於)(?:一般|普通|職業|商業同業)?(?:合作社|信合社|公會|工會|工業會|農會|漁會|基金會|社區發展協會)/g;
 const role=/理事長|會長|協會負責人|代表人/;
 const status=/停權|會員權.{0,7}限|投票權.{0,7}(?:限制|停|停止)|處分|撤職|解任|出缺|已卸任|上(?:一屆|屆).{0,8}理事長|只是.{0,8}請假/;
 const deal=/補助.{0,12}(?:契約|合約|文件|公文|核定|核銷|簽|送)|簽.{0,5}(?:補助|契約|合約|文件)|代表.{0,7}簽|代簽|代署|印鑑|簽回|用印|授權/;
 const aid=/補助|核銷|資助|補助契約|核定函/;
 const premise=/不是.{0,8}(?:已|正式)?停權|還未停權|尚未停權|沒有.{0,5}(?:正式|生效)?(?:停權|決議)|只是.{0,8}(?:勸告|催繳|通知)|只有催繳|僅收到.{0,5}(?:勸告|催繳)/;
 const member=/只(?:有|是|停了)?(?:個人)?會員.{0,8}(?:權|投票)|會員.{0,8}投票權|停的(?:是|只有).{0,9}(?:會員|投票權)|限制.{0,10}會員/;
 const gone=/(?:已|正式|確定)(?:經|經依法|依法)?(?:解任|出缺|卸任)|上(?:一屆|屆).{0,8}理事長.{0,7}已卸任/;
 const away=/只是.{0,8}(?:請假|暫時不在)|仍在任.{0,8}(?:請假|外地)|沒有出缺.{0,8}(?:請假|暫時)|只是請假|暫時請假/;
 const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 function route(question,previous){
  const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  const reset=/^(?:新題|換題|換一題|另外一題|換個問題)[，。:：,;；]*/;
  if(reset.test(raw))previous=null;
  const q=raw.replace(reset,'');
  if(!q||q.length>410||other.test(q.replace(denial,'')))return null;
  const first=org.test(q)&&role.test(q)&&status.test(q)&&deal.test(q)&&(/停權|解任|撤職|會員權|投票權/.test(q)||aid.test(q));
  const follow=!!previous&&!first&&/^(?:更正|補充|其實|不是|那|如果|已確認)/.test(q)&&
    (premise.test(q)||member.test(q)||gone.test(q)||away.test(q)||status.test(q)&&deal.test(q));
  if(!first&&!follow)return null;
  const phase=gone.test(q)&&!/(?:不是|並非|沒有)(?:已|正式|依法)?(?:解任|出缺|卸任)/.test(q)?'vacancy':away.test(q)&&!/(?:不是|並非|不只是)請假/.test(q)?'away':premise.test(q)?'unconfirmed':member.test(q)?'member':first?'unknown':previous?.phase||'unknown';
  const grant=aid.test(q)||follow&&previous?.grant;
  const summary=phase==='vacancy'?'既已依法解任或卸任，不能只因原核定函、舊名冊或銀行印鑑還留他的名字，就當成仍有代表權。先核對接任／代理及補助單位接受的簽署文件。':
   phase==='away'?'只是請假仍在任，不是出缺。章程可以規範會務代理，但代理開會不等於能簽補助契約或使用銀行印鑑，簽署要另查合法授權。':
   phase==='unconfirmed'?'只收到催繳、勸告或尚無正式停權決議，不能先當成已停權或已解任。若補助文件將到期，仍要確認實際在任及合法代表權，別先讓沒有授權的人代簽。':
   '停的是會員投票權，還是理事長職務或代表權，要看正式處分與章程。不能只憑「停權」兩字、舊核定函或銀行留印就認定可以簽，也不能一律說已卸任。';
  const steps=[
   ['核對停權、職務及誰能對外簽','請先檢查書面處分或決議、範圍、生效日、期間、章程、最新負責人名冊與有效授權。人民團體法第23條第4款規定，理事、監事受停權處分期間超過任期二分之一時應即解任；這條不是還沒超過就可簽所有文件的依據。會務、對外代表及銀行授權須分開。'],
   ['確有出缺才走補選或代理','理事長依法出缺，原則自出缺之日起一個月內補選；剩餘任期不足六個月時，才有依章程或由常務理事互推代理的選項，未設常務理事時由理事互推。只是暫時不在且仍任職，不用套出缺程序。'],
   [grant?'簽補助契約或回件前先核對承辦要求':'簽約、回件或用印前先核對授權',
     '核對核定函、補助契約或收件機關要求，確認誰簽及需附的授權或異動文件。會計或經辦可以協助整理，不因職稱就有權簽或用舊印。期限緊，先向原受理單位確認窗口、可接受文件及期限；不承諾可先簽後補或一定可以展延。'],
   ['是否報縣府看有無實際異動','如果章程、選任職員簡歷冊或負責人名冊真的有異動，人民團體法第54條規定三十日內報主管機關核備；單純限制會員投票或暫時請假，不能直接當成負責人已變更。補助單位要求另行通知或核對文件是另一件事。']
  ];
  return {direct:true,questionState:{focus:'cross-association-chair-grant-authority'},category:'協會｜停權、簽署與補助',title:phase==='vacancy'?'已卸任或解任，不以原印鑑或舊文件認定代表權':phase==='away'?'只是請假：會務代理不等於可代簽補助':phase==='unconfirmed'?'先確認是否正式停權，別用催繳推定已解任':'理事長被停權：先釐清哪項權利，再確認誰能簽',summary,steps,
   refs:[ref('人民團體法第23條：理事與監事解任','D0050091',23),ref('人民團體選舉罷免辦法第17條：出缺與代理','D0050093',17),ref('人民團體法第54條：異動報備','D0050091',54)],associationChairGrantAuthorityContext:{phase,grant},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationChairGrantAuthority=route;
})(typeof window==='object'?window:globalThis);
