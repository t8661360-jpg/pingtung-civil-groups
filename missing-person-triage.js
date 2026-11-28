(function(root){
'use strict';
const refs=[
 {title:'警政署｜失蹤人口查尋作業要點第3至9點',source:'https://ou3.npa.gov.tw/law/Law/LawDetailAll/F1000200'},
 {title:'警政署｜家人走失如何報案',source:'https://www.npa.gov.tw/ch/app/data/view?id=1980&module=wg040&serno=01a8ea4d-1a55-49a2-bbe2-3a9b771fbbd4'},
 {title:'消防署｜水域事故救命與119',source:'https://www.nfa.gov.tw/pro/index.php?code=list&ids=484'},
 {title:'衛福部臺南醫院｜失智長者迷途協助及防走失',source:'https://tnhosp.mohw.gov.tw/page.asp?mainid=193D0A47-69BA-441B-9AF3-37E8E490103C'},
 {title:'屏東縣政府｜愛心手環（鍊）申請',source:'https://www.gov.tw/News_Content_2_607352'}
];
const labels={missing:'人現在找不到，要通報協尋',found:'人已找到，但聯絡不到家屬',plan:'還沒發生，只想先做預防'};
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>580)return null;
 const pick=t.match(/^櫃檯協尋安全確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const minor=/兒童|小孩|孩子|幼童|未成年/.test(t);
 const elder=/長輩|長者|老人|老翁|老婦|阿公|阿嬤|阿姨|失智|失憶|記憶障礙/.test(t);
 const travel=/旅客|乘客|遊覽車|車站|活動|志工|同團|團員|據點|遊客/.test(t);
 const personal=/失蹤|走失|走丟|走散|迷途|迷路|找不到(?:了|人|家人|同行)|(?:點名|集合).{0,16}少一人/.test(t);
 const item=/手機|鑰匙|存摺|印章|印鑑|皮包|錢包|遺失物|物品|圖記/.test(t);
 const maybeFound=/人在服務台|待在服務台|人已經找到|人已找到|我們找到他|已在現場|遇到.{0,12}(?:迷途|迷路)|說不出(?:地址|家住哪)|不知道自己住哪/.test(t);
 const already=/已經找到|人已找到|人在服務台|待在服務台|已在現場|剛找到|找到了.{0,9}(?:但|還|人已)/.test(t);
 const follow=p&&/^(?:先更正|更正|補充|剛才|剛剛|那|所以|其實)/.test(t)&&/家屬.{0,8}(?:聯絡不上|不接|到了|接走)|報案|撤尋|協尋|手環|手鍊|人在現場|事前預防|走失|失蹤|找到他/.test(t);
 const prevention=/只是.{0,8}預防|不是現在|沒辦活動|活動還沒辦|手冊|流程|演練|事前|下次|愛心手[環鍊鏈]|避免.{0,10}走失/.test(t);
 const actual=/現在.{0,13}(?:找不到|失蹤|走丟|不見)|已經不見|剛剛.{0,16}(?:不見|走丟|走失)|有人說看到.{0,8}跌倒|目擊.{0,8}(?:落水|跌落)/.test(t);
 const none=/沒有(?:人|真的|實際)(?:走失|失蹤|走丟)|不是現在.{0,6}(?:走失|失蹤)|不是有人走失|只是.{0,6}演練/.test(t);
 const choice=/能先選|給我選|要怎麼選|先分.{0,8}選|能不能.{0,8}選|不確定要選/.test(t);
 const danger=/落水|掉到水裡|受困|重傷|沒有正常呼吸|叫不醒|失去意識|(?:水邊|水域).{0,35}(?:跌倒|跌落)|(?:跌倒|跌落).{0,25}(?:水邊|水域)/.test(t);
 const station=/旅客|乘客/.test(t)&&/車站|月台|捷運站|高鐵站/.test(t)&&!elder&&!actual&&!danger;
 const proposed=/怎麼做|怎麼辦|要不要|順序|要先|怎麼分|先做|如何/.test(t);
 if(!pick&&minor&&!elder&&!follow)return null;
 if(!pick&&!follow&&!(elder&&(personal||maybeFound||/愛心手[環鍊鏈]|防走失/.test(t)))&&!(travel&&personal&&!item&&(/家人|長幼|同團|少一人|同行者/.test(t)||station))&&!(choice&&personal&&/找到|預防|家屬/.test(t)))return null;
 const k=pick||(choice&&!actual&&!danger?'index':!none&&already?'found':none?'plan':station?'station':!none&&danger&&(personal||maybeFound||follow)?'danger':maybeFound?'found':prevention&&!actual&&(!personal||/手冊|演練|事前|只是.{0,8}預防/.test(t))?'plan':personal?'missing':follow&&p?.kind&&!['index','station','danger'].includes(p.kind)?p.kind:proposed?'index':'plan');
 const title={danger:'有人走失又可能受傷：立即通報110及119',missing:'人現在走失：不用等24小時，先打110',found:'人在安全處但聯絡不到家人：請警方協助',plan:'先做防走失安排：點名、陪伴與緊急分工',station:'車站和家人走散：先找站務，有風險就聯絡110',index:'先分現在找不到人、已找到，或只是預防'}[k];
 const summary={danger:'可能落水、受困或重傷，立即打119，向接線人說明位置及目擊情形。另請一人打110通報走失、聯絡家屬。不用等24小時，也不要自行下水或冒險找人。',missing:'現在找不到人，請立即打110或向派出所求助，不用等24小時。別等家屬接通或找到證件才通知警方。若有落水、受困或重傷，另外立即打119。',found:'在安全處陪伴，簡單詢問要不要幫忙、能否聯絡家人。若身分或去處無法確認，打110請警方協助；若有急症、明顯重傷或意識不清，先打119。',plan:'這是事前準備：先訂每段點名、陪伴與交接方式，分派誰留守、誰打110或119、誰聯絡家屬。',station:'若只是短暫走散、雙方能自主行動且沒有急迫風險，可先在約定地點等並請站務協助；若找不到、有人易迷路或有失蹤疑慮，立即打110。有受困或傷病急症打119。',index:'如果現在找不到人而有安全疑慮，先打110；有目擊落水、受困或重傷先打119。不用等選完才求助。'}[k];
 const steps=[];
 if(k==='missing'||k==='danger')steps.push(['把線索先交警方，家屬可以同步聯絡','告知最後出現時間、確切地點、方向、衣著、當時狀況及需要照護的風險，備好近期照片。請同伴留守並記錄新線索，請場地方保存相關時段影像，交警方依法處理。協會或志工可以先提供緊急線索；正式報案身分或例外由警方確認。'],['沒有必要不要公開資料，找到後通知原受理警方','不要先把身分證、電話、病史或監視器畫面放上網。是否需要公開協尋先和警方及家屬確認，只提供必要資訊。找到後先看是否須緊急救護並通知原受理警方辦理撤尋；更新、撤除自己轉貼的協尋訊息，避免繼續傳播。1966 是長照資源，115 也不能取代 110 或 119。']);
 if(k==='found')steps.push(['溫和陪同，不自行載到未確認的地址','詢問稱呼、家屬聯絡方式或是否有識別手環，避免信任未核實的接領者，不任意拘束或公開個資；需辨識或核對交接時請警方協助。若已經報案，聯絡原受理警方確認撤尋及後續。']);
 if(k==='plan'||k==='danger'&&prevention)steps.push(['活動前做好點名與聯絡，手環是辨識輔助','安排固定同行伙伴與每段移動點名，安全地保存必要的緊急聯絡資料。設籍屏東且符合縣府防走失資格，可向社會處詢問愛心手環（鍊）；手環不取代陪同、點名或警消通報。']);
 if(k==='station')steps.push(['先把地點和時間說清楚','告知站名、入口或月台、最後看到的時間與衣著。別自行下軌道；若警方已受理且家人找到，請通知原受理單位。']);
 return {direct:true,category:'團體活動｜長輩走失及緊急協尋',title,summary,steps,refs,questionState:{focus:'cross-missing-person'},missingPersonContext:{kind:k},...(!pick&&k==='index'?{choiceHeading:'請選現在的狀況',choices:Object.entries(labels).map(([key,label])=>({label,question:'櫃檯協尋安全確認:'+key}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedMissingPersonTriage=route;
})(typeof window==='object'?window:globalThis);
