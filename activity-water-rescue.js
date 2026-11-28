(function(root){
'use strict';
const source=(title,source)=>({title,source});
const rescue=source('消防署：戲水救溺、岸上求助及119','https://www.nfa.gov.tw/cht/index.php?article_id=12297&code=list&flag=detail&ids=1468');
const coast=source('海巡署：海域或岸際遇險可打118','https://www.cga.gov.tw/GipOpen/wSite/fp?ctNode=8195&mp=9996%2F&xItem=168842');
const dispatch=source('消防署：119電話引導急救','https://www.nfa.gov.tw/cht/index.php?article_id=21400&code=list&flag=detail&ids=1468');
const swimming=source('運動部：救溺及戲水防溺守則','https://www.sports.gov.tw/News_Content/309/7511');
const firstAid=['安全救起後：把意識與呼吸告訴119','未送醫、剛救上岸請打119，告訴接線員是否有反應、是否正常呼吸。不正常或叫不醒，開擴音並按指示做急救；如有旁人可請人取可以立刻拿到的AED，依派遣員與設備語音。溺水時的呼吸急救由119指導，不要自行倒掛或壓肚子排水，也不要因人醒了就自行判斷不用就醫。'];
const location=['報位置：不用等有人去找場地主管','告知水域名稱、附近地標、出入口或可取得的座標、落水人數、最後看見位置、是否仍在水裡。可安排旁人在安全入口引導救援。海域或岸際可直接打海巡118；已接通119或118，依接線員指示，不要為了改打另一支延誤。'];
const surface=['還在水裡：岸上呼救，不冒險下水','立刻大聲呼救，同時通知現場救生員並打119。自己保持安全距離，手邊有救生圈或可漂浮物就從安全岸上拋給對方，沒有合適設備就等專業救援。不要為摸到對方走入深水、急流或離岸海域。'];
const planning=['活動前：先問管理單位，不把救生員與保險混成同一件事','確認水域可否開放及管理機關、天氣與水況、現場救生人員、救生器材與撤退路線，排定報案和引導工作。不同水域、活動和保單的規定不同，不自行承諾有保險就能辦或一定理賠；向場地管理人及保險人核對。'];
const cfg={direct:true,category:'團體活動｜水域安全及救援',questionState:{focus:'compound'}};
function answer(question){
 const raw=String(question??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>600||/船艦保險|動物溺水|狗(?:狗)?溺水|貓(?:咪)?溺水/.test(s))return null;
 if(/(?:手機|皮夾|相機|物品)(?:掉進|掉入|掉|落入|落|進)(?:水|海|河|池)/.test(s)&&!/(?:有人|小孩|孩子|民眾|志工|長輩).{0,6}(?:溺水|落海|落水)/.test(s))return null;
 const pick=s.match(/[;；]櫃檯水域確認:(wet|ashore|plan)$/)?.[1];
 const basic=/溺水|救溺|防溺|落海|掉進(?:水裡|海裡|泳池|河裡)|落水|在水裡(?:沉下去|起不來)|(?:人|孩子|孩童|民眾|志工|長輩).{0,5}被(?:海浪|水流|離岸流|溪水|河水|溪流|水|浪).{0,9}(?:捲|沖|帶)走|游泳.{0,10}(?:沉下去|沒浮上來)/.test(s);
 if(!basic&&!pick)return null;
 const done=/已.{0,9}(?:送醫|送到醫院|救護人員接手|救護車載走)|(?:人在|已在)(?:醫院|急診)/.test(s)&&!/還沒|尚未|還沒有人|沒有送醫/.test(s);
 const ashore=/救(?:起|上岸|到岸)|拉(?:起|上岸)|(?:已|剛)(?:經|被)?(?:上岸|救起)|抬上岸|在岸上|離開水面/.test(s);
 const nonperson=/車子落水|車輛落水|落水的物品|貨物落水/.test(s)&&!/有人|受困|人員|駕駛|乘客/.test(s);
 if(nonperson)return null;
 const hypothetical=/演練|課程|教材|訓練|演習|事前|預防|防溺宣導|活動.{0,8}(?:計畫|準備)|如果|萬一|假設|還沒(有)?發生|沒有人(?:真的)?(?:溺水|落水)|並沒有(?:人)?溺水/.test(s);
 const current=/現在.{0,13}(?:有人|小孩|小朋友|溺水|落海|落水|救起|沉下去)|(?:剛剛|剛才|剛|突然).{0,12}(?:落海|溺水|落水|救上岸|拉上岸|掉進水)|(?:發現|看到|看見).{0,8}(?:人|孩子|孩童).{0,7}(?:溺水|落水|落海)|(?:^|[，。；,.])(?:現場)?有人(?:真的)?(?:溺水|落水|落海)|(?:人|孩子|民眾|志工|長輩).{0,6}被(?:溪水|河水|水流|海浪|離岸流|水|浪).{0,5}(?:捲|沖|帶)走|還在水裡|還沒游回來|快沉下去/.test(s)&&!/如果現在|萬一現在|假設現在|沒有(?:人)?(?:真的)?(?:溺水|落水)|不是現在/.test(s);
 const health=/叫不醒|沒有正常呼吸|無反應|呼吸困難|昏迷|一直咳|喘不過氣/.test(s);
 const directAsk=/先打|該打|要打|找誰|誰救|怎麼救|要不要叫救護|報警|119|118/.test(s);
 const planningAsk=/活動保險|公共意外|場地借用|規劃|裝備|辦課|注意事項|場地許可|事後|報銷|通知家長|通報紀錄/.test(s);
 const live=pick==='wet'||pick==='ashore'||!done&&(current||!hypothetical&&(ashore||health||directAsk&&!planningAsk));
 if(live){
  const land=pick==='ashore'||!pick&&ashore;
  return {...cfg,title:land?'溺水剛救上岸：先打119，照指示急救':'有人溺水或落海：立即打119，海域可打118',
   summary:land?'先打119，告訴接線員位置、是否有反應及是否正常呼吸。不要等待社區或活動承辦回覆。':'立即撥打119並叫現場救生員；海域或岸際也可撥海巡118。不要冒險下水，不要等救生員回覆才報案。',
   steps:land?[firstAid,location]:[surface,location,firstAid],refs:[rescue,coast,dispatch]};
 }
 if(done)return {...cfg,title:'溺水者已由救護接手：後續依救護人員及醫療團隊',summary:'既然已送醫，先由醫療團隊評估，協會不要自行判斷無事或代轉病情。',steps:[['依需要做活動紀錄','主辦可保留救援與時間的必要紀錄，按活動計畫、場地約定及保險要求，私下聯繫對應單位。如有新危急症狀，直接求助現場醫療人員或打119。不要公開傷者姓名、醫療資料或影片。']],refs:[rescue,dispatch]};
 if(pick==='plan'||hypothetical||planningAsk)return {...cfg,title:'先安排水域安全與救援；這不是現場溺水',summary:'如果真的有人溺水，先打119，海域或岸際可打118。事前不要用出險或活動保險替代現場救援安排。',steps:[planning,location],refs:[rescue,coast,swimming]};
 return {...cfg,title:'如果正在溺水，先打119；若是規劃可選情境',summary:'先不等選單：現場溺水立即打119，海域或岸際可打118。不要自行冒險下水。',steps:[],refs:[rescue,coast],questionState:{focus:'clarify'},choiceHeading:'目前是哪種情況？',choices:[['wet','人還在水裡或失去蹤影'],['ashore','剛救上岸，還沒送醫'],['plan','只是活動規劃或演練']].map(([k,label])=>({label,question:raw+'；櫃檯水域確認:'+k}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedActivityWaterRescue=answer;
})(typeof window!=='undefined'?window:globalThis);
