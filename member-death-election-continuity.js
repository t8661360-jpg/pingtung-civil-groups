(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>law('人民團體法','D0050091',n), e=n=>law('人民團體選舉罷免辦法','D0050093',n), c=n=>law('合作社選舉罷免辦法','D0050022',n);
const interpretation={title:'內政部：團體會員指派代表與當選理監事的身分',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256747'};
const charter={title:'司法院釋字第733號理由：社會團體章程得另定職員選任方式',source:'https://cons.judicial.gov.tw/docdata.aspx?fid=100&id=310914'};
const rootDeath=/過世|去世|身故|死亡|往生|逝世|死了|不在了/;
const negDeath=/(?:不是|並非|還沒|尚未|沒有|未|根本沒|沒)(?:真的|已經|已|曾)?(?:過世|去世|身故|死亡|往生|逝世|死了)/g;
function proxyMemberStatus(raw,prior){
 const text=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!text||text.length>360||/合作社|社員|公會|工會|農會|漁會|團體會員|公司|法人代表|理事會|監事會|理事長|未成年|監護|如果|假如|萬一|聽說|未證實|尚未確認|不確定/.test(text))return null;
 const correction=/^(?:再)?(?:更正|補充|我說錯|其實)/.test(text)&&prior?.associationMemberProxy===true;
 if(!/協會|社會團體/.test(text)&&!correction)return null;
 if(!/會員大會|大會/.test(text)&&!correction)return null;
 if(!/委託|代理|寫個?紙.{0,8}託|請.{0,12}(?:幫|替|代).{0,4}(?:出席|開會)|代(?:他|她|為)?出席/.test(text))return null;
 if(/\d|[一二兩三四五六七八九十百]+(?:張|份).{0,4}(?:委託|代理)|隱私|個資|公開|名冊|退還|補選|職務/.test(text))return null;
 const positive=text.replace(negDeath,'');
 const negated=positive!==text;
 const death=rootDeath.test(positive);
 const active=/仍(?:然)?在籍|還(?:是(?:本會|這個協會|協會|這個一般協會|同會)?會員|在世|健在|好好的|在[啦啊呀,。;!])|沒有退會|並未退會|未退會|還活著|人還在/.test(positive);
 const away=/生病|住院|出差|不方便|不便|腿|不到場|不能到|不能去|不能出席|不能親自|因故|行動.{0,4}不便|退休/.test(positive);
 if(!death&&!(negated||active&&away))return null;
 if(!death&&/(?:已經|已|確已|確定)(?:退會|出會|被除名|喪失會員資格)/.test(positive))return null;
 if(death&&(!/(?:大會|會議)前|還沒開|尚未召開|生前/.test(positive)&&!correction||!/(?:確定|已|生前|確認|死亡證明)/.test(positive)))return null;
 const refs=death?[p(15),p(42)]:[p(42),...(/選|票|罷免/.test(text)?[e(7)]:[])];
 const proxyState={associationMemberProxy:true,living:!death};
 if(death)return {direct:true,category:'一般協會｜會前死亡與委託',title:'確認會員在開會前已過世，不能用舊委託',summary:'若已確認是在這次大會前過世，該個人會員依法出會，生前簽的委託不能再用來代他出席或投票。家屬即使本身也是會員，也只能行使自己的權利。',refs,proxyState,questionState:{focus:'cross-association-member-proxy-status'}};
 return {direct:true,category:'一般協會｜在籍會員委託',title:'會員仍在籍，可書面委託同會會員出席',summary:'只要仍有本次大會的有效會員資格，即使因故不能出席，仍可書面委託同一協會的其他會員；一位受託人最多只能代理一位會員。這不是死亡出會。',steps:[['先核對委託文件及受託資格','出席及表決按本次大會的有效名冊、書面委託及章程程序確認。屬理監事選舉或罷免時，另依該次選務程序與人民團體選舉罷免辦法第7條核對，不把同一受託人手上的兩份委託都算進出席或選票。']],refs,proxyState,questionState:{focus:'cross-association-member-proxy-status'}};
}
function route(q){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>435||!rootDeath.test(t.replace(negDeath,''))||/信用合作社|信合社|保險合作社|工業公會|商業公會|商業同業公會|職業公會|工會|農會|漁會|祭祀公業|神明會/.test(t))return null;
 if(/(?<!副)(?:理事長|會長)/.test(t)&&/(?:副理事長|副會長)(?:也|又|同時)?(?:辭|請辭|出缺|不做|不幹|過世|往生|不在)/.test(t)&&!/會員|會籍|選票|投票|家屬/.test(t.replace(/理事長|會長/g,'')))return null; /* 理解把關1207-53：理事長出缺、副理事長也出缺，交給「副理事長也不代理」的答案 */
 if(/理事長|會長/.test(t)&&/補選|代理|重選/.test(t)&&!/會員|會籍|社員|選票|投票|委託書|家屬|會費|墊款|名冊|席次|候補|理事過世|監事|職位確認|身分確認/.test(t.replace(/理事長|會長/g,'')))return null; /* 交叉巡檢1130：只問理事長出缺補選，交給理事長出缺答案 */
 const negCoop=/不是(?:一般)?合作社|非合作社/.test(t);
 const coop=!negCoop&&/合作社/.test(t)&&!/協會|社會團體/.test(t);
 if(coop){
  if(!/理事(?:會)?主席|監事(?:會)?主席/.test(t)||!/補選|改選|重選|誰選|當選|社員大會|社員代表大會|出缺|一個月/.test(t))return null;
  return {direct:true,category:'一般合作社｜主席出缺及補選',title:/監事(?:會)?主席/.test(t)&&!/理事(?:會)?主席/.test(t)?'合作社監事會主席出缺：由監事會補選，不是社員大會':'合作社理事會主席出缺：由理事會補選，不是社員大會',summary:'一般合作社要用自己的合作社選舉罷免辦法。主席出缺原則上也是一個月內補選，但不是套用人民團體理事長的補選規定。',steps:[
    ['誰補選','依合作社選舉罷免辦法第6、7條，理事會主席由理事互選，監事會主席由監事互選。主席出缺，自出缺日起一個月內分別召開理事會或監事會補選；所遺任期未滿六個月，得由相應理事或監事互推一人代理。'],
    ['主席與一般席次要分開','若同時少了一名理事或監事，席次應先由各自候補依序遞補，未達章程名額半數才召開社員大會或社員代表大會補選，與主席互選是兩件事。信用合作社另有規定。']
   ],refs:[c(6),c(7)],questionState:{focus:'compound',domain:'member-death-election'}};
 }
 const hadOrg=/協會|社會團體|社團法人/.test(t), roleMember=/會員|會籍|社員|代表/.test(t), roleBoard=/理事|監事/.test(t);
 const hasElect=/投票|選票|選理事|選舉|代投|投理事|代表.{0,6}投|出席|分母|名冊|委託書/.test(t);
 const fees=/會費|墊款|欠.{0,4}費|借款|收據|債務|債權/.test(t);
 const corporate=/團體會員|(?:公司|法人|行號).{0,10}(?:推|指|派|是會員)|(?:會員|原會員).{0,8}是公司|公司派|團體.{0,7}指派代表/.test(t);
 const explicitPerson=/個人會員|自然人會員|老會員|爸爸|父親|母親/.test(t);
 const vacancy=roleBoard&&/出缺|缺額|候補|遞補|補選|接席次|理事席次|選理事長|重選理事長|再改選|已沒有候補/.test(t);
 if((!hadOrg&&!roleMember&&!roleBoard)||(!hasElect&&!fees&&!vacancy)||(!hadOrg&&!explicitPerson&&!corporate&&!vacancy))return null;
 if(!negCoop&&/合作社/.test(t)&&hadOrg)return null;
 const force=/；身分確認：/.test(raw);
 const unsure=!force&&(/分不清|不確定|不知道|還不知道|還是公司|還是團體|哪一種|不清楚/.test(t));
 const memberCompare=unsure&&roleMember&&/個人會員|公司派|團體會員|會籍/.test(t)&&!vacancy;
 const chairUnknown=vacancy&&/不知道是不是理事長|不確定是不是理事長|不知道有沒有兼理事長|只是理事還是理事長/.test(t)&&!/；職位確認：/.test(raw);
 const knownChair=/職位確認:理事長也出缺|(?:原|原任|原本的|本會)(?:理事長|會長).{0,12}(?:過世|去世|身故|死亡)|理事長(?:本人|也)?(?:過世|去世|身故|死亡)|理事長(?:已|也)出缺|理事長同時是理事/.test(t);
 const notChair=/職位確認:只缺一般理事|普通理事|一般理事|理事長仍|理事長還在|不是理事長/.test(t)&&!knownChair;
 const linkedCorporate=force?/身分確認:團體會員指派代表/.test(t):corporate&&!memberCompare;
 const knownPerson=force?/身分確認:個人會員/.test(t):!linkedCorporate&&!memberCompare;
 const lateRoster=/明天|明日|後天|今天才|未(?:在|列)|十五天前|15天前|十五日前|舊名冊|名冊.{0,7}(?:舊|已寄)|新.{0,3}人.{0,8}名冊/.test(t);
 const halfYear=/剛好六個月|正好六個月|剛好半年|正好半年|剛好6個月/.test(t);
 const noAlternate=/候補(?:已|都)?(?:用完|沒有|空了)|沒有候補|無候補|候補已補齊|候補遞補後/.test(t);
 const steps=[], refs=[p(12),p(13),p(15),p(16)];
 if(knownPerson||memberCompare)steps.push(['個人會員過世：出會，不是把名冊換成家屬','依人民團體法第15條，死亡即出會，不必投票除名。繼承人不能接會籍、理事席次或票，想入會應依章程另行申請。舊委託書不能替已出會者投票；家人若原本就是合法會員，可以行使本人的權利，不是多一票。']);
 if(linkedCorporate||memberCompare){steps.push(['團體會員還在：公司可依法改派，不是親屬接替','若會員本身是公司，原代表過世不等於公司出會，公司可依章程正式改派、交付合法改派文件。親屬不能繼承代表權；新代表即使取得公司會員的代表權，也不會自動接替已當選的理事、監事席次。']);refs.push(interpretation);}
 if(hasElect){
  const timing=linkedCorporate||memberCompare?('若辦理理監事或會員代表之選舉、罷免，依選舉罷免辦法第5條，要在會議十五日前審定身分並造具名冊；若只是一般議事，仍按章程確認合法代表。'+(lateRoster?'你提到已臨時改派或名冊是舊的，先保留原名冊及改派證明、請協會選務與原主管機關核對。不能保證新代表這次可投，也不能拿原代表名義發票。':'')):'先核對死亡時點、原名冊與選務資格。若在會員大會前已出會，不再把其列為有效會員或計入應出席人數分母。保留原名冊和更正依據，不把原人名直接換成家屬；若早已投票或正在爭議，不自行回填或改票，先核對主管機關。';
  steps.push(['名冊與選票：區分正式改派和舊名義',timing]);refs.push(e(5),e(6),p(27));}
 const statusText=t.replace(/(?:不是|並非|沒有|根本沒)(?:已經|已)?(?:過世|去世|身故|死亡|往生|逝世)/g,'');
 if(!rootDeath.test(statusText))return null;
 const pending=/傳聞|聽說|還沒確認|未證實|失聯|不知道.{0,8}(?:過世|死亡)|尚未確認/.test(t);
 const listCount=t.match(/名冊(?:原有|本來有|上有|有)?(\d+|一百)(?:人|名|位|個(?:合格)?會員)/)?.[1];
 const attendance=t.match(/(?:到場(?:有|的是)?|出席(?:有|的是)?|親自到場(?:有)?|到(?=\d|五十))(\d+|五十)(?:人|名|位)/)?.[1]??t.match(/(\d+|五十)(?:人|名|位)(?:合格|親自|有效|已)?出席/)?.[1];
 const priorList=/含(?:這|該|這位|過世|死亡|已身故)|包含(?:一位|這位|該名|過世)|(?:算上|也算了)(?:他|死者|過世會員)/.test(t);
 const oneMember=!/(?:[2-9二兩三四五六七八九]|多)(?:名|人|位|個).{0,7}(?:會員)?.{0,3}(?:死亡|過世|去世)/.test(t);
 const unknownRepresentative=/會員代表.{0,5}(?:過世|去世|身故|死亡)/.test(t)&&!explicitPerson;
 const personalCount=!unknownRepresentative&&knownPerson&&!memberCompare&&!linkedCorporate&&hadOrg&&hasElect&&/(?:定期|下次|本週|這週|週末|還沒開|才要開|開會前|會前)/.test(t)&&/(?:會員(?:代表)?|定期)大會/.test(t)&&!!listCount&&!!attendance&&(priorList||pending)&&oneMember;
 let explicitQuorum='';
 const corporateAssembly=linkedCorporate&&hadOrg&&hasElect&&!!listCount&&!!attendance&&priorList;
 if(corporateAssembly){
  const total=Number(listCount==='一百'?100:listCount), present=Number(attendance==='五十'?50:attendance);
  if(Number.isSafeInteger(total)&&total>0&&Number.isSafeInteger(present)&&present<=total){
   explicitQuorum='過世的是代表，不是公司這個會員出會。公司仍具會員資格時，分母不先減；'+total+'名會員至少需'+(Math.floor(total/2)+1)+'名合法出席。舊代表名義的委託不要逕算，先向會務核對公司重新指派及授權。';
   steps.push(['公司未出會：保留原分母',explicitQuorum+' 目前說的'+present+'名以實際核對的合法出席為準。']);
  }
 }
 if(personalCount){
  const total=Number(listCount==='一百'?100:listCount), present=Number(attendance==='五十'?50:attendance), clean=total-1;
  if(Number.isSafeInteger(total)&&total>1&&Number.isSafeInteger(present)&&present<=total){
   if(pending){
    steps[0]=['先核實身分，不因傳聞更動名冊','未確認是否已死亡，不先扣除會籍、不逕換成家屬。如後續核實為會前死亡，再按人民團體法第15條更正；家屬若非會員，不能靠該委託出席。'];
    steps[1]=['未核實不要先調低分母','原名冊若有'+total+'位有效會員，至少需'+(Math.floor(total/2)+1)+'名合法出席。目前不以傳聞下修。'];
   }else{
    const minimum=Math.floor(clean/2)+1;
    explicitQuorum='如果僅這一人在會前已確認過世，且其他名冊人員仍有效，把'+total+'改為'+clean+'人。過半至少'+minimum+'人；'+present+'名合格出席'+(present>=minimum?'達門檻':'未達門檻')+'，不另加死亡者的舊委託。';
    steps.push(['先核對名冊再算成會',explicitQuorum+' 實際以依法更正的名冊與當場有效簽到為準。']);
   }
   if(/決算|去年帳|改選|表決|紀錄|群組|死亡文件|死亡證明/.test(t)){
    steps.push(['成會且依規通知、列入議程，再各自辦理','選舉及決算應依各自程序。決算先送監事會審核，再交大會；若當天未達成會條件則不作決議。按實況記錄更正後的出席及結果，會後三十日內把大會紀錄報主管機關備查。']);
    steps.push(['死亡文件只供有權人核對','保留更正依據，僅依需要供會務人員、選務或主管機關核對，勿把完整死亡證明、戶籍資料和健在家人個資貼群。']);
    refs.push(p(34),law('人民團體會務輔導辦法','D0020094',12),law('個人資料保護法','I0050021',5));
   }
   refs.push({title:'內政部：會員代表死亡後原委託書失效',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256750'});
  }
 }
 if(fees){steps.push(['會費與墊款：一筆可能是債務，一筆可能是債權','先依章程、會費決議和繳款紀錄，確認過世前是否已發生會費債務；不要把後來會費算給家屬。墊款應核對支出是否經授權、收據與金流，辨別確實的墊款債權和捐贈。財產上的權利義務依法進遺產，繼承人就其債務以所得遺產為限清償，不能因親屬身分逕要求代付，也不能拿錢換會籍或選票。']);refs.push(law('民法','B0000001',1148));}
 if(vacancy){
  steps.push(['一般席次空缺：候補遞補後再計人數', (noAlternate?'你提到候補已用完或無候補可用時，直接用仍在任人數核對章程名額。':'先由候補理事、候補監事在各自職別依序遞補。')+'依人民團體法第23條與選舉罷免辦法第17條，未達章定三分之二才須補選足額。例如章定9席剩6席，六席正好達到，不需因這一條補到9席，也不須全面改選。']);
  if(notChair)steps.push(['只空出一般理事，不重選在任的理事長','理事長仍在任時，普通理事出缺不等於理事長出缺；不因此重選理事長。']);
  else steps.push(['是否另補理事長？看原職是否確有出缺',(knownChair?'既然理事長職務也出缺，這和理事席次要分開辦。':'如果只是普通理事過世，理事長仍在任，就不因此重選；若理事長也出缺才有下一步。')+' 原則自出缺日起一個月內補選。所遺任期不足六個月才可依章程或由常務理事互推代理；未設常務理事時由理事互推。'+(halfYear?'剛好六個月不是「不足」，不能直接適用這個代理例外。':'')+' 由誰投票要查章程：一般社會團體可依人民團體法第41條另訂選任；章程未另定才按第17條的通常程序，不當然在會員大會直接選。']);
  refs.push(p(17),p(23),p(41),e(17),charter);}
 const summary=personalCount&&pending?'只有傳聞時先核實，不先扣會員或調低出席門檻。':explicitQuorum?explicitQuorum:linkedCorporate?'公司才是會員，家屬不會繼承原代表的權利。先查公司是否正式改派，再確認這場會議的名冊與選務期限。':notChair?'一般理事去世不等於理事長出缺。先核對候補及剩餘席次；過世者的票與職位不能交給家屬。':knownChair?'理事席次、理事長補選、會員名冊要分別處理；不能由家屬繼承職務或選票。':memberCompare?'要先分清過世者是個人會員，還是公司指派的代表；原本的選票不能直接交給家屬。':'協會個人會員過世即出會。家屬不能用舊委託書代投；若有會費、墊款或職位出缺，要分開處理。';
 const choices=memberCompare?[
  {label:'過世的是個人會員',question:raw+'；身分確認：個人會員。'},
  {label:'過世的是團體會員指派代表',question:raw+'；身分確認：團體會員指派代表。'}
 ]:chairUnknown?[
  {label:'只缺一般理事',question:raw+'；職位確認：只缺一般理事。'},
  {label:'理事長也出缺',question:raw+'；職位確認：理事長也出缺。'}
 ]:null;
 return {direct:true,category:'協會｜會員死亡、選票與職務出缺',title:linkedCorporate?'公司團體會員的代表過世：改派、名冊和投票資格分開查':'協會會員過世：會籍、選票與出缺職務分開處理',summary,steps,refs,memberDeathCount:personalCount||corporateAssembly,guarded:personalCount||corporateAssembly,questionState:{focus:'compound',domain:'member-death-election'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(choices?{choiceHeading:memberCompare?'過世者在協會裡原本是什麼身分？':'去世者是否也擔任理事長？',choices}:{})};
}

function earlyIndividualProxy(q){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(t.length>435||!/協會|社會團體/.test(t)||!/會員大會|大會/.test(t)||!/會員|會籍/.test(t)||
    !/委託|代理|代投|代他投|代為投|簽給.{0,8}代/.test(t)||
    /合作社|公會|工會|農會|漁會|團體會員|公司|法人派|會員代表.{0,7}(?:過世|死亡)|會員代表大會|理事長|監事|未成年|監護/.test(t))return null;
 const text=t.replace(/(?:不是|並非|還沒|尚未|沒有|根本沒)(?:已經|已)?(?:過世|去世|身故|死亡|往生|逝世|死了)/g,'');
 if(rootDeath.test(text)&&/傳聞|聽說|還沒確認|未證實|尚未確認|是否真的|死亡證明還沒/.test(t)){
   return {direct:true,category:'一般協會｜名冊事實待核對',title:'尚未確認死亡，不能只憑傳聞更動會籍',summary:'先不要劃掉名冊，也不要只憑傳聞判舊委託書有效或失效。請由有權處理會籍的人核實是否於會前死亡及委託是否有效；若確認會前死亡，不計出席或投票；若在世且委託有效，才按一般書面委託規則辦理。',refs:[p(15),p(42)],questionState:{focus:'meeting',domain:'member-death-election'}};
 }
 if(/如果|萬一|假如/.test(t))return null;
 if(rootDeath.test(text)||/(?:開會|大會).{0,12}(?:人就走了|已走了)|(?:那位會員|會員|阿伯).{0,12}人就走了/.test(text)){
   if(!/會(?:議)?前|大會.{0,10}(?:還沒開|未開|還沒召開)|(?:會員|阿伯).{0,8}(?:過世|死亡|往生|去世|人就走了)|(?:過世|死亡|去世)的會員/.test(text))return null;
   const converted=raw.replace(/人就走了|已走了/g,'已過世').replace(/簽給會員代他投/g,'書面委託其他會員代投');
   const item=route(converted);if(!item||item.choices?.length)return null;
   return {...item,confirmedDeathProxy:true,summary:'不能。確認該個人會員在會員大會前已過世，即已出會；他之前簽的委託書，不能再用來替他出席或投票。家屬也不能繼承他的投票權。',refs:[p(15),p(42),...item.refs.filter(x=>x.title!=='人民團體法第15條')]};
 }
 if(/還在世|本人健在/.test(t)&&/出差|去外縣市/.test(t)&&/書面委託/.test(t)&&/(?:在籍|同會|同一會).{0,4}會員/.test(t)&&/代他一人|只(?:代|接受).{0,12}一人/.test(t)){
   return {direct:true,category:'一般協會｜會員大會代理',title:'會員在世且因故不能到場，可書面委託同會其他會員',summary:'依你說的條件，可以代理出席與表決。確認委託書有效、受託人有同會會員資格，且該人只代理一位會員。',refs:[p(42)],questionState:{focus:'meeting',domain:'member-death-election'}};
 }
 return null;
}

// Apply only when the member unit is explicit and remains an eligible member.
function explicitMemberUnitDeath(t){
 const scope=/(?:一般|普通)協會|一般社會團體/.test(t);
 if(!scope||!/會員(?:單位|是.{0,6}單位)|團體會員/.test(t))return null;
 if(/合作社|公會|工會|理監事|理事長|補選|退費|會費|墊款|債權|負債|假如|如果|萬一|懷疑|聽說|不確定|不清楚|尚未核實|(?:沒|未|沒有)(?:已經)?(?:過世|去世|死亡)|(?:單位|團體|公司)(?:已經|已)?(?:不再有會籍|解散|廢業|退會)|(?:單位|團體|公司)是否(?:確定)?解散/.test(t))return null;
 const existing=/(?:單位|團體)(?:正常|仍存在|依然存在|還在|仍是會員|沒(?:有)?解散|未解散|仍有會籍|還有會籍)|(?:單位|團體)(?:會員)?仍具(?:會員)?資格/.test(t);
 const representative=/(?:派來的那(?:個人|一位|位)|那位代表|代表|推派的人|派的人)(?:確定|已經|已|本人|上週|上個月|剛)?(?:過世|去世|死亡|往生|身故)/.test(t);
 if(!existing||!representative||!/換(?:個|一個)?代表|改派|重新(?:申請)?入會|重辦入會|投票|接替|會籍/.test(t))return null;
 const dual=/(?:個人|自然人)會員(?:上週|已經|已|本人|剛)?(?:過世|去世|死亡|往生|身故)/.test(t);
 if(/個人會員|自然人會員/.test(t)&&(!dual||!/另一|另有|兩件|兩位/.test(t)))return null;
 return {direct:true,guarded:true,category:'一般協會｜團體會員與代表',title:dual?'兩種身分分開：本人過世與單位派出的代表過世':'團體會員仍在：查證後由單位改派，不必重新入會',
  summary:dual?'個人會員死亡依法出會，不用表決除名，家屬不能接會籍或代投。另一位過世的是單位派出的代表；單位若仍具會員資格，不用重新入會。':'過世的是代表，不是會員單位。依你說單位仍在，若其他會員資格沒有改變，不用重新入會，由該會員單位依章程正式改派。',
  steps:[
   ['由會員單位提出改派資料','依章程與單位的授權程序改派，保留原指派及更換資料，向協會確認新代表資格、何時生效，以及本次會議的名冊。單位仍有會員資格不等於它在本次會議已有合法出席。'],
   ['家屬不能未經改派用原代表名義投票','家屬不會繼承代表身分，也不能用過世代表的舊名義或舊委託投票；若家屬本身有合資格的其他身分，只能用該身分依法行使自己的權利。屬選舉或罷免時，另核對該次名冊及資格，不保證臨時改派就能投這一場。']
  ],refs:[p(12),p(13),p(15),p(16),e(5),{title:'內政部：會員單位推派代表',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256742'}],questionState:{focus:'meeting',domain:'corporate-representative-death'}};
}
function verifiedEarlyCorporateRepresentativeDeath(q){
 const t=String(q??'').trim().normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>360||!/協會|社會團體/.test(t)||/商業同業公會|工業會|職業公會|工會|合作社|(?:公司|法人|行號)(?:團體)?(?:會員)?(?:已|確定)?(?:解散|廢業|退會)|倒閉了|尚未核實|傳聞|聽說|如果|萬一/.test(t))return null;
 const memberUnit=explicitMemberUnitDeath(t); if(memberUnit)return memberUnit;
 const corporate=/團體會員(?:是|為)(?:一家|一間)?(?:公司|法人|行號)|公司(?:這個)?(?:團體)?會員|(?:公司|法人|行號)(?:仍然|仍|還是).{0,12}團體會員|(?:公司|法人|行號)(?:作為|當|是|為).{0,8}(?:團體)?會員|(?:公司|法人|行號).{0,12}(?:指派|推派|派來|派去).{0,18}(?:代表|開會|大會)/.test(t);
 const positive=t.replace(/(?:不是|沒有|未)(?:已|已經)?(?:去世|過世|死亡|往生)/g,'');
 const repDeath=/(?:代表|派的人|開會的那位|派來的那位).{0,15}(?:去世|過世|死亡|往生|不在了)|(?:去世|過世|死亡|往生).{0,10}(?:原)?代表/.test(positive);
 if(!corporate||!repDeath||!/應(?:出席|到)|分母|投票|委託|改派|指派|名冊|會籍|扣掉|劃掉/.test(t))return null;
 return {direct:true,category:'一般協會｜團體會員與代表',title:'團體會員仍具資格，不因個人代表過世而扣除',summary:'如果公司仍有團體會員資格，不因原代表過世把公司從會員名冊或應出席人數扣除。過世代表名義的舊委託書不能再拿來計出席或投票。',steps:[
  ['公司可以按章程改派','由公司依原本的指派規則提出新代表資料，核對資格、生效及該場會議名冊。不能由親屬承接，也不能拿舊代表的委託書更換姓名。'],
  ['名冊與出席分開','應出席分母不因公司代表過世而少一席，但沒確認合法新代表或有效代理以前，不能把公司席算成已出席或已投票；若是選舉罷免，另查該次選務名冊與資格。']
 ],refs:[p(13),p(15),p(42),{title:'內政部：團體會員推派代表',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256742&sms=12360'},{title:'內政部：會員代表死亡後原委託不再使用',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256750'},e(5)],questionState:{focus:'meeting',domain:'corporate-representative-death'}};
}
function isIndividualMemberProxyFollow(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 return t.length<=120&&!/換題|另一|另外一|不是(?:去世|死亡|那位|同一)|未證實|尚未確認|其他團體|合作社|公會|理事會|監事會|還在世/.test(t)&&
  /(?:再補充|再問|那|這件|剛才)/.test(t)&&/(?:這|那)(?:一|一份)?張(?:舊)?委託|剛才的(?:舊)?委託/.test(t)&&
  /家屬|兒子|女兒|繼承|過世|去世|死亡/.test(t);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,earlyIndividualProxy,isIndividualMemberProxyFollow,verifiedEarlyCorporateRepresentativeDeath,proxyMemberStatus};return;}
root.isIndividualMemberProxyFollow=isIndividualMemberProxyFollow;
root.verifiedEarlyCorporateRepresentativeDeath=verifiedEarlyCorporateRepresentativeDeath;
root.verifiedEarlyIndividualMemberProxy=earlyIndividualProxy;

root.verifiedMemberDeathElectionContinuity=route;
root.verifiedAssociationMemberProxyStatus=proxyMemberStatus;
})(typeof window!=='undefined'?window:globalThis);
