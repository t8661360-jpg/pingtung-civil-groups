(function(root){
'use strict';
const refs=[
 {title:'身心障礙者權益保障法第57、60、61條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050046'},
 {title:'屏東縣｜手語翻譯與同步聽打服務窗口',source:'https://www.sped.ptc.edu.tw/web/board/item/845'},
 {title:'屏東縣身心障礙福利服務中心｜服務資訊',source:'https://disabled.org.tw/aboutus/service.php'},
 {title:'國家人權委員會｜合理調整參考指引',source:'https://nhrc.cy.gov.tw/cp.aspx?n=9889'}
];
const labels={entrance:'現在進不去，需要無障礙動線',dog:'合格輔助犬被拒絕或被加收費用',language:'活動前安排手語、聽打或可讀資料'};
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>550)return null;
 const pick=t.match(/^櫃檯活動近用確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const event=/活動|講座|課程|共餐|聚會|會議|展覽|場館|場地|場所|公所|參加/.test(t);
 const access=/輪椅|無障礙|坡道|進不去|樓梯|階梯|無電梯|電梯壞/.test(t);
 const step=/進不去|樓梯|階梯|坡道|動線|入口|電梯|換場|抬上去/.test(t);
 const dog=/導盲犬|導聾犬|肢體輔助犬|合格.{0,9}輔助犬|輔助犬.{0,9}(?:被拒|進場|拒絕)/.test(t);
 const entry=/陪同|進場|進出|出入|進.{0,7}場地|入內|被拒|拒絕|費|禁寵|場館/.test(t);
 const lang=/手語|同步聽打|聽打員|即時字幕|可讀資料|電子講義|點字/.test(t);
 const people=/身障|障礙|視障|看不見|聽障|聽語|輔具|輪椅/.test(t);
 const follow=p&&/^(?:剛才|剛剛|更正|補充|那|所以|其實)/.test(t)&&/輔助犬|導盲犬|階梯|手語|字幕|可讀資料|聽打|同意搬抬|替代入口/.test(t);
 const choice=/能.{0,5}選|讓我選|先選|不清楚是|不確定是/.test(t);
 const askActual=/已到|到場|現場已|現在.{0,6}進不去/.test(t);
 const unrelated=/勞工|工作場所|職場|面試/.test(t)&&!event;
 if(!pick&&(unrelated||!(follow||dog&&(entry||event)||event&&((access&&step)&&(people||/無障礙|坡道/.test(t))||lang&&(/申請|安排|需要|要求|提供/.test(t)||people))||choice&&dog&&lang)))return null;
 const k=pick||(choice&&!askActual?'index':dog&&(entry||follow)?'dog':lang&&access&&step?'mixed':lang?'language':access?'entrance':p?.kind||'index');
 const title={index:'先確認是進不去、輔助犬受阻，還是需要溝通支援',entrance:'現場進不去：先協調安全的無障礙動線',dog:'合格輔助犬進入公共場所：不得拒絕或加收費用',language:'先問需要手語、聽打、字幕或可讀資料',mixed:'場地與聽讀支援分開處理，不要直接拒絕'}[k];
 const summary={index:'三種情況的處理窗口不同。若人在現場進不去，可先請主辦與場館提供安全替代路線或空間。',entrance:'不用只等縣府發文。主辦先和本人及場館管理人確認可走的安全入口、電梯或無障礙空間；現場沒有可用方案時，和本人協調換場或其他能實際參與的方式。',dog:'依身心障礙者權益保障法第60條，合格導盲犬、導聾犬、肢體輔助犬陪同使用者出入適用的公共或營業場所時，不得以禁寵為由拒絕、加條件或多收清潔費。',language:'先問本人需要哪種溝通方式，再和場地方或服務窗口確認。手語、同步聽打、字幕及可讀電子講義不是同一項服務，不能替對方直接決定。',mixed:'先問視障者可用的電子資料格式、聽障者需要手語或同步聽打，再與場館核對無障礙入口。協會借場地或活動收費，都不應成為直接拒絕的理由。'}[k];
 const steps=[];
 if(k==='entrance'||k==='mixed'||k==='dog'&&access&&step)steps.push(['當下協助，由主辦和場館先處理','請現場管理人一起查看入口、坡道或電梯及廁所。未經本人同意，不搬抬人或輪椅，不讓人走危險路徑。'],['長期設施由權責單位處理','公共建築物及活動場所的無障礙設施，依身心障礙者權益保障法第57條與目的事業規格；先向所有人或管理機關反映，屬公所管理的場地可先找公所場館窗口，未解再請縣府依場館用途確認主管機關。特殊情況的替代改善須由權責機關核定，並非主辦自行認定免做。']);
 if(k==='dog')steps.push(['合格輔助犬不是一般寵物','先確認是法律保障的合格犬及適用場所，訓練人員執行訓練帶同合規幼犬亦有保障。請場地負責人依規定處理；具體被拒可記錄時間地點、理由及收費情形，向場所主管機關或縣府身障福利窗口反映，不在群組公開證件。不要任意觸摸、餵食或干擾。']);
 if(k==='language'||k==='mixed'||k==='dog'&&lang)steps.push(['找屏東手語與同步聽打窗口','屏東縣委託的手語翻譯暨同步聽打窗口是屏東縣聲暉聽障協進會，08-7372174。先說活動性質、日期、地點與需求；能否使用公費或適用活動類型由窗口確認，不保證收費講座皆免費。可同時提供經本人確認能使用的電子講義、字幕或其他替代方式。']);
 return {direct:true,category:'團體活動｜無障礙參與',title,summary,steps,refs,questionState:{focus:'cross-activity-accessibility'},accessActivityContext:{kind:k},...(!pick&&k==='index'?{choiceHeading:'請選目前需要哪一種協助',choices:Object.entries(labels).map(([id,label])=>({label,question:'櫃檯活動近用確認:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedActivityAccessibility=route;
})(typeof window==='object'?window:globalThis);
