(function(root){
 "use strict";
 const group=/協會|社會團體|社團法人|人民團體/;
 const different=/合作社|公會|工會|農會|漁會|基金會|管委會/;
 const dead=/過世|往生|身故|死亡|已故|辭世|去世|逝世|離世/;
 const absent=/只是(?:暫時)?(?:請假|出國|住院|不在)|仍在任|還在任|人還在|並未過世|沒過世|沒有過世|不是過世/;
 const unclear=/不確定|還沒確認|尚未確認|聽說|是不是|究竟|人不在了|人不在|人走了/;
 const bank=/銀行|帳戶|戶名|存款|存摺|提款|換印鑑|變更印鑑|領錢/;
 const personal=/(?:是|為|開在|用的是|用|登記在)(?:他|本人|理事長|前任)(?:自己|本人的?)?(?:個人)?(?:的)?(?:名下|私人帳戶|個人帳戶)|(?:私人|個人)帳戶代收/;
 const organization=/(?:戶名|帳戶名稱|開戶名義|銀行留的戶名)(?:確實|確認|登記|寫|就是|是|為|用的是|用|[:：]|的){0,6}(?:協會|社會團體|社團法人)(?:名下|名字|名稱|本身|帳戶|[，。！,!?？]|$)|(?:帳戶|戶頭|存摺)(?:確定是|就是|是|用的是|以)(?:協會|社會團體|社團法人)(?:的|名下|名義)|以(?:協會|社會團體|社團法人)名義開戶/;
 const family=/繼承人|子女|兒女|兒子|女兒|家屬|遺產|遺屬/;
 const memo=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const refs=[memo('社會團體財務處理辦法第17條：提用團體存款','D0050097',17),memo('人民團體選舉罷免辦法第17條：出缺、補選與例外代理','D0050093',17),memo('民法第1148條：繼承範圍','B0000001',1148)];
 const choices=[
 ['確定過世，戶名是協會','death-org'],['確定過世，戶名是個人','death-personal'],['仍在任，只是暫時不在','absent'],['還不確定，先看怎麼處理','unknown']
 ];
 function route(question,previous){
  const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(!q||q.length>380||/^(?:換一個問題|換一題|新題|新問題|另外一題)/.test(q))return null;
  const orgWords=q.replace(/(?:不是|並非|不問)(?:商業同業公會|工業會|職業公會|公會|工會|合作社|農會|漁會|基金會|管委會)/g,'');
  if(different.test(orgWords))return null;
  const pick=q.match(/^櫃檯確認理事長銀行狀況:(death-org|death-personal|absent|unknown)$/)?.[1];
  if(pick&&!previous)return null;
  const qualifying=group.test(q)&&/理事長/.test(q)&&bank.test(q)&&(family.test(q)||/印鑑|帳戶|取款/.test(q))&&(dead.test(q)||unclear.test(q));
  const continues=!!previous&&!qualifying&&/^(?:那|不是|戶名|補充|更正|確定|還沒有新理事長|沒有新理事長|銀行說)/.test(q)&&bank.test(q)&&/戶名|印鑑|過世|繼承人|暫時|不在|個人帳戶|換章|新理事長|誰可以領/.test(q);
  if(!pick&&!qualifying&&!continues)return null;
  const state=pick==='absent'||absent.test(q)?'absent':pick?.startsWith('death-')?'death':pick==='unknown'?'unknown':dead.test(q)&&!unclear.test(q)?'death':qualifying?'unknown':previous?.state||'unknown';
  const kind=pick==='death-org'?'org':pick==='death-personal'?'personal':organization.test(q)?'org':personal.test(q.replace(/不是(?:理事長|他)(?:自己)?的?(?:個人|私人)?帳戶/g,''))?'personal':qualifying&&!pick?'unknown':previous?.kind||'unknown';
  const neutral='先看銀行留存的帳戶戶名，並請銀行說明要求繼承人簽名的具體原因。若戶名是協會，不能只因理事長是原留印人就把團體存款當作個人遺產；若戶名是個人，也不能拿協會用印直接提款。';
  const summary=kind==='org'?'戶名確實是協會的話，理事長是代表人，不代表存款是他的個人遺產。先請銀行說明為什麼要繼承人同意，並請銀行確認可接受的代理、補選或變更印鑑文件。不要讓副理事長、家屬或單一幹部自行領款。':
   kind==='personal'?'戶名是個人，不能把它當協會帳戶直接領款。先保留收支憑證和原始入帳紀錄，由協會與銀行釐清款項歸屬；涉及遺產或有爭議時，請依法處理或諮詢法律專業。不要自行提領、沖銷或用舊印。':neutral;
  const steps=[
   ['先核對帳戶與銀行的理由','問清要求同意書是因帳戶登記為個人、原留存代表人或印鑑待改，還是其他理由；請銀行提供適用的文件清單。不能只憑櫃檯一句話判定款項屬於遺產，也不保證銀行接受特定文件。'],
   ['先確定有權代理或新任的人',state==='death'?'一般協會的理事長任期中出缺，原則自出缺日起一個月內補選；所遺任期不足六個月才得依法選擇代理，也須在一個月內依章程或規定推派。先確認任期、決議及主管機關需要的異動文件，再向原銀行核對變更流程。':state==='absent'?'如果仍在任只是暫時不在，不走出缺補選。先依章程及合法決議或授權確認代理範圍；能代理會務不代表能自行換印鑑或操作銀行帳戶。':'「人不在了」可能是暫時不在，也可能是過世。未查實前不要宣布出缺或直接換印鑑；原先已知的戶名可先保留，不用重問。'],
   ['會務急用款，先不要跳過原有程序','社會團體提款憑證依法由團體負責人、秘書長或總幹事及財務人員共同蓋章，並遵守銀行的留印與授權程序。保留到期帳單；若款項有期限，儘早向銀行及主管機關確認已有人合法授權可辦，不能確定就先協調付款期限。']
  ];
  const offer=!pick&&(state==='unknown'||kind==='unknown');
  const title=kind==='org'?'協會戶名的錢不是理事長遺產，先確認銀行授權':kind==='personal'?'個人戶名與協會款項分開查，不能直接提領':'先分戶名是協會或個人，再確認理事長狀態及銀行程序';
  const available=state==='death'?choices.slice(0,2):kind==='unknown'?choices:choices.filter(x=>x[1]===('death-'+kind)||['absent','unknown'].includes(x[1]));
  return {direct:true,category:'社會團體財務｜理事長與銀行授權',title,summary,steps,refs,
   ...(offer?{choiceHeading:state==='death'?'銀行開戶名義是哪一種？':'目前能確認什麼狀況？',choices:available.map(([label,x])=>({label,question:'櫃檯確認理事長銀行狀況:'+x}))}:{}),
   actions:[{label:'聯絡承辦',view:'contact',sub:''}],chairBankSuccessionContext:{state,kind}};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationChairBankSuccession=route;
})(typeof window==='object'?window:globalThis);
