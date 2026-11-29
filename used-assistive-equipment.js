(function(root){
'use strict';
const refs=[
{title:'屏東縣輔具資源中心：輔具回收、清潔、檢修與媒合',source:'https://www.ptat-sbptclinic.com.tw/web/serviceInfo/6'},
{title:'食藥署：無償贈送醫療器材及原包裝標示',source:'https://www.fda.gov.tw/tc/faqContent.aspx?id=1083&pn=9'},
{title:'醫療器材管理法第11、13、15條：租賃與維修等業務',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0030106'},
{title:'公益勸募條例第5至7、16條：主體、許可與收據',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'},
{title:'個人資料保護法第5、19、20條：必要範圍與合法依據',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'}];
const labels={private:'家裡閒置，自有輔具要捐',restricted:'原本是補助買的或借來的',defect:'輔具缺件、故障或不確定能否使用'};
const stop=['先停用並分開待檢，不直接送借','沒有煞車、缺零件或無法升降等，先標示停用、隔離，別讓受助者試用。請屏東縣輔具資源中心確認是否受理及後續媒合；由有資格的人員評估、檢修及確認安全，不能用外觀或志工自行試用當作合格。不能再利用時，由原所有人或管理機關確認如何處置。'];
const owner=['先查所有權、原核定及移轉限制','把民眾確實自有、原補助購買、政府或機構借用分開。核對原核定函、品項或財產標籤、借用文件、使用年限、當時付款及是否要繳回或先獲准；原補助或出借單位未確認前，不逕收作可自由轉送的捐物，不自行改列報廢。'];
const hand=['每一件分開留存，交接與公開不相同','保留實際收受日、來源、品名、數量、可查識別資料、原有標示、功能狀態、檢修與交付／退還簽收。待確認件與已確認可交付件分開登記；未轉出不要記作已送。對外用件數、類型或無法識別個人的成果，不把收到輔具者的姓名、地址、聯絡方式、病況或可辨識照片公開給捐贈人。'];
const lawful=['主動募集、無償贈送與經營維修是三回事','向不特定大眾為公益募集物資，發文前先按公益勸募條例核對法定主體、許可與收據；對方主動捐贈是不同程序。食藥署對已核發許可證或登錄且包裝標示未變更的無償贈送有說明，不能推成任何故障二手器材都可交付。若擬經營醫療器材出租或維修，先由衛生主管機關確認品項、業務樣態及資格；不能以收費名目或免費與否直接推定許可。'];
function answer(q,p){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>850||/^(?:換一題|換題|換個問題|另問|新題)/.test(s))return null;
 if(/119|CPR|叫不醒|失去意識|沒有呼吸|大量出血|疑似骨折|很喘|正在.{0,8}(?:車禍|跌倒)|現在.{0,9}(?:摔倒|摔下|跌倒|無法移動)|發生車禍|撞傷/.test(s))return null;
 const pick=s.match(/;櫃檯輔具確認:(private|restricted|defect)$/)?.[1];
 const item=/輔具|輪椅|電動床|氣墊床|便盆椅|助行器|電動代步車/.test(s);
 const issue=/捐|送給|借|回收|再利用|媒合|入庫|轉出|報廢/.test(s);
 const index=/先選|給選項|不確定|不知道是/.test(s)&&/閒置|補助|壞了|故障/.test(s);
 const group=/協會|社團|人民團體|社區|物資中心/.test(s);
 const restricted=/原補助|補助.{0,8}(?:買|購|標籤)|政府.{0,8}(?:購置|財產)|向.{0,10}借|借來|出借單位/.test(s);
 const defect=/沒有煞車|煞車壞|沒煞車|不能升降|無法升降|缺腳踏|故障|壞了|不能用|缺件/.test(s.replace(/(?:沒有|並無|確認無|沒有任何)(?:故障|缺件)/g,""));
 const following=!!p&&/^(?:更正|補充|不是|那|其實)/.test(s)&&item&&(issue||restricted||defect);
 if(!pick&&!(item&&issue&&(group||following||defect||restricted)||item&&index))return null;
 if(!pick&&/我要申請補助|哪裡可以申請輪椅|個人想申請輪椅/.test(s)&&!/收到|我要捐|我們.{0,8}協會/.test(s))return null;
 const k=pick||(index?'index':defect?'defect':restricted?'restricted':'private');
 const title={index:'二手輔具：先分私有、受補助或故障',private:'私人閒置輔具：先確認狀態，再找資源中心媒合',restricted:'補助或借用輔具：先查原核定，不自行轉送',defect:'故障或缺件的二手輔具：先停用，不直接送借'}[k];
 const summary={index:'可先選目前最接近的情況；如果有故障，先停用；若來源還不清楚，先不要移轉。',private:'證明是捐贈人自有後，先聯絡屏東縣輔具資源中心核對是否受理；收到不等於可立即轉送。',restricted:'補助取得或借來的，不等於可以自由捐走。找原補助承辦或出借單位核對所有權及條件，未確認不得先轉送。',defect:'沒煞車、缺零件或電動床不能升降，先標示停用，不直接交給下一位使用者。請屏東縣輔具資源中心確認能否回收、檢修及媒合。'}[k];
 const steps=k==='index'?[stop,owner]:k==='restricted'?[owner,stop,hand,lawful]:[stop,owner,hand,lawful];
 return {direct:true,category:'二手輔具｜停用、來源與交接',title,summary,steps,refs,questionState:{focus:'cross-used-assistive-equipment'},usedEquipmentContext:true,...(k==='index'?{choiceHeading:'這件輔具現在屬哪一種？',choices:Object.entries(labels).map(([id,label])=>({label,question:raw+'；櫃檯輔具確認:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=answer;else root.verifiedUsedAssistiveEquipment=answer;
})(typeof window==='object'?window:globalThis);
