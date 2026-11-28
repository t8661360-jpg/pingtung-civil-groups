(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const newer=ref('臺南市消防局：噎到時怎麼辦？依年齡與意識分流','https://119.tainan.gov.tw/News_Content.aspx?n=25539&s=7694722');
const methods=ref('桃園市消防局：新版異物梗塞處置','https://www.tyfd.gov.tw/cht/index.php?act=article&article_id=199&code=detail&ids=43');
const dispatch=ref('彰化縣消防局：119電話引導異物哽塞急救','https://ctrl.chcg.gov.tw/ch/newsdetail.aspx?bull_id=440857');
const medical=ref('臺北榮總：成人呼吸道異物哽塞之處置','https://ihealth.vghtpe.gov.tw/media/327');
const food=ref('臺大醫院：異物梗塞防範與醫療','https://health.ntuh.gov.tw/health/Ntuh_e_Net/eBook/no222/');
const mild=['還能用力咳、能發聲且呼吸還可以','鼓勵繼續用力咳嗽，不要拍背打斷有效咳嗽、餵水或把手指伸進嘴裡盲掏。不要讓人獨處，持續觀察；若咳嗽變弱、無法出聲或呼吸困難，立刻打119。無法判斷時也應立即求助。'];
const severe=['不能說話或咳不出來：打119、開擴音','立刻請旁人打119；只有一人時，自己打並開擴音。告知位置、年齡、是否清醒、能否呼吸或咳嗽，照派遣員指示急救。不等查網站、找主管或取AED。'];
const adult=['清醒成人與較大孩童','若確認是嚴重異物哽塞，依119指示實施急救。消防局新版指引是先背部拍擊，再腹部推壓；若患者懷孕或不適合腹部推壓，讓接線員指導適合的方式。'];
const infant=['一歲以下嬰兒不同，不做腹部推壓','嬰兒嚴重哽塞要依119指示處理，採拍背與胸部按壓，不可套用成人腹部推壓。不確定年齡或操作時，先告知接線員，不要照搬成人教材。'];
const unresponsive=['失去反應、沒有正常呼吸','告知119並依接線員指示開始心肺復甦術（CPR）；可由旁人取AED，不要因此延誤。看不見口中異物時不要用手指探找。'];
const cfg={direct:true,category:'場所安全｜異物哽塞與餐食',questionState:{focus:'cross-choking-safety'}};
function answer(question){
 const raw=String(question??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>750)return null;
 const pick=s.match(/[;；]櫃檯哽塞確認:(cough|severe|plan)$/)?.[1];
 const exact=/噎(?:到|住|著|死)|被.{0,8}噎|(?:異物|呼吸道|食物).{0,5}(?:哽塞|梗塞|堵住)|嗆到|哈姆立克|食物卡(?:在喉嚨|住)/.test(s);
 const eating=/吃(?:飯|東西|東東|食物|早餐|午餐|晚餐)|(?:用|供|備)餐|吞嚥/.test(s);
 const cough=/能(?:有力|用力)?咳|咳(?:得出|得很大聲)|還能(?:講話|說話|發聲)|有力.{0,3}咳/.test(s);
 const failure=/不能(?:講話|說話|發聲|出聲|咳嗽|呼吸)|(?:講|說)不出話|咳不出(?:來|聲)?|沒法(?:咳|說話|講話|出聲|呼吸)|無法(?:正常)?(?:講話|說話|發聲|出聲|咳嗽|呼吸)|完全不能呼吸|喘不過氣|嘴唇發紫|沒(?:有)?正常呼吸|叫不醒|失去意識/.test(s);
 const multiple=/另一位|另外一位|另一人|一個人.{0,20}另一個|兩個人/.test(s);
 const unclear=/我不確定|我分不清|可以先分|讓我選|給我選|分開說/.test(s)&&!/不是.{0,4}(?:不確定|分不清)/.test(s);
 const age=/一歲以下|1歲以下|未滿(?:一|1)歲|嬰兒|(?:[1-9]|1[01])個月(?:大)?/.test(s);
 const plan=/演練|演習|訓練|教學|課程設計|事先|預防|如果|假設|不是現在有人噎到/.test(s.replace(/不是(?:在)?(?:演練|演習)/g,''));
 const history=/以前.{0,8}(?:噎到|嗆到)|已(?:經)?送醫|醫療團隊已接手|已送到醫院/.test(s)&&/改備餐|備餐|調整食物|用餐安全|預防|餐食/.test(s)&&!/現在.{0,5}(?:還|又)|剛剛又/.test(s);
 const live=/剛剛|突然|正在吃|現在.{0,7}(?:有人|不能|噎)|有人.{0,8}噎/.test(s)&&!/如果|假設|不是現在有人噎到|沒有(?:人)?噎/.test(s);
 if(!pick&&/濃煙|煙霧|瓦斯|化學氣體/.test(s)&&!/噎到|噎住|異物哽塞|異物梗塞/.test(s)&&!eating)return null;
 if(!pick&&/不是噎到|沒有噎到|沒有食物卡住/.test(s)&&/過敏|蜂螫|中風|氣喘/.test(s))return null;
 if(!pick&&!(exact||eating&&failure&&(!/過敏|蜂螫/.test(s))||unclear&&failure&&cough))return null;
 if(!pick&&history)return {...cfg,title:'人已送醫：先依醫療建議，再改善供餐安全',summary:'既然不是現在發生，不要把改善備餐當現場急救。請依醫療或吞嚥專業建議處理，不自行診斷或變更個別照護。',steps:[['改善活動供餐','依照適用人群提供適當大小與質地的餐食，安排安全坐姿與需要的陪同；讓工作人員認識嚴重哽塞和緊急求助流程。保存必要的事件紀錄，不公開病情。如再出現不能呼吸或說話，立即打119。']],refs:[food,newer]};
 if(pick==='severe'||!pick&&failure&&(!unclear||live&&!/還是|可以分|先分/.test(s))&&(!plan||live))return {...cfg,
  title:multiple?'兩人狀況不同：不能發聲或呼吸的先打119':'噎到後不能出聲或咳不出來：立即打119',
  summary:'現在先打119並開擴音，告知年齡、反應及能否呼吸，照接線員指示急救。不要等找AED或報告場館。'+(multiple?'另一位還能有效咳嗽且可呼吸，請旁人陪著鼓勵咳嗽、觀察。':''),
  steps:[severe,...(age&&!multiple?[infant]:[adult,infant]),unresponsive,...(multiple?[mild]:[])],notes:['不要餵水，也不要盲掏口中異物。'],refs:[newer,methods,dispatch]};
 if(pick==='plan'||!pick&&plan&&!unclear&&!live)return {...cfg,title:'演練要分年齡：不是成人和嬰兒用同一套',summary:'只是演練時，用合適的訓練器材及消防機關教材。清醒成人／較大孩童和一歲以下嬰兒的處置不同，嬰兒不能做成人的腹部推壓。',steps:[adult,infant,mild],refs:[newer,methods]};
 if(pick==='cough'||!pick&&cough&&!failure&&!unclear)return {...cfg,title:'還能有效咳嗽：鼓勵咳，留意是否惡化',summary:'若還能有力咳嗽且呼吸尚可，先鼓勵咳嗽持續觀察，不餵水或拍背。呼吸變差、無法出聲或咳不出來，立即打119。',steps:[mild],refs:[newer,medical]};
 return {...cfg,title:'不能呼吸或出聲，先打119，不等選單',summary:'若正在噎住且不能呼吸、發聲或有效咳嗽，立刻打119，開擴音聽指示。其他情況可選一項。',steps:[],refs:[newer,dispatch],questionState:{focus:'cross-choking-clarify'},choiceHeading:'現在是哪一種情況？',choices:[['cough','還能用力咳嗽、能呼吸'],['severe','不能呼吸、發聲或有效咳嗽'],['plan','現場沒事故，只想訓練']].map(([k,label])=>({label,question:raw+'；櫃檯哽塞確認:'+k}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedActivityChokingSafety=answer;
})(typeof window!=='undefined'?window:globalThis);
