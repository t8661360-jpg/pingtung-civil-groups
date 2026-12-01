(function(root){
'use strict';
const law=(n,p,a)=>({title:n,url:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?flno='+a+'&pcode='+p});
const normalize=q=>String(q||'').normalize('NFKC').replace(/\s/g,'');
function speaking(q,prior){
 const t=normalize(q);
 const pick=t.match(/^會議發言團體確認:(association|other)$/);
 if(pick&&prior?.unknown){
  if(pick[1]==='association')return speaking('一般協會會員大會：'+prior.original,null);
  return {direct:true,category:'大會發言｜確認團體',title:'請先確認團體類型',summary:'不同團體的章程、議事規則及可採的程序可能不同。請補充團體類型和會議名稱；在此之前，先保存會議通知、議程及您曾提出的書面或當場異議，不把一般協會的規則套用到其他團體。',actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-association-meeting-speaking'}};
 }
 const org=/(?:一般|普通)?(?:協會|社團法人|社會團體)/.test(t);
 if(/(?:合作社|工業會|同業公會|職業公會|工會|公寓大廈|管委會|股東會|村民大會)/.test(t)||/不是(?:一般|普通)?(?:協會|社會團體)/.test(t))return null;
 const reset=/(?:換個?(?:新問題|問題|題|新案|案)|另一個(?:問題|新問題|案)|新的問題)/.test(t);
 const meeting=/(?:會員(?:代表)?大會|會員代表會議)/.test(t);
 const observer=/(?:旁聽|不是代表|非會員代表)/.test(t)&&/會員代表(?:大會|會議)/.test(t);
 const biased=/(?:不讓|不給|不准|不許|拒絕).{0,10}(?:發言|說話|講話|開口)|(?:只准|只讓|只給).{0,26}(?:發言|說話|講話)|被(?:噤聲|消音|封口)|主席.{0,12}不給.{0,4}講/.test(t);
 if(!org&&biased&&/理事長|主席/.test(t)&&/大會/.test(t)&&/會員/.test(t)&&!/選票|當選|選舉罷免/.test(t)){
  return {direct:true,category:'大會發言｜先確認團體',title:'先分清是因為立場被阻止，還是主席依議事規則維持秩序',summary:'如果您是有資格出席的人，先確認主席限制發言的理由。可要求說明依據，並請紀錄人員留下您對程序的異議。是否違規，以及會後怎麼處理，要看團體類型、章程和發生的情況。',choiceHeading:'請選擇團體類型',choices:[{label:'一般協會或社會團體',question:'會議發言團體確認:association'},{label:'其他團體或不確定',question:'會議發言團體確認:other'}],meetingSpeakingContext:{unknown:true,original:q},questionState:{focus:'cross-association-meeting-speaking'}};
 }
 const offTopic=/(?:離題|超出議題|無關的事|無關議案|偏離議題|講到別的)/.test(t);
 const restriction=/(?:發言|講回原案|叫我停|制止|打斷|請我停止|發言時間|書面意見)/.test(t);
 const update=/(?:更正|改一下|補充|其實|剛才|那我|那如果|法人登記|沒有封殺|書面意見|記錄|紀錄|只能找法院)/.test(t);
 const follow=prior&&!prior.unknown&&!reset&&(!org||/^(?:更正|改一下|補充|其實|剛才|那)/.test(t))&&update&&!/(?:理事會|監事會|理監事會)(?:議|開會)|選舉罷免|候選資格|選票|開戶|報稅/.test(t)&&/(?:發言|制止|原案|書面意見|當場.{0,8}(?:異議|反對)|(?:法院)?法人登記|補記)/.test(t);
 if(!(org&&meeting&&(biased||(offTopic&&restriction)||(observer&&/發言|表決|投票|動議/.test(t))))&&!follow)return null;
 // A clear correction about an unrelated agenda or meeting must not inherit this case.
 if(/(?:不是|不問|不談)[^，,。；;]{0,4}(?:發言權|主席發言|會員大會)/.test(t))return null;
 const isObserver=observer||!!(follow&&!meeting&&prior.observer&&!/我是(?:正式)?會員代表/.test(t));
 const leftAgenda=offTopic&&restriction&&!/(?:沒有|並未|不是|未曾)(?:離題|講到無關)/.test(t);
 const rulesNeg=/(?:沒有|沒|未|並未|尚未|沒有決議|未決議|不確定有無)(?:正式|決議)?(?:採用|採納|使用|依循|用)會議規範/.test(t);
 const rules=rulesNeg?false:(/(?:決議|正式|明確|已|是)?(?:採用|採納|使用|依循)會議規範/.test(t)?true:(follow?prior.rules:false));
 let legal=follow?prior.legal:null;
 if(/(?:是否|有沒有|有無|是不是).{0,14}(?:法人登記|登記為社團法人)|法人登記.{0,8}(?:不確定|不清楚)|不確定.{0,12}法人登記/.test(t))legal=null;
 else if(/(?:還沒|沒有|未辦|沒辦|尚未).{0,6}(?:辦理|完成|法院)?法人登記|只(?:有)?立案/.test(t))legal=false;
 else if(/(?:已|早就|有辦).{0,7}(?:法院)?法人登記|已登記(?:為)?社團法人|我們是社團法人/.test(t))legal=true;
 const steps=[];
 steps.push(['先看本會採用的規則',rules?'若本會沒有自訂議事規則，且已決議採用內政部《會議規範》，就按該規範辦理；仍須核對本會章程。':'先查章程和本會議事規則。沒有自訂議事規則時，須確認團體是否曾決議採用內政部《會議規範》；不能只因是協會就當然適用。']);
 if(isObserver) steps.push(['旁聽和代表出席不同','先核對會議辦法與您的出席資格。單純旁聽不等於可以正式動議或表決；若想提供意見，可請主席依規則同意發言，或先遞交書面意見。']);
 else if(leftAgenda) steps.push(['可以請求回到原議案，而不是要無限發言','因離題依規則被制止，不等於主席排除反對意見。請說明接下來要回應哪個議案，依順序、時間再請求發言。若適用《會議規範》，可依第29條把發言要點以書面交主席；不代表必須把全文逐字列進紀錄。']);
 else steps.push(['當場提出具體異議','例如：「我想就這個議案說明反對理由，請主席說明不讓我發言的規則，並請紀錄人員記下我的異議與主席回應。」請用簡短書面補充，保留副本。正常、對所有人一體適用的議程、發言順序及時間限制，不等於因立場拒絕發言。']);
 steps.push(['會後向協會查閱、提出更正','會員或會員代表可依會務輔導辦法第12條，向協會查閱依法留存的會議紀錄和決議。若紀錄漏掉程序異議，可以書面提出會議日期、議案、當時經過，請協會依章程或議事規則核對處理；不能保證事後補作等同當場異議，也不等於可自行修改原件。']);
 if(!isObserver&&!leftAgenda){
  steps.push(['涉及違反法令或章程時',legal===false?'如果目前只有向主管機關立案，不能直接把社團法人的救濟規則當成這個案件的確定答案。保留通知、議程、決議和異議資料，先利用團體程序；必要時向原主管機關反映或儘速向法律專業人員確認。':(legal===true?'已經法院登記為社團法人：':'先確認是否已經法院登記為社團法人。若是，')+'如總會的召集程序或決議方法違反法令或章程，會員得依《民法》第56條，在決議後三個月內向法院請求撤銷；有出席的人須曾當場對該程序或方法表示異議。決議內容違反法令或章程是另一問題。可另向原主管機關反映，但不要把反映當成向法院提出，也不要等回函才確認期限。']);
 }
 return {category:'一般協會｜大會發言與程序異議',direct:true,title:isObserver?'旁聽會員代表大會，不等同代表出席':leftAgenda?'主席依規則制止離題，可以再請求就原案發言':'主席若只准支持者發言，先核對議事規則並留下異議',summary:isObserver?'發言、動議和投票要分開看：先確認是有資格的會員代表，還是只以旁聽身分到場。':leftAgenda?'處理的是這段話有沒有離題，不是您能不能表達反對。可依規則請求回到原議案，或提交發言要點。':'如果具出席資格的會員要就議案發言，主席僅因反對立場而不准，可能有程序問題，但不表示決議當然無效。',steps,refs:[{title:'內政部台內團字第1060070687號：章程及議事規則',url:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256736'},{title:'會議規範第16、17、24、26至29條：主席及發言',url:'https://www.tccc.gov.tw/pic/DocSimple/15613981720018%282%29.pdf#page=8'},law('人民團體會務輔導辦法第12條：紀錄查閱','D0020094',12),...(!isObserver&&!leftAgenda?[law('民法第56條：社團法人總會決議爭議','B0000001',56),law('人民團體法第58條：主管機關依法處理','D0050091',58)]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-association-meeting-speaking'},meetingSpeakingContext:{observer:isObserver,rules,legal}};
}
if(typeof module!=='undefined'&&module.exports)module.exports=speaking;
else root.verifiedAssociationMeetingSpeaking=speaking;
})(typeof window!=='undefined'?window:globalThis);
