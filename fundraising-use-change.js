(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const l=n=>ref('公益勸募條例','D0050138',n), rule=n=>ref('公益勸募許可辦法','D0050147',n);
const tags={permitted:'已取得公益勸募許可',private:'個別主動捐贈／會員捐贈',unlicensed:'公開募集但沒有許可'};
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>465)return null;
 const pick=raw.match(/^櫃檯確認捐款來源:(permitted|private|unlicensed)$/)?.[1];
 const t=pick?prior?.q??'':raw;
 if(!t||/信用合作社|回饋金可以發給|捐血/.test(t))return null;
 const subsidyOnly=/沒有要向民眾募款|只(?:問|是|有)政府補助|只是縣府補助|純粹是補助|不涉及勸募/.test(t);
 if(subsidyOnly&&/補助/.test(t)&&/用在哪|餘款|剩的補助|改用途|變更|挪|七天|七日|7日/.test(t)){
  return {direct:true,category:'補助｜用途與餘款',title:'只有政府補助，不套公益勸募用途變更期限',summary:'不套公益勸募的七日規定。若這筆錢只是政府補助、不是勸募所得，先看補助核定函和計畫；要改用途或處理餘款，先問原補助機關能否變更、是否須繳回，未確認前別另花。',steps:[['先拆開不同經費來源','同一活動若另有捐款或勸募專款，分開查原條件，不把補助和捐款互相挪用。各項補助的變更與結報要看原核定條件，不猜統一期限。']],refs:[l(7),rule(6)],questionState:{focus:'cross-subsidy-not-fundraising'}};
 }
 if(subsidyOnly)return null;
 const unlicensed=/公開.{0,10}(?:募款|勸募|募集).{0,12}(?:沒申請|沒許可|沒有許可|未取得|未經許可)|(?:沒拿到|未取得|未經|沒有)許可.{0,15}(?:對外|公開|社群).{0,8}(?:募款|勸募|募集)/.test(t);
 const privateGift=/不是公開勸募|不是許可勸募|沒有公開募款|熟人.*捐給|^(?!.*有拿到勸募許可).*主動捐|只向會員募|只有會員捐|個別指定捐款/.test(t)&&!/公開催募但沒申請|公開募款但沒許可/.test(t);
 const permitted=/取得.{0,4}勸募許可|拿到.{0,4}勸募許可|有.{0,4}勸募許可|許可字號|核准.{0,8}(?:勸募|使用計畫)|原本有許可|許可勸募/.test(t)&&!privateGift&&!/還沒(?:拿到|取得)|有沒有.{0,4}勸募許可|沒許可|未取得/.test(t);
 const fund=/捐款|捐贈|捐的人|募款|勸募|募得|善款|捐給|募來|修繕款/.test(t);
 const purpose=/挪|(?:變更|改|換|移).{0,9}(?:用途|計畫|用途|買|活動|支付|用在)|用途.{0,7}(?:換|變更|改)|改成|改作|轉做|撥.*(?:活動|費)|指定|異議|捐的人不同意|捐款人不(?:同意|答應)/.test(t);
 const bought=/改成|改作|挪|換用途|改用途|重新分配|理事會決議改|改掉|挪做|拿去付|從.{0,10}款撥|同類|不同意/.test(t);
 const rest=/剩下|賸餘|餘款|剩款|剩錢|還有餘額|結案有剩/.test(t)&&/修好|執行完|結案|沒用完|計畫完成|做完/.test(t);
 const follow=!pick&&prior?.group&&/^(?:那|如果|補充|更正|原來)/.test(t)&&!/換題|另問|新題|只問補助/.test(t)&&(purpose||rest);
 if(!pick&&!follow&&!(fund&&(purpose&&bought||rest)))return null;
 const category=pick||(unlicensed?'unlicensed':privateGift?'private':permitted?'permitted':follow?prior.group:null);
 const refs=[],steps=[];const add=(h,b,...rs)=>{steps.push([h,b]);for(const x of rs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!category){
  summary='先不要挪用這筆錢。已許可的公益勸募、個別指定用途的捐款，以及縣府核給的補助，不是同一套規則。';
  add('先確認款項來源','有勸募許可文或專案，就查原核准的使用計畫；沒有的話先查捐款收據、當初募集方式及約定。若曾對不特定民眾公開募集卻沒有許可，不要把它當個別主動捐贈；先核主管機關程序。',l(6),l(7),l(22));
 }else if(category==='unlicensed'){
  summary='若確實對外公開募集卻沒有許可，不能當成個別主動捐贈，也不能靠理事會改用途就使用這筆款。先停止公開募集、保留收支資料，向勸募所在地主管機關確認依法返還的程序。';
  add('把返還和申請許可分開','公益勸募未經許可，已募得的財物原則應返還捐贈人；難以返還須經主管機關認定，不能逕拿來支付其他費用。以後要公開募集，先確認是否須取得許可，不能預設之後拿到許可就涵蓋先前進帳。',l(7),l(22));
 }else if(category==='private'){
  summary='如果確實是個別主動捐贈，不是更改已許可的公益勸募計畫，不直接套「決議後 7 日內報許可、至少 1 個月異議」的程序。原先有指定用途，也不要自行改用。';
  add('先留書面同意和資金紀錄','先核對捐贈約定或附帶負擔，相關捐贈人同意變更時保留證明，依章程與團體核銷程序處理。若是公益勸募團體接受外界主動捐贈，仍須開收據、定期公開徵信、按指定用途使用，並依身分類別辦理年度備查。',l(6),ref('民法','B0000001',412));
 }else if(rest||pick&&prior?.rest){
  summary='原許可計畫確實完成才叫賸餘。要做同類公益用途，須在計畫執行完竣後 3 個月內擬具賸餘使用計畫，報主管機關同意後才能支出；再執行最長 3 年。';
  add('賸餘與原案結案分開','勸募所得包含孳息，先核原計畫與帳上剩餘。原案計畫執行完竣後 30 日內，使用情形提理事會或董事會通過、公告與公開徵信，再檢附成果和支出明細報備；依法獲准可延長最多 30 日。賸餘不依規處理不能自行留下。',l(19),l(20),l(22),ref('公益勸募條例施行細則','D0050146',2));
 }else{
  summary='不能先把已許可的勸募款挪去付原計畫以外的費用。要改原許可使用計畫，理事會同意後 7 日內報主管機關許可，新的用途沒有獲准前不要先支出。';
  add('同時告知捐贈人，保留異議與退款紀錄','同時通知捐贈人或公告，留至少 1 個月讓捐贈人提出異議；期限內異議者須返還所捐財物。公告要可辨識是什麼計畫、改了什麼及異議方法，不假定只發一則社群貼文就一定符合該案要求。',rule(6));
  add('先核新用途是否符合，再做帳及徵信','查原許可計畫及公益用途規定；交通費等項目不能只因內部決議就算合格。留原許可、變更文件、理事會紀錄、通知／公告日期、異議退款、憑證和專案帳。計畫結束後依規定辦理公開徵信和結報。',l(8),l(17),l(19),l(20));
 }
 return {direct:true,category:'公益勸募｜變更用途與賸餘',title:'捐款要換用途，先查是哪一種款項',summary,steps,refs,fundraisingUseContext:{q:pick?prior.q:raw,group:category,rest},questionState:{focus:'cross-fundraising-use'},...(!category?{choiceHeading:'這筆款項從哪裡來？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認捐款來源:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedFundraisingUseChange=route;
})(typeof window!=='undefined'?window:globalThis);
