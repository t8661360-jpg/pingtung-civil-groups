(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const gov=ref('國民健康署：長者防跌妙招手冊','https://health99.hpa.gov.tw/media/public/pdf/21746.pdf');
const ntuh=ref('臺大醫院：長者跌倒時的處理原則','https://epaper.ntuh.gov.tw/health/202501/health_2.html');
const em=ref('臺灣全民安全指引：傷患處理、119與AED','https://prepare.mnd.gov.tw/casualty-care-procedures');
const refs=[gov,ntuh,em];
const config={direct:true,category:'活動安全｜長輩跌倒',questionState:{focus:'cross-older-adult-fall'},refs,headInjuryContext:{kind:'general-fall'}};
const assess=['現在先確認安全、反應和正常呼吸','先請旁人清空周圍、陪在旁邊，輕聲叫長輩，不要搖晃。若沒有反應、呼吸不正常或不確定，立即打119，照接線員指示急救，請旁人取AED。不要為了保險或等家屬而延誤。'];
const injury=['有重傷警訊就打119，不要硬扶或搬動','若長輩叫不醒、呼吸異常、大量出血、劇痛、懷疑骨折、無法起身，或疑似頭、頸、背、髖部重傷，請打119。不要拉手、抱上輪椅或硬讓長輩試走。遇有立即危險或需要急救時依119指示處理。'];
const report=['跟119說地點和目前情況','告知地址、樓層、出入口，長輩怎麼跌、能否正常回應和呼吸、哪裡痛、是否有流血及已知用藥。請一人留在旁邊，另一人引導救護人員。'];
const records=['醫護接手後，才處理紀錄與保險','記下時間、地點、所見情形、當場處置及交接；依團體既有流程聯繫家屬，並向保險公司核對保單範圍、通知期限與文件。不要把姓名、照片或病歷貼在群組，也不要先承諾理賠。'];
const prevent=['先處理現場風險','請場館和主辦確認原因，先隔離濕滑、障礙或損壞處，排除風險後再開放。活動前安排通報、照看、引導三種分工。'];
function run(q,prev){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>700||/^(?:另問|換題|換一題|換個問題|新題)/.test(s))return null;
 const pick=s.match(/[;；]櫃檯長輩跌倒確認:(onsite|after|plan)$/)?.[1];
 const old=/長輩|老人家|高齡者|長者|阿公|阿嬤|阿媽|銀髮|獨居老人/.test(s);
 const event=/活動|社區|共餐|據點|課程|教室|樂齡|會場|走廊|樓梯/.test(s);
 const t=s.replace(/(?:不是|沒有|沒|並非)(?:真的|正在|有人|發生)?(?:有人)?(?:跌倒|摔倒|滑倒|跌了一跤|摔一跤)/g,'');
 const wheelchairFall=/輪椅.{0,8}(?:翻倒|側翻|傾倒)|從輪椅.{0,5}(?:跌|摔|掉)下/.test(t)&&!/(?:不是|沒有|並未).{0,5}(?:翻倒|側翻|跌下|摔下)/.test(t);
 const fell=/跌倒|摔倒|滑倒|絆倒|跌(?:了)?一跤|摔(?:了)?一跤|跌了一下|摔了一下/.test(t);
 const urgent=/叫不(?:太)?醒|很難叫醒|昏迷|沒有反應|沒反應|沒(?:有)?正常呼吸|呼吸不(?:正常|順)|呼吸異常|血一直流|血流不止|大量出血|劇痛|痛到|痛得|骨折|變形|站不起來|起不來|爬不起來|痛.{0,6}(?:走不了|動不了)|不敢動|不能動|(?:突然|先)(?:昏倒|失去意識)/.test(t.replace(/(?:沒有|沒|未)(?:昏迷|劇痛|骨折|出血|意識不清)/g,''));
 const handled=/(?:已(?:經)?|剛)(?:由救護車)?(?:送醫|送到醫院|在急診|由醫護接手)|醫護(?:人員)?已(?:經)?接手/.test(t);
 const newDanger=/(?:現在|回家後|出院後).{0,14}(?:突然|再次|又|仍).{0,6}(?:叫不醒|昏倒|沒反應|呼吸不順|站不起來|劇痛)/.test(t);
 const planning=/(?:防跌|防止跌倒).{0,9}(?:訓練|演練|演習|準備)|(?:演練|演習|訓練).{0,9}(?:跌倒|防跌)|(?:假設|萬一|如果|預防|尚未發生).{0,20}(?:跌倒|滑倒|摔倒)/.test(t)&&!/不是(?:在)?(?:演練|演習|訓練)/.test(s);
 const actual=/^(?:剛剛|現在)|正在|今天.{0,10}(?:跌倒|滑倒|摔倒)/.test(t)&&!/如果|萬一|演練|演習/.test(t);
 if(!pick&&wheelchairFall&&urgent&&!planning&&(!handled||newDanger)){
  const forPerson=x=>x.map(v=>v.replaceAll('長輩','傷者'));
  return {...config,category:'活動安全｜輪椅翻倒',title:'輪椅翻倒後叫不醒或有重傷警訊：先打119',summary:'立刻打119。先不要自行把傷者拉起來或搬回輪椅；照接線員指示確認反應和呼吸並急救。',steps:[assess,injury,report,records].map(forPerson)};
 }
 const follow=prev?.kind==='general-fall'&&/^(?:那|更正|補充|其實|已經|已送醫)/.test(s)&&(urgent||handled||/清醒|站得起來|擦傷|撞頭|保險/.test(s));
 const coverageOnly=/保險|投保|保單|保費/.test(t)&&!/了|已|剛|有人|怎麼辦|如何處理|急救|受傷/.test(t);
 if(!pick&&!actual&&coverageOnly)return null;
 if(!pick&&!(old&&(fell||planning)||event&&fell&&urgent||follow))return null;
 if(pick==='after'||!pick&&handled&&!newDanger)return {...config,title:'長輩已送醫：補事故紀錄，再確認保險',summary:'醫護已接手，先依醫療指示。接下來由主辦保存事故紀錄、清除現場風險，依正式管道核對保險，不用就同一件事重打119。',steps:[records,prevent]};
 if(pick==='plan'||!pick&&planning&&!actual)return {...config,title:'長輩防跌：先檢查場地，再演練分工',summary:'沒有實際傷者，先把地面、光線、扶手和動線整理好，演練誰負責通報、陪同及引導，演習不實際撥打119或拉扶他人。',steps:[prevent,['把需要照顧的情況放進流程','事先確認無障礙出入口、救護動線和AED位置，安排熟悉急救的人員。真有跌倒時先確認反應和呼吸，不急著扶起。']]};
 if(!pick&&urgent)return {...config,title:'長輩跌倒後有重傷警訊：先打119',summary:'先打119求助，不要扶長輩站起、試走或自行搬動。有人能幫忙，就請一人打電話、一人留在長輩旁邊，照接線員指示。',steps:[assess,injury,report,records]};
 if(pick==='onsite'||actual||follow)return {...config,title:'長輩剛跌倒：先別急著扶起，確認人有沒有反應',summary:'先確保現場安全，再確認長輩清醒、呼吸是否正常，有沒有大量出血、劇痛或無法起身。有這些警訊就打119，不要硬扶站起。',steps:[assess,injury,['若清醒且看起來沒有急症','先留人陪同，不逼長輩起身或繼續活動；若持續疼痛、頭暈、活動變差或不確定傷勢，請醫療人員評估。'],report,records]};
 return {...config,title:'長輩活動中跌倒：先確認安全和傷勢',summary:'如果人還在現場，先不要急著扶起。確認長輩有反應、呼吸正常；若叫不醒、呼吸異常、劇痛、大量出血或站不起來，打119。',steps:[injury],choiceHeading:'現在是哪一種情況？',choices:[['onsite','人在現場，還沒送醫'],['after','已送醫，想知道怎麼處理後續'],['plan','沒有事故，只想預防或演練']].map(([k,label])=>({label,question:raw+'；櫃檯長輩跌倒確認:'+k}))};
}
if(typeof module==='object'&&module.exports)module.exports=run;
else root.verifiedOlderAdultActivityFall=run;
})(typeof window==='object'?window:globalThis);
