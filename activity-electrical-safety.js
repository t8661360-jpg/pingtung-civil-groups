(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const power=ref('台電：落地電線不要靠近，通報1911','https://service.taipower.com.tw/branch/d108/xmdoc/cont?sid=0Q297474220723433352&xsmsid=0M242581318524475655');
const rescue=ref('健保署：觸電須先排除電源危害','https://www.nhi.gov.tw/ch/cp-2783-1eb08-2951-1.html');
const dispatch=ref('消防署：119電話引導急救及AED','https://www.nfa.gov.tw/cht/index.php?article_id=21400&code=list&flag=detail&ids=1468');
const prevention=ref('職安署：電氣作業安全與漏電保護','https://www.osha.gov.tw/48110/48417/48419/155371/');
const liveSteps=[
 ['別接觸：請其他人也退開','不要去拉傷者、碰任何疑似帶電的電線或設備，或踩進附近積水。能安全操作的人才可以從安全位置切斷電源；不確定就等消防或電力專業人員，別冒險過去找開關。不要自行移動落地電線。'],
 ['先從安全處求救，不等場主或找AED','打119，告知地點、出入口、疑似電線還有電、積水及傷者人數、在安全距離可看見的狀況。有人可從安全位置阻止接近並引導救援，不要為了靠近查看呼吸而走進危險區。'],
 ['確認現場沒有觸電危險後才靠近急救','確定安全後再依119指示查看反應與呼吸；沒有正常呼吸時，按接線員指示做CPR及使用AED。旁人可沿安全路線取AED，但不要延誤報案或跑進危險區。'],
 ['暫停使用、不要自行復電','在風險排除前不要重開場地或啟用受潮設備。依消防等現場人員的管制及指示，讓場館與合格電氣人員查明並排除問題；沒有固定等多久就能恢復。']
];
const prep=['先做安全檢查，不可靠告示代替','場館與合格電氣人員確認電源、用電設備的防雨與漏電保護、乾燥隔離，以及人員可安全通行的動線。淋濕、泡水或有疑慮設備先停用，不測插或自行維修。下雨積水又無法隔離或無人確認安全，就移場、變更活動或取消用電。'];
const cfg={direct:true,category:'場所安全｜觸電及落地電線',questionState:{focus:'cross-electrical-safety'}};
function answer(question){
 const raw=String(question??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>820)return null;
 const pick=s.match(/[；;]櫃檯電氣確認:(wire|wet|plan)$/)?.[1];
 const shock=/觸電|感電|碰到.{0,6}漏電.{0,6}(?:插座|電源|電線|電器)|被.{0,10}電到|(?:電線|插座|電器|電源).{0,7}電到/.test(s);
 const wire=/(?:電線|電纜).{0,8}(?:落地|斷落|掉在地上|掉落|掉下來|垂下|斷掉)|(?:落地|掉落|垂下).{0,3}(?:電線|電纜)/.test(s);
 const wet=/(?:延長線|插頭|插座|電線|電纜|電器|電源|用電|接電|配電).{0,20}(?:泡水|積水|潮濕|進水|淋雨|受潮|漏電)|(?:積水|泡水|進水).{0,18}(?:延長線|電器|插座|電源)/.test(s);
 const energised=/(?:電線|插座|電源|延長線).{0,8}(?:還通電|還有電|帶電)|(?:尚|還)未斷電|沒斷電/.test(s);
 if(!(pick||shock||wire||wet||energised))return null;
 // A lease negotiation or a denial does not by itself report a live electrical incident.
 const negated=/(?:不(?:是|曾)|並非|沒有|從未|尚未)(?:現在|目前|已經|剛剛|真的|有|人|發生|發生過){0,5}(?:觸電|感電|被電到)(?:的?事故|事件)?/g;
 const activeText=s.replace(negated,'');
 const liveEvidence=/倒地|倒下|叫不醒|沒反應|沒有呼吸|正在冒煙|冒火|起火|手還抓|落地電線|還有電|尚未斷電|沒斷電|(?:現在|剛剛|剛才|現場).{0,14}(?:觸電|被電到|漏電|在漏電|電線.{0,5}斷落)|(?:有人|志工|小孩|長輩|工作人員).{0,7}(?:觸電|被電到)/.test(activeText);
 const rentalTalk=/租[約金]|房東|承租|租(?:了|期)?[一二兩三四五六七八九十0-9]+年/.test(s)&&/簽約|口頭|書面|押金|抵租|抵房租|誰修|誰負責|誰付|催修|檢修/.test(s);
 if(!pick&&rentalTalk&&!liveEvidence&&!wire&&!energised)return null;

 if(!pick&&shock&&!wire&&!wet&&!energised&&/職災保險|保險(?:費|保單|申請)|法規條號|收據|報名|投保|醫療費理賠/.test(s)&&!/現在|剛發生|倒地|叫不醒|手還抓/.test(s))return null;
 const unclear=/先讓我選|先給我選|不知道.{0,5}(?:哪種|哪一種)|三種說法/.test(s);
 const hypothetical=/演練|演習|教材|萬一|如果|明天|下週|預防|事先|事前|規劃/.test(s.replace(/不是(?:在)?(?:演練|演習)/g,''));
 const denied=(activeText!==s||/沒有(?:人)?(?:被電|受傷)|沒(?:有)?人碰到/.test(s))&&!liveEvidence;
 const down=/倒地|倒下|倒在|叫不醒|沒反應|不(?:知道|確定).{0,9}呼吸|沒有呼吸/.test(s);
 const actual=/剛發生|剛剛|現在.{0,8}(?:要|該|有人|現場)|突然.{0,12}(?:被|倒)|人.{0,8}還抓住|手還抓住|碰到.{0,6}倒地/.test(s);
 const ended=/(?:已(?:經)?送醫|救護人員已接手|昨天|上個月|去年).{0,35}(?:復電|重開|保險|理賠|核銷|補助)|(?:復電|重開|保險|理賠|核銷|補助).{0,20}(?:已(?:經)?送醫|救護人員已接手)/.test(s);
 if(!pick&&ended&&!actual&&!/仍在|還在|現在有人/.test(s)){
  if(!/復電|重開/.test(s))return null;
  return {...cfg,title:'傷者已送醫：先讓專業人員檢查，再恢復用電',summary:'不要自行復電或試插受潮設備。讓場館和合格電氣人員查明原因、排除危害，再依現場消防及管理指示決定是否重開；沒有固定時間。',steps:[liveSteps[3]],refs:[prevention,rescue]};
 }
 const immediate=(shock&&!down&&actual||down&&(shock||wet||wire||energised))&&!denied&&!unclear&&(!hypothetical||actual&&!/如果|萬一|假設/.test(s));
 if(immediate)return {...cfg,title:'有人疑似觸電：別靠近或碰人，從安全處打119',summary:'從安全處立刻打119，告知有人可能觸電、附近是否還帶電或有積水。沒確認安全，不要拉人、碰線或踏入積水；不用等場主或AED才報案。',steps:liveSteps,refs:[rescue,dispatch,power]};
 if(!pick&&unclear)return {...cfg,title:'先不要靠近疑似帶電區，再確認是哪種情況',summary:'任何人受傷、起火或有迫切人身危險，先從安全處打119，不等選單。沒有人受傷時，也不要碰落地電線或受潮設備。',steps:[],refs:[rescue,power],questionState:{focus:'cross-electrical-clarify'},choiceHeading:'你現在看到的是哪種情況？',choices:[['wire','戶外電線掉落，沒有人受傷'],['wet','場地設備或延長線進水，沒有人受傷'],['plan','現場沒事故，只是準備或演練']].map(([key,label])=>({label,question:raw+'；櫃檯電氣確認:'+key}))};
 if(pick==='plan'||!pick&&hypothetical)return {...cfg,title:'雨天戶外接電：先確定場地和設備安全',summary:'這是準備或演練，不是已有人觸電。積水、淋濕器材和跨出入口的用電線路都先停用或避開，沒有合格人員確認前不要啟用。',steps:[prep,['萬一真有人觸電','從安全處先打119，勿碰傷者或導線，現場確認安全後才按119指示急救。']],refs:[prevention,rescue,dispatch]};
 if(pick==='wire'||!pick&&wire)return {...cfg,title:'戶外電線掉落：不要靠近或跨越，通報台電1911',summary:'保持距離，不要碰、跨過或自己移動電線，請旁人從安全距離改道。疑似戶外供電線，從安全處打台電1911並說明位置；若有人受傷、起火或有急迫危險，先打119。',steps:[['不要假設電線沒電','即使沒有火花也不要靠近，避免踏入附近積水；如果不確定是誰的線，不要自己鑑別或試電。']],refs:[power,rescue]};
 if(pick==='wet'||wet||energised)return {...cfg,title:'延長線或設備受潮：先隔離、不要碰或自行復電',summary:'讓大家從安全處繞開，不要碰泡水線路、插拔插頭或進積水。請場館與合格人員從安全處處理和檢查，確認安全前不要復電。有人可能被電到、倒下或現場起火時，從安全處先打119。',steps:[prep],refs:[prevention,rescue]};
 if(shock&&!denied)return {...cfg,title:'疑似有人觸電：先確保現場安全、從安全處打119',summary:'如果是剛發生或傷者仍在現場，從安全處打119，不要接觸傷者、導線或積水。確定現場安全後才依119指示急救。',steps:liveSteps,refs:[rescue,dispatch]};
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedActivityElectricalSafety=answer;
})(typeof window!=='undefined'?window:globalThis);
