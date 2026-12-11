(function(root){
'use strict';
const standard='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112';
const work='https://laws.mol.gov.tw/FLAW/FLAWDOC01.aspx?flno=20&id=FL014930';
const finance='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380098';
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
// No combining of separate societies' counts, stale facts, or competing numerators.
function readTally(raw,t,prior,correction) {
 const numbers={
  total:[/(\d+)(?:位|名|個|人)?(?:有表決權(?:的)?)?社員(?!代表|大會)|(?:社員(?:總數|共|合計)|全體(?:應出席(?:社員)?|社員)|應出席(?:社員)?|應到(?:總數|人數)?)[:：]?(\d+)|(?:社有|合計|總共)(\d+)(?:個|名|位)?人|(\d+)(?:個|位|名|人)(?:有表決權|能出席|應到)/g],
  present:[/(?:實(?:到|際出席)|出席(?:了|共)?|來(?:了|的)?|到場(?:了)?|(?<!應|需|要|算|計|未|沒|不)到)(\d+)(?:個|位|名|人)(?!有表決權|能出席|應到)|(\d+)(?:個|位|名|人)?(?:到場|出席|有到|到(?:了|[,。；;?!]|$))/g],
  yes:[/(?:贊成|同意|支持)(?:為|是|有|改成)?(\d+)(?:票|個|位|名|人)|(\d+)(?:票|個|位|名|人)(?:人)?(?:都)?(?:贊成|同意|說好|點頭)/g]
 };
 const excluded=t.replace(/(?:不是|非|而非|並非|沒有|無|未)(?:實到|出席|贊成|同意)?\d+(?:位|名|個|人|票)?(?:出席|到場|贊成|同意)?/g,'');
 const tally={};
 for(const [key,parts] of Object.entries(numbers)){
  const all=[...new Set(parts.flatMap(re=>[...excluded.matchAll(re)].map(x=>Number(x.slice(1).find(Boolean)))))];
  if(all.length>1)return {};
  if(all.length)tally[key]=all[0];
 }
 if(/(?:兩|雙|各)社.{0,12}(?:分別|各自)|甲社.{0,80}乙社|第一家.{0,90}第二家/.test(raw))return {};
 // On correction retain only the prior total for the same unambiguously scoped society.
 if(correction&&prior?.kind==='ordinary'&&!/另一(?:社|家)|另(?:外)?一(?:個|間)|改問|換成|別家/.test(raw)){
  if(tally.total==null&&prior.tally?.total)tally.total=prior.tally.total;
  if(tally.present==null&&Number.isInteger(tally.yes)&&!/實到|出席|到場|來了/.test(raw)&&Number.isInteger(prior.tally?.present))tally.present=prior.tally.present;
 }
 return tally;
}
function route(q,prior){
 let t=norm(q);
 if(!t||t.length>520)return null;
 const reset=/^(?:換題|另問|換一題|換個問題|新問題)[,，:：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const cleaned=t.replace(/(?:別用|不要用|不(?:可|能)套(?:用)?|不適用|不是用)(?:信用合作社|信合社|保險合作社)(?:的)?(?:規則|法規|規定|程序|門檻)/g,'').replace(/(?:不是|並非|不問|不談|而非|不屬於|非屬)(?:一般|普通)?(?:社區發展協會|協會|社會團體|一般社團|信用合作社|信合社|保險合作社)(?=$|[,，。；;:：、!?！？)）]|而是|是)/g,'');
 const hasMerger=/合併|併社|併另一(?:家|社)|併成(?:一|同)家|合成一家/.test(cleaned);
 const notMerger=/(?:不是|並非|不問|不談|而非|沒有|不辦|不要)(?:要|在|真的)?(?:合併|併社|合成一家)/.test(cleaned);
 if(notMerger)return null;
 const explicitCoop=/合作社|協同組合/.test(cleaned);
 const employment=/工作人員|員工|職工|職員|雇主|留用|年資|聘僱|資遣/.test(cleaned);
 const moveAssets=/設備|移轉|財產|資產|過戶|搬走|搬過去/.test(cleaned);
 const exit=/退社|退股|社員.{0,8}(?:不同意|反對)|(?:不同意|反對)(?:的)?社員/.test(cleaned)||(!/債主|債權人|貸款方/.test(cleaned)&&/不同意|反對/.test(cleaned));
 const correction=!!prior&&/^(?:補充|更正|其實|改成|是實到)/.test(t)&&/實到|出席|到場|同意|贊成/.test(t);
 const follow=prior?.kind&&/^(?:補充|那|更正|如果)/.test(t)&&t.length<140&&(/債權|異議|清償|擔保|公告|通知|登記|股金|員工|職員|工作人員|設備|搬走|移轉|退社|退股/.test(t)||correction)&&!/協會|公會|工會|社區|補助|改選|選票|除名/.test(cleaned);
 if(!explicitCoop&&!follow||!hasMerger&&!follow)return null;
 if(/協會|公會|工會|商業團體|工業團體|農會|漁會|股東會|行政區|縣市合併|銀行合併/.test(cleaned))return null;
 const isCredit=/信用合作社|信合社|保險合作社/.test(cleaned)||(!explicitCoop&&prior?.kind==='special');
 const tally=isCredit?{}:readTally(t,cleaned,prior,correction);
 const wrap=(kind,title,summary,steps,refs)=>({direct:true,category:kind==='special'?'信用或保險合作社｜合併':'一般合作社｜合併程序',title,summary,steps,refs,coopOrdinaryMergerContext:{kind,tally},questionState:{focus:kind==='ordinary'&&(employment||moveAssets||exit||t!==cleaned)?'cross-coop-ordinary-merger':'compound'}});
 if(isCredit)return wrap('special','信用或保險合作社合併，不能只看出席是否到齊','到齊只是出席達標，不代表同意通過。依金融機構合併法第10條，須有全體社員或社員代表四分之三以上出席，且出席者三分之二以上同意；另要依法向金融主管機關申請許可。',[['先確認是哪一類金融機構','如由社員代表大會決議，須將決議和合併契約應記載事項以書面通知非社員代表的社員，或依法公告，留至少三十日供書面異議。異議社員達三分之一以上，原決議失效。另核對合併契約和第12條許可文件。']],[{title:'金融機構合併法第10、12條',source:finance}]);
 const low=/(?:到|出席|來)(?:了|的|剛好|只有|才|大約|不到|僅)?(?:三分之二|一半|半數)|(?:一半|半數)(?:人)?同意/.test(cleaned);
 const {total:ns,present:as,yes:ys}=tally;
 let result='';
 if(ns>0&&Number.isInteger(as)&&as<=ns){
  const minA=Math.ceil(ns*3/4);
  if(as<minA)result='這一社全體'+ns+'人需至少'+minA+'人出席，實到'+as+'人，不足合併的出席門檻'+(Number.isInteger(ys)&&ys<=as?'，就算有'+ys+'票同意也不能通過':'')+'。';
  else if(Number.isInteger(ys)&&ys<=as){
   const minY=Math.ceil(as*2/3);
   result='這一社全體'+ns+'人需至少'+minA+'人出席，實到'+as+'人已達門檻；出席者至少需'+minY+'人同意，實得'+ys+'票。'+(ys>=minY?'這一社兩項門檻均有達到，另一社仍須獨立核對。':'同意票不足，不能當作合併通過。');
  }else if(ys==null){
   result='這一社全體'+ns+'人需至少'+minA+'人出席，實到'+as+'人已達門檻；這個出席人數至少需'+Math.ceil(as*2/3)+'票同意。請再核對實際同意票數。';
  }
 }else if(ns>0&&as==null){
  result='這一社全體'+ns+'人至少要'+Math.ceil(ns*3/4)+'人實際出席才能成會。'+(Number.isInteger(ys)?'目前只知道'+ys+'票同意，還不能判斷是否通過。':'')+'請先確認當時實際有幾人出席，不把應到人數當成實到。';
 }
 if(!result&&low&&ns==null)result='依您提供的人數，只有約三分之二出席、或只有半數同意，都不夠；不要當作已通過。';
 const objected=/異議/.test(cleaned)&&/不(?:曾|再)?清償|沒(?:有)?清償|未還|沒還|沒(?:有)?提供擔保|未提供擔保|沒(?:有)?擔保/.test(cleaned);
 const offered=/願意|打算|準備/.test(cleaned)&&/相當(?:的)?擔保/.test(cleaned);
 const missed=/沒(?:有)?收到|未收到|漏通知|沒(?:有)?通知|未通知|要另外通知|沒(?:有)?一個個通知|只公告/.test(cleaned);
 return wrap('ordinary','一般合作社合併：各社先過門檻，再處理債權人與登記',
 (missed?'':result)+(objected&&offered?'只有願意提供，還不等於已提供相當擔保；在期限內有異議時，須實際清償或提供相當擔保，且依法個別通知及公告，才不會因這些缺失而不能對抗債權人。':objected?'債權人在指定期限內提出異議，若未清償、也未提供相當擔保，不能以合併對抗該債權人；不能把他當成已同意。':missed?'有沒有提出異議，都不能省略依法通知各債權人和公告。供應商未收到時，先核對個別通知、公告與送達證明，不能只靠登記補足。':follow&&!explicitCoop&&exit?'不同意合併不等於當天生效退社。可以提出退社申請，但要依有效章程、書面預告及營業年度認定。':'兩家是分開表決，不是把人數或票數合在一起。')+((employment||moveAssets)?'程序還沒弄清楚前，不要先移走設備或擅自換雇主。':'')+(missed?result:'') ,
 [['每一社各自核對兩個門檻','依合作社法第55條，各社社員大會應有全體社員四分之三以上出席，並有出席社員三分之二以上同意。這是合併的特別門檻，不是普通議案過半。若未達，不依這次表決辦合併登記。'],
 ['分別通知各債權人、另行公告','第59條：為合併時應在一個月內分別通知各債權人並公告，指定至少一個月可提出異議。留好清冊和送達、公告證明。未完成法定通知及公告，或對在期限內提出異議者未清償也未給相當擔保，不能以合併對抗債權人；這不等於直接宣告整個合併無效。'],
 ['依合併型態向主管機關辦登記','第58條規定一個月內申請：留下來的社辦變更，消滅的社辦解散，另成立新社辦設立。通知、異議和登記是不同要求，不先假定要等異議期完才能送登記；有待釐清的通知或異議，應即帶紀錄問主管機關如何依法辦理。'],
 ...(employment||moveAssets?[['正式議決前先盤點，不先交割','可以先盤點設備、擬承接方案並確認合約、所有權、補助或擔保限制；不要因為打算合併就先搬設備或更換雇主。'+(employment?'人員部分須另查實際雇主、契約及適用勞動規定。若符合《勞動基準法》第20條的改組或轉讓，留用者的年資由新雇主承認；未留用者按法定程序處理，不是社員大會一過就轉任。':'')]]:[]),
 ...(exit?[['不同意合併，不等於當天退社或退股','有退社意願，依合作社法第27條及有效章程確認書面預告和營業年度終了時點；一般須三個月前書面提出，章程得依法延長。第30條另定股金依章程及適用財產基準核算，不以投反對票代替退社申請。若章程或主管機關就合併另有可適用程序，應先核實。']]:[]),
 ['先整理兩社股金、債務與交接文件','對帳列財產、存款、應收應付及每位社員股金，保留議事與表決紀錄，釐清擬議承接方案。章程、合併型態及程序未確認前，不逕退股、移轉財產或宣布理監事自動延任。']],
 [{title:exit?'合作社法第27、30、55、58、59條':'合作社法第55、58、59條',source:standard},...(employment?[{title:'勞動基準法第20條（勞動部）',source:work}]:[])]);
}
root.verifiedCoopOrdinaryMerger=route;
function routeSpokenTally(q){
 const t=norm(q);
 if(!/(?:普通|一般)合作社/.test(t)||!/合成一家|併成一家|併入另一(?:家|社)/.test(t)||!/債權人|債主|登記/.test(t)||!/\d+(?:個|位|名|人)?社員/.test(t)||!/\d+(?:個|位|名|票|人)點頭/.test(t)||/清算人|改問|新問題|另一方面/.test(t))return null;
 return route(q);
}
root.verifiedCoopMergerSpokenTally=routeSpokenTally;

if(typeof module==='object'&&module.exports)module.exports={route,routeSpokenTally};
})(typeof window==='object'?window:{});
