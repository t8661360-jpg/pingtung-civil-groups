(function(root){
'use strict';
const source=(title,url)=>({title,source:url});
const guide=(n)=>source('公共場所必要緊急救護設備管理辦法第'+n+'條','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=L0020182&flno='+n);
const medical=(n)=>source('緊急醫療救護法第'+n+'條','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=L0020045&flno='+n);
const map=source('衛福部公共場所AED急救資訊網：依場所檢索','https://tw-aed.mohw.gov.tw/SearchPlace.jsp');
const openData=source('衛福部：全國AED位置資料','https://dep.mohw.gov.tw/DOMA/cp-2710-41728-106.html');
const fire=source('消防署：呼救119、胸外按壓及取得AED','https://www.nfa.gov.tw/pro/index.php?article_id=905&code=list&flag=detail&ids=113&site_id=2');
const announced=source('衛福部公告：哪些公共場所應設AED','https://www.mohw.gov.tw/dl-83463-67ceeb9f-2fa4-4469-9ad1-6833b62402f9.html');
const housing=['公寓管委會：先確認可到達範圍與門禁','請管委會或物業確認放置點、住戶和外部民眾可取用的時間、門禁和求助電話；只供住戶、受門禁或管理時段限制的設備，不應宣稱公眾全天能取。欲對外提供，先確認規約、出入安全和可取用方式，並向所在地衛生主管機關確認登錄。這與協會借場辦活動確認當日動線不同。'];
const activity=['活動當天：找場地方和AED管理員確認','用衛福部AED地點檢索看地址、樓層或位置及開放時間，活動前再問場地方、校方值班或AED管理員。確認當日哪個入口開放、誰能開門、怎麼到達；預先安排一人接引與一人去取，並核對附近真正可取用的備援設備。門關著就不能把那台當作隨時可取，張貼標誌也不等於24小時開放。'];
const permanent=['固定設置：先查場所是否屬衛福部公告範圍','不是每個協會或每場活動都一律負有設AED義務；要看場所種類及公告條件。公共場所設置時，應使設備明顯、便於取用，標示入口、位置與平面圖；設置或資料有異動依規定於7日內登錄，並指定管理員、定期檢查。安心場所認證是另一件事，不能用認證代替核對實際門禁。個別場所的義務與登錄，洽所在地衛生主管機關。'];
const policy=['如真有人倒下：急救優先，不等管理員','如現場有人叫不醒、沒有正常呼吸，立刻打119並照接線員指示做CPR；可請另一人取能立即取得的AED，依機器語音及119指示。不要等人開門或讓傷患獨自等候，也不要以查網站代替報案。'];
const cfg={direct:true,category:'團體活動｜AED與急救設備',questionState:{focus:'compound'}};
function route(input){
 const raw=String(input??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>580||/電擊棒|電擊槍|防身用|防身器|武器|電魚|工地電線/.test(s))return null;
 const mentioned=s.replace(/(?:並非|不是(?:在)?問|不(?:是)?在談|沒有提(?:到)?|沒提(?:到)?|不談)(?:公共)?(?:AED|電擊去顫器|心臟電擊器|電擊器)/gi,'');
 const device=/\bAED\b|電擊去顫器|去顫器|心臟電擊器/i.test(mentioned)||/電擊器/.test(mentioned)&&/急救|場地|協會|社區|活動|志工/.test(s);
 const pick=s.match(/[;；]櫃檯AED確認:(borrow|set|live)$/)?.[1];
 if(!device&&!pick)return null;
 const retired=/已.{0,5}(?:送醫|送到醫院|急救完畢|恢復正常)|(?:急救|患者).{0,7}(?:結束後|已交接)/.test(s);
 const active=s.replace(/(?:不要當作|不是(?:說|在問)?|並非|沒有)(?:現在|目前|現場)?(?:真(?:的|有))?(?:有人)?(?:倒下|昏倒|倒地|心跳停止|沒呼吸|沒有正常呼吸)/g,'計畫');
 const alreadyHyp=/萬一|假設|假如|如果.{0,10}(?:有人|突然|昏倒)|要是|只是演練|練習|事前|活動尚未開始|不是在急救/.test(active);
 const severe=/叫不醒|沒(?:有)?正常呼吸|無正常呼吸|呼吸不正常|沒(?:有)?呼吸|無反應|心跳停止|失去意識|昏迷/.test(active);
 const collapsed=/有(?:個)?人.{0,8}(?:倒下|倒地|昏倒)|(?:剛剛|現在|突然|當場|正在).{0,7}(?:昏倒|倒下|倒地)/.test(active);
 const emergency=pick==='live'||!retired&&!alreadyHyp&&(severe||collapsed);
 const isHousing=/公寓|管委會|社區大樓|住戶|物業/.test(s);
 const plan=/在哪|放哪|放在|位置|哪裡|誰可拿|誰能開門|沒開門|鎖門|借用|置放|取用|拿不到|開放|上鎖|鎖著|門禁|備用|有貼|標誌/i.test(s);
 const setup=/固定|自己買|要買|購置|購買|登錄|規定|必須|一定要設|安心場所|設置|該不該裝/.test(s)&&!/不是(?:在問)?購買/.test(s);
 const need=!pick&&!emergency&&(/還沒決定.{0,20}借用.{0,20}固定|不知道.{0,15}(?:借用|固定)|不確定.{0,20}(?:借用|固定)/.test(s)||!plan&&!setup&&!retired&&!isHousing);
 if(emergency)return {...cfg,title:'有人倒下、叫不醒：先打119，不要等AED',summary:'現在請立刻打119，告訴接線員位置、患者是否有反應及是否正常呼吸。別等找設備或找人開門才報案。',steps:[policy],refs:[fire,medical('14-2')]};
 if(retired&&!plan&&!setup)return {...cfg,title:'急救已交接：確認場所使用紀錄與設備補充',summary:'傷患後續由醫療團隊處理。在公共場所使用AED後，管理方應依期限填報使用紀錄並補充耗材。',steps:[['管理方填報','公共場所於急救結束日起7日內登錄使用紀錄及上傳使用電子資料，並隨即補充當次耗材。不要在公開群組貼健康或身分資料。']],refs:[guide(7),guide(8)]};
 if(need)return {...cfg,questionState:{focus:'clarify'},title:'先分活動借用場地、固定設置，或現場急救',summary:'如果現在有人叫不醒或呼吸不正常，請先打119，不要等選單。一般設備問題可先選最接近的情況。',steps:[],refs:[map,fire],choiceHeading:'目前是哪種情況？',choices:[['borrow','活動當天在哪裡拿AED'],['set','固定設置或登錄AED'],['live','現在有人倒下、叫不醒']].map(([k,label])=>({label,question:raw+'；櫃檯AED確認:'+k}))};
 const doSetup=pick==='set'||!pick&&setup;
 const doBorrow=pick==='borrow'||!pick&&(!doSetup||plan);
 const steps=[...(isHousing?[housing]:[]),...(doBorrow?[activity]:[]),...(doSetup?[permanent]:[]),policy];
 return {...cfg,title:isHousing?'管委會AED能不能對外取用？先看實際開放與門禁':pick==='set'||doSetup&&!doBorrow?'固定設AED：先查場所是否屬公告範圍':'先查當天AED在哪、誰可開門；急救不等門',
 summary:doBorrow?'有AED標誌不等於全天都能拿到。活動前要向場地方確認放置點、當日開放和備援；若真有人叫不醒，先打119。':'固定設置及登錄依場所和公告條件，不因協會有活動就一律要設。',steps,refs:[map,openData,medical('14-1'),guide(4),guide(5),guide(6),guide(7),...(doSetup?[guide(12),announced]:[]),fire]};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedActivityAedAccess=route;
})(typeof window!=='undefined'?window:globalThis);
