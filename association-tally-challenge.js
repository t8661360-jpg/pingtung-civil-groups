(function(root){
'use strict';
const law=n=>({title:'人民團體選舉罷免辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno='+n});
const after=/(?:結果|票數|當選結果)(?:已經|已|也|都)?(?:經)?(?:宣布|公布|公告)|(?:選完|開完票|會後).{0,16}(?:才發現|才知道|要不要|能不能|異議)|(?:第?[一二三四五六七八九十\d]+天).{0,8}(?:才|發現)/;
const tally=/(?:唱票|開票|計票|點票|算票).{0,9}(?:錯|漏|不對)|(?:少算|漏算|誤算|多算|計漏|算少).{0,15}(?:票|一張)|(?:票數|選票).{0,10}(?:被漏|少算|算錯)/;
const noCast=/(?:根本|原本|當天|那天|其實|我).{0,8}(?:沒|沒有|未)(?:有)?投(?:到|票|那一票)?/;
const remedy=/異議|質疑|要向誰|提給誰|跟誰反映|到哪裡提|需要書面|要不要書面|提.{0,4}出|申訴|向誰.{0,6}(?:提|說)|最多幾天|幾天內|補投|重新投.{0,4}一票/;
function route(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>290||/信用合作社|合作社|工會|工商公會|商業同業公會|工業同業公會|職業公會|社區管委會|公寓大廈|候選人兼|公職選舉|黨內|股東會|通訊選舉|電子投票|電子選舉|罷免|會議紀錄怎麼寫|大會通知/.test(q))return null;
 const carry=/^(?:更正|補充|再問|還是同|那如果)/.test(q)&&prior?.association;
 if(!/(?:一般|普通)協會|一般社會團體|一般社團/.test(q)&&!carry)return null;
 if(!/選舉|改選|開票|唱票|點票|投票|投的|投到|補投/.test(q)||!remedy.test(q))return null;
 const missing=noCast.test(q)&&!/不是.{0,10}(?:根本)?沒(?:有)?投/.test(q);
 const later=after.test(q),present=/當場|現場|會場|我當天投|我那天投|我有出席|當天在場|當天投的/.test(q);
 const absent=/(?:我|本人|選舉人).{0,8}(?:沒有出席|沒出席|不在場|未出席)/.test(q);
 if(!tally.test(q)&&!(missing&&/補投|重新投|異議/.test(q)))return null;
 const steps=[];
 if(missing)steps.push(['當天沒投的票不能事後補進去','結果已公告或投票已截止，不能在群組補投，或補填成當天的原投票。提出選務異議是請求依證據查核程序，並不增加一張不存在的選票。若是合法投票被漏計，才另外釐清原票、開票紀錄及證明。']);
 else steps.push(['保留原投票及唱票紀錄，不自行改票','先記下選舉名稱、宣布日期、爭議票數、當時看到的過程與可核對的證據。請將當場異議及處理經過據實記錄；不要自行拆動已封存的票件，不倒填紀錄或補投。']);
 if(absent)steps.push(['未出席不直接套用出席者的異議期限','第25條程序適用出席參加選舉的會員或會員代表。未出席者請先向團體核對選舉方式及適用章程和其他救濟，不自行把15日當成必然適用。']);
 else steps.push(['出席者：當場提出，或於結果宣布日起十五日內書面提出','尚在會場，可向會議主席或主持人當場提出。結果宣布後，可自宣布之日起十五日內以書面向該協會提出，不是以向縣府或群組留言取代。協會收到異議書後，應於十五日內查明並書面回覆；若仍有爭議，得依法向法院提起訴訟。']);
 const summary=missing?'當時沒投，不能事後在群組補投。選舉異議和補一張票是兩回事。':absent?'你未出席，先不要套用出席者的十五日書面異議程序。':later?'當天有出席參加選舉者，可從結果宣布日起十五日內，以書面向該協會提出異議，不自己補投。':present?'開票當場可向會議主席或主持人提出，要求如實記錄，不自行加票或重投。':'先確認你是否出席參加選舉；出席者可當場向主席或主持人提出，或在結果宣布日起十五日內書面向團體提出。';
 return {direct:true,guarded:true,title:'協會選舉唱票或計票異議',category:'一般協會｜選務異議，不是會後補投',summary,steps,refs:[law(25),law(26)],questionState:{focus:'compound'},associationTallyContext:{association:true}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}root.verifiedAssociationTallyChallenge=route;
})(typeof window!=='undefined'?window:globalThis);
