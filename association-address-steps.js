(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const assoc=n=>law('人民團體法','D0050091',n), civil=n=>law('民法','B0000001',n);
const office=law('人民團體會務輔導辦法','D0020094',8), coop=law('合作社法','D0050112',9);
const court={title:'司法院：法人變更登記聲請書',source:'https://www.judicial.gov.tw/tw/cp-1387-4097-a0467-1.html'};
const tax={title:'財政部：非營利機關團體統一編號的變更',source:'https://www.etax.nat.gov.tw/etwmain/attachments/DpRWVRj?dl=%E9%9D%9E%E7%87%9F%E5%88%A9%E4%BA%8B%E6%A5%AD%E5%85%AC%E7%A4%BA%E8%B3%87%E8%A8%8A%E6%8F%90%E4%BE%9B%E6%9F%A5%E8%A9%A2%E7%96%91%E7%BE%A9%E8%A7%A3%E7%AD%94QA%28%E5%90%AB%E8%AB%AE%E8%A9%A2%E7%AA%97%E5%8F%A3%29.pdf'};
const labels={assoc:'一般立案協會，未辦法院法人登記',legal:'已辦法院法人登記的協會',cooperative:'普通合作社'};
const key=/^櫃檯確認會址團體:(assoc|legal|cooperative)$/;
function route(q,prev){
 const detailedMove=root.verifiedAssociationOfficeMoveDetails;
 if(detailedMove&&(prev?.officeMove||/章程.{0,18}(?:門牌|地址|會址)/.test(String(q)))) {
  const d=detailedMove(q,prev?.officeMove);
  if(d&&(d.exactMoveVote||d.officeMoveContext?.kind==='formal'&&d.officeMoveContext.charter==='county'||prev?.officeMove&&d.officeMoveContext?.status==='no')){
   return {...d,associationAddressContext:{officeMove:d.officeMoveContext}};
  }
 }
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const sel=raw.match(key)?.[1];
 let t=sel?prev?.q:raw;
 if(!t||t.length>330||/信用合作社|農會|漁會|工會|公司遷址|商業同業公會|一般商業登記|稅籍遷入營業|門牌整編|門牌改編|門牌錯|地政士/.test(t))return null;
 t=t.replace(/(?:不是|並非)(?:普通|一般)?(?:合作社|社區發展協會|社區協會|一般協會|協會)/g,'');
 const loc=/會址|原址|新址|(?:法人|立案|正式|登記)地址|遷址|搬址|辦公室|主事務所/.test(t);
 const temporary=/(?:只是|只(?:是)?|臨時).{0,12}(?:借|換|租|到).{0,14}(?:開|辦).{0,10}(?:大會|會議)|(?:只|臨時).{0,6}借.{0,15}(?:場地|教室|中心|開會|開.{0,5}大會)/.test(t);
 const noMove=/(?:會址|法人地址|正式地址|立案地址).{0,9}(?:沒搬|不變|沒改|沒動|沒有變更)|(?:沒有|沒)搬(?:正式)?會址/.test(t);
 if(temporary&&noMove&&!/合作社|社員大會/.test(t))return {direct:true,category:'協會會務｜正式會址與單次會場',title:'借別處開一次會，不是變更正式會址',summary:'如果正式會址和法人地址都沒有搬，只在別處開這一次會，不必因此辦會址、法院法人或扣繳統編的地址變更。',steps:[['把正確會場通知會員','依該次會議的種類和適用期限，通知實際地址、時間與議程。已送出的通知寫舊場地時，請依法確認如何重新通知，不用原地址讓民眾找錯；照實記入會議紀錄。']],refs:[office,assoc(26)],questionState:{focus:'compound'}};
 const move=/遷址|搬址|搬(?:了|去|走|到|家|辦公室|會址|正式)|(?:會址|主事務所|法人地址|立案地址|正式地址).{0,11}(?:異動|變更|搬|同一天動|換了|移到)|(?:變更|更換|異動|調整|要換|搬).{0,7}(?:會址|主事務所|立案地址)|原址.{0,15}(?:要|已|準備)搬/.test(t);
 if(!(loc||/小協會.{0,14}搬/.test(t))||!move||noMove)return null;
 const late=/沒(?:有)?(?:去|向|跟)?(?:縣府)?報備|沒(?:有)?(?:報|備查)|未報|沒變更|尚未變更|逾期|超過.{0,5}個月|漏報|會被罰|罰鍰|被罰|(?:先)?補報|現在應補|沒更新/.test(t);
 const admin=/法院|國稅局|扣繳|統編|銀行|存摺|印鑑|提款|憑證|納稅|租約只寫/.test(t);
 if(!late&&!admin&&!sel)return null;
 const isCoop=sel==='cooperative'||/合作社/.test(t);
 const explicitNo=sel==='assoc'||/沒(?:辦|有)?(?:到)?法院(?:法人)?登記|未(?:曾)?到法院|沒(?:辦|有)社團法人登記|從未(?:到)?法院|還沒辦法人|未辦(?:理)?法人登記/.test(t);
 const skipCourt=/不是法院的法人登記問題|不問法院/.test(t);
 const legal=sel==='legal'||(!explicitNo&&/已.{0,9}(?:社團法人(?:登記)?|法院法人登記)|有(?:做|辦)?(?:法院)?法人登記|已.+辦社團法人|本會是社團法人/.test(t));
 const group=/協會|社會團體|社團法人/.test(t);
 const ambiguous=!sel&&!group&&!isCoop&&!legal;
 const changeOfficer=/會址和理事長.{0,8}(?:都|同)|也換理事長|同時換理事長|也變更理事長|負責人也換/.test(t)&&!/沒(?:有)?換理事長/.test(t);
 const full=/章程.{0,6}(?:列了?|寫(?:了|著)?).{0,5}(?:完整地址|完整門牌|舊門牌|全址)/.test(t);
 const regionOnly=/章程.{0,8}只寫(?:屏東縣|本縣|組織區域)/.test(t);
 const steps=[],refs=[];
 if(isCoop||ambiguous){
  steps.push(['普通合作社：一個月從已登記事項真實變更起算','依《合作社法》第9條，主事務所等已登記事項有變更，應於變更後一個月內以書面向主管機關聲請；租約簽日不必然就是地址實際變更日，應核對合法決議生效、搬遷及辦公情形。章程修改是另件，從社員大會決議後一個月內檢具紀錄辦。已超期就據實補件，未登記前不得以變更對抗善意第三人；不自行倒填日期。']);
  refs.push(coop);
 }
 if(!isCoop||ambiguous){
  steps.push(['正式會址：先辦理事會決議，再報原立案機關備查','同一主管轄區內，依《人民團體會務輔導辦法》第8條，檢附載明新址的理事會決議及所有權人同意團體使用等文件，向原立案主管機關辦理。私人名義租約不要直接當成地主同意協會設址；超出立案的組織區域，請先讓原主管機關核對範圍。'+(full?'章程既明載舊完整門牌，另按程序修章。':regionOnly?'章程若只寫在屏東縣，搬到同範圍且章程文字不變，不必只為換門牌而修章。':'章程若寫了舊門牌或有應變更的範圍，再另走修章。')+'《人民團體法》第54條關於三十日，適用章程、選任職員簡歷冊或負責人名冊異動，不直接套純會址備查。']);
  refs.push(office,assoc(54));
  if(late||ambiguous){
   steps.push(['先補報，不自行認定一定要繳罰鍰','單純逾期未報備不能直接說一定有固定罰鍰；違反法令或章程時，主管機關可依《人民團體法》第58條警告、限期改善等。先按實際地址、日期及文件補送；已收到通知按通知補正，請主管機關核對其他適用規定。']);
   refs.push(assoc(58));
  }
  if(legal||ambiguous||!skipCourt&&!explicitNo&&/法院|法人/.test(t)){
   steps.push(['法院法人登記是另一本資料','如果已在法院登記為社團法人，主事務所搬遷要另向管轄法院聲請變更；原立案主管機關回函不替代法院，未登記變更不能以其對抗第三人。'+(changeOfficer?'同時已合法改選或異動理事長者，一併核對代表人及所需證明。':'只搬地址，沒有換理事長時，不必把本案當改選。')+' 未曾辦理法院法人登記者，沒有既存法院登記可改。']);
   refs.push(civil(29),civil(31),court);
  }else if(explicitNo)steps.push(['沒有辦法人登記，不用到法院變更','你說的是已立案但沒有法院法人登記，先辦原立案主管機關的會址異動，沒有既存法院法人資料要改。']);
  if(admin){
   steps.push(['國稅局、銀行與往來地址，各自更新','既有扣繳單位地址有異動，向新址管區的國稅局確認申辦既有統編資料變更，不因搬址就先申新號；另有營業稅籍則另核。銀行依開戶資料更新通訊資料；若同時換負責人，按銀行文件更新代表人和印鑑，未辦完不要自行用新印鑑提款。通知往來對象及新會議地點，後續憑證使用核對完成的資料、不可倒改原始憑證。']);
   refs.push(tax);
  }
 }
 const summary=ambiguous?'要先分團體。一般協會沒報備不一定有固定罰鍰；普通合作社正式搬主事務所有一個月的登記期限。已辦法人登記的協會，還有法院的變更。':isCoop?'普通合作社的主事務所一旦正式變更，要在變更後一個月內申請，不只看簽租約日期。若已超期先按事實補件。':legal?'已辦法人登記的協會搬正式會址，原立案機關備查與法院變更是兩件事。'+(changeOfficer?'另核理事長異動和銀行印鑑，不要直接用新印鑑提款。':''):'協會搬正式會址，要報原立案機關備查。'+(late?'沒報先據實補辦，不是一定有固定罰鍰。':'');
 return {direct:true,category:'團體會務｜正式會址與登記變更',title:'正式遷址：先分團體、再分要改的登記',summary,steps,refs,associationAddressContext:{q:sel?prev.q:raw},questionState:{focus:'compound'},...(ambiguous?{choiceHeading:'你說的是哪一種團體？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認會址團體:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationAddressSteps=route;
})(typeof window==='object'?window:globalThis);
