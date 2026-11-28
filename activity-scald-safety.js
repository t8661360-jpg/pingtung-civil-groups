(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const hpa=ref('國健署：兒童燒燙傷防護及急救','https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=5020&pid=20457');
const cool=ref('國健署：局部沖水、黏衣和避免幼童低體溫','https://mammy.hpa.gov.tw/Home/NewsKBContent/3634?type=01');
const urgentRef=ref('臺北榮總：臉部燒燙傷與呼吸警訊','https://ihealth.vghtpe.gov.tw/media/345?sectioninfo=5095495');
const pt=ref('衛福部屏東醫院：灼燙傷與水泡照護','https://netreg.pntn.mohw.gov.tw/he/81%E7%81%BC%E7%87%99%E5%82%B7%E4%B9%8B%E6%B3%A8%E6%84%8F%E4%BA%8B%E9%A0%85.pdf');
const first=['先離開熱源，用乾淨的流動涼水沖患部','安全可行就立刻開始局部沖水，不使用冰塊、冰水、牙膏、藥膏或偏方。其他沒受傷的部位注意保暖。幼童或較大面積不要全身浸泡，不要為了沖滿時間延誤求救或送醫。'];
const protect=['不要撕黏住的衣物或弄破水泡','沖水時可移除沒有黏住的衣物或附近首飾；黏在傷口就不要硬扯。用乾淨、不黏的敷料鬆鬆覆蓋，不能用力包扎；臉頸勿遮住口鼻。'];
const urgent=['傷在臉頸、範圍大或呼吸異常時先求援','請人立刻打119，說明地址、年齡、燙到的部位與範圍、能否正常呼吸和有沒有反應。盡快就醫，不用等家長、主辦人、急救箱或課程結束。'];
const small=['小範圍也要觀察傷勢有沒有加重','沖水後保護傷處。手部起水泡、疼痛加重、麻木、影響活動、傷口深或範圍不確定，請儘快請醫療人員評估。小屏無法隔空判斷傷口深度。'];
const cfg={direct:true,category:'場所安全｜熱水及熱物燙傷',questionState:{focus:'cross-scald-safety'}};
function answer(question){
 const raw=String(question??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>750)return null;
 const pick=s.match(/[；;]櫃檯熱燙確認:(small|urgent|plan)$/)?.[1];
 const hot=/燙傷|(?:熱湯|熱水|熱飲|熱油|蒸氣|熱粥).{0,16}(?:濺|潑|灑|燙)|燙到.{0,10}(?:臉|脖子|手|胸|身體)|(?:被|剛).{0,9}燙到/.test(s);
 if(!(pick||hot)||!pick&&/化學灼傷|強酸|強鹼|漏電|觸電|電擊|火災濃煙|火場/.test(s)&&!/實際被熱湯潑|同時被熱湯潑/.test(s))return null;
 const actual=/剛.{0,10}(?:被|燙|潑)|現在有人|已經.{0,6}燙到|起水泡|傷在.{0,8}(?:臉|脖子|胸)|黏在皮膚|衣服黏/.test(s)&&!/不是(?:現在)?有人真的?燙傷|沒有傷者|不是現在有傷者|如果|萬一|假設/.test(s);
 const serious=/臉|脖子|頸|胸|範圍大|大面積|整片|呼吸異常|無法呼吸|喘不過氣|叫不醒|意識不清|皮膚發白|焦黑/.test(s);
 const mixed=/另一位|另有一人|另一个|另一個|兩位/.test(s);
 const asks=/先分開|可以分|讓我選|先給我選|我想選|不確定.{0,7}(?:是哪|現在是)/.test(s);
 const prep=/演練|演習|排演|訓練|預防|事前|如果|萬一/.test(s.replace(/不是(?:在)?(?:演習|演練)/g,''));
 if(pick==='urgent'||!pick&&serious&&actual&&!asks)return {...cfg,title:'嚴重燙傷或傷到臉頸：先請人打119，同時局部沖水',summary:'先離開熱源，請人打119，不等家長或急救箱；在安全情況下同時用乾淨的流動涼水沖患部。不要敷冰、塗偏方或撕黏住的衣服。'+(mixed?'另一位小範圍傷者可分由旁人處理。':''),steps:[urgent,first,protect,...(mixed?[small]:[])],refs:[hpa,cool,urgentRef]};
 if(pick==='plan'||!pick&&prep&&!actual&&!asks)return {...cfg,title:'熱飲攤位燙傷演練：先準備涼水與求援分工',summary:'還沒有傷者時，先備可及的乾淨流動水和敷料，指定一人求援、另一人照顧傷者，不用在演練中真的打119。',steps:[['先分好誰負責','場地負責人維持通道、指定熟悉急救的人照護及另一人通知陪同者。兒童或嚴重傷者、臉頸與呼吸異常優先依緊急救護指示。'],first,protect,urgent],refs:[hpa,cool]};
 if(pick==='small'||!pick&&actual&&!serious&&!asks)return {...cfg,title:'熱湯燙傷：先用流動涼水沖，不要敷冰',summary:'先安全離開熱源，立即用乾淨的流動涼水沖患處，別敷冰或弄破水泡。若起泡、影響動作或傷勢不明，請醫療人員評估。',steps:[first,protect,small],refs:[hpa,cool,pt]};
 return {...cfg,title:'先冷卻患處；嚴重燙傷不用等選單',summary:'若傷到臉或頸、範圍大、呼吸或意識異常，先請人打119並依指示，不要為了點選延誤。不要冰敷、塗牙膏或撕黏衣。',steps:[],refs:[hpa,cool],questionState:{focus:'cross-scald-clarify'},choiceHeading:'目前最接近哪一種情況？',choices:[['small','小範圍燙傷，可以先局部沖水'],['urgent','臉頸、範圍大或呼吸有狀況'],['plan','沒有傷者，只準備演練']].map(([key,label])=>({label,question:raw+'；櫃檯熱燙確認:'+key}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedActivityScaldSafety=answer;
})(typeof window!=='undefined'?window:globalThis);
