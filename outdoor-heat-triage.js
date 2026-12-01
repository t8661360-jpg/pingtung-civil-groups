(function(root){
'use strict';
const refs=[
 {title:'國民健康署｜熱傷害的緊急處置',source:'https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=577&pid=10751&sid=7548'},
 {title:'中央健康保險署｜熱衰竭與中暑',source:'https://www.nhi.gov.tw/ch/cp-2778-ae885-2951-1.html'},
 {title:'職業安全衛生署｜高氣溫作業熱危害預防指引',source:'https://www.osha.gov.tw/48110/48713/48735/60221/post'},
 {title:'志願服務法第10、16條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050131'}
];
const labels={plan:'活動還沒開始，先做高溫預防',mild:'有人頭暈或噁心，意識清楚',urgent:'有人昏倒、叫不醒或意識不清'};
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>520)return null;
 const pick=t.match(/^櫃檯高溫安全確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const choice=/能先選|可先選|給我選|能不能選|不確定要選|分不清|要選哪/.test(t);
 const activity=/活動|闖關|志工|清理|掃街|工作|作業|工讀生|協會|社團|園遊會|運動會|場地|打掃/.test(t);
 const strongHeat=/中暑|熱衰竭|熱傷害|熱危害|熱昏|熱到|曬到|高溫|酷熱|天氣.{0,3}熱|太陽.{0,4}大/.test(t);
 const anyHeat=strongHeat||/很熱|太熱|曝曬|暴曬|烈日|大太陽|炎熱|燥熱/.test(t);
 const previous=p&&/^(?:更正|補充|其實|那|所以|剛才|剛剛)/.test(t);
 const pre=/尚未開始|還沒開始|還沒辦|活動前|事前預防|下週|明天|預防|演練|籌備|怎麼安排/.test(t);
 const noIncident=/不是有人不舒服|沒有(?:人|真的)(?:不舒服|中暑|昏倒|倒下|不省人事)|只是.{0,8}演練|不是現在|沒有實際發生/.test(t);
 const reduced=t.replace(/(?:沒有|並無|並未|未出現|不是|沒有真的|沒有任何人|沒有人)(?:真的|出現)?(?:神智混亂|意識不清|昏倒|昏迷|倒下|叫不醒|抽搐|不省人事)/g,'');
 const severe=/昏倒|昏迷|當場倒下|叫不太醒|叫不醒|失去意識|沒反應|神智混亂|神志混亂|意識(?:不清|模糊|異常|混亂)|不省人事|抽搐|不能正常呼吸/.test(reduced);
 const mild=/頭暈|頭痛|噁心|想吐|痙攣|不適|不舒服|快暈|虛弱|冒冷汗/.test(reduced);
 const shortHelp=/(?:中暑|熱衰竭).{0,20}(?:急救|救護車|119|打電話|打給誰|求救|送醫|怎麼辦|怎麼處理)|(?:急救|救護|119|怎麼處理).{0,20}(?:中暑|熱衰竭)/.test(reduced);
 const handled=/(?:已經|已|剛)(?:送醫|到醫院|就醫|由救護員接手)|急救教材|寫教案/.test(t)&&!/又.{0,12}(?:昏倒|意識|叫不醒)|現在.{0,12}(?:昏倒|意識|叫不醒)/.test(reduced);
 const activeHeatHelp=shortHelp&&!handled&&!noIncident&&!pre;
 const immediate=/現在|現場|正在|剛剛|突然|工作人員昏倒|有人昏倒|熱到昏倒/.test(reduced);
 const scopedEmergency=activity&&severe&&immediate&&/戶外|119/.test(t);
 const heatKnown=anyHeat||Boolean(p?.heatKnown&&(previous||pick));
 const food=/吃完|餐後|同餐|共餐|食品中毒|便當後|過敏原|花生過敏/.test(t);
 if(!pick&&(handled||food&&!strongHeat))return null;
 /* 第285輪：問醫藥費、保險、誰負責（事後的錢與責任），不是現場高溫分流，交給志工受傷的直接答案 */
 if(!pick&&/(醫藥費|醫療費|醫藥錢|看醫生|醫院費|看病錢|急診費|掛號費|理賠|誰出|誰付|誰負責)/.test(t)&&!immediate&&!activeHeatHelp&&!previous)return null;
 if(!pick&&!(activeHeatHelp||(strongHeat&&(activity||severe||mild||pre))||(anyHeat&&activity)||scopedEmergency||(previous&&(pre||severe||mild))||(choice&&/活動前預防|高溫/.test(t)&&/意識|頭暈/.test(t))))return null;
 const kind=pick||(choice&&!/目前有人昏倒|剛剛昏倒|已經昏倒|現在叫不醒/.test(t)?'unknown':(activeHeatHelp||severe&&!noIncident&&(!pre||immediate))?'urgent':pre||noIncident?'plan':mild?'mild':'unknown');
 const title={urgent:activeHeatHelp&&!severe?'疑似中暑需要急救：先打119':heatKnown?'高溫活動有人意識不清：先打119':'現場有人意識不清：先打119',mild:'高溫下頭暈、噁心：先停止活動、移到陰涼處',plan:'高溫活動開始前：調整時段、安排休息和急救',unknown:'先確認是活動前預防，還是現場有人不舒服'}[kind];
 const summary={
 urgent:activeHeatHelp&&!severe?'疑似中暑或熱衰竭、需要緊急救護，立刻打119。先說位置、意識和呼吸狀況，按接線員指示；若意識不清或無法吞嚥，不要灌水或餵食。':'有人昏倒、叫不醒或意識混亂，立刻打119。不等填表、問保險或量到特定溫度。不要灌水或餵食。',
 mild:'先停止這個人的工作或活動，移到陰涼通風處降溫，安排同伴留意。不要等保險，也不要讓他硬撐回場。',
 plan:'這是事先預防，不是目前有人受傷。先評估改到較涼時段、移到室內或延期，再備妥遮蔭、飲水、休息及緊急分工。',
 unknown:'若現在有人昏倒、叫不醒或意識混亂，直接打119，不用等選完。其餘請選最接近的情況。'
 }[kind];
 const steps=[];
 if(kind==='urgent')steps.push(['一人打119，一人中止這一區活動並照看','報清楚地點、意識與呼吸狀況，遵照接線員指示。若沒有正常呼吸，依接線員指示急救。'+(heatKnown?'在安全可行時移離熱源、鬆開多餘衣物、搧風或以涼水擦拭幫忙降溫；不為降溫而延誤救護。':'原因不確定，不要自行認定中暑，也不要任意搬動疑似受傷的人。')+'另有頭暈者也先停止活動，交由其他人照看。']);
 if(kind==='mild')steps.push(['只在完全清醒、能正常吞嚥時小口補水','如果意識改變、昏倒、呼吸異常，立刻打119，不要灌水。症狀持續不改善或加劇請儘速求醫；若疑似熱衰竭或中暑，打119求助。']);
 if(kind==='plan')steps.push(['把預防與救護分開排班','避開最熱時段，增加休息與輪替，設遮蔭通風的休息點並供應飲水；安排同伴觀察、指定通報人及救護車引導人。若出現意識異常先打119，不等保險程序。']);
 if(kind!=='unknown'&&(heatKnown||kind==='plan'))steps.push(['救護優先；事後按身分處理','受僱工讀生與工作人員，雇主應依職安規範和官方指引評估高溫熱危害及防護，事後再按事故情形確認職災通報及給付。屬志願服務法的志工由運用單位注意服務安全、依法辦理意外事故保險；參與民眾則查其活動保單。只記必要的時間、地點、現場狀況和處置，不公開姓名與病況。']);
 return {direct:true,category:'團體活動｜高溫安全',title,summary,steps,refs,questionState:{focus:'cross-outdoor-heat'},outdoorHeatContext:{kind,heatKnown},...(!pick&&kind==='unknown'?{choiceHeading:'請選現在的狀況',choices:Object.entries(labels).map(([key,label])=>({label,question:'櫃檯高溫安全確認:'+key}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedOutdoorHeatTriage=route;
})(typeof window==='object'?window:globalThis);
