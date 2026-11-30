(function(root){
 "use strict";
 const norm=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:新題|換題|換一題|換個問題|新問題)[，,。:：；;]*/;
 const labels={public:'公所或政府所有，協會借用／代管',owned:'協會自有或自行承租',unknown:'不確定所有權或管理單位'};
 const refs=[
   {title:'人民團體會務輔導辦法第20條：活動收費按業務主管規定',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'},
   {title:'社會團體財務處理辦法第16、17、20條：入帳、收據及公開',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'},
   {title:'屏東市公所：各活動中心的查詢及管理聯絡資訊',source:'https://community.ptcg.gov.tw/'}
 ];
 const fangshan={title:'枋山鄉自治條例第2、4、6、7、9條（僅適用枋山鄉所屬場地）',source:'https://www.puli.gov.tw/attachment/33375_%E5%B1%8F%E6%9D%B1%E7%B8%A3%E6%9E%8B%E5%B1%B1%E9%84%89%E9%84%89%E6%9C%89%E6%B4%BB%E5%8B%95%E4%B8%AD%E5%BF%83%E7%AE%A1%E7%90%86%E8%87%AA%E6%B2%BB%E6%A2%9D.pdf'};
 function route(question,prev){
   const raw=norm(question);
   if(reset.test(raw))prev=null;
   const q=raw.replace(reset,''),t=q.replace(/(?:不是|並非|不談)(?:一般)?(?:合作社|信合社|商業(?:同業)?公會|工業(?:同業)?公會)/g,'');
   const pick=t.match(/^櫃檯確認社區活動中心性質:(public|owned|unknown)$/)?.[1];
   if(!t||t.length>245||/合作社|信合社|公會|直銷|公寓大廈|管理委員會|場地押金退還期限|招標|公告參加名單|採購設備|借用章/.test(t))return null;
   if(pick&&!prev)return null;
   const org=/社區(?:發展)?協會/.test(t);
   const venue=/活動中心|里民中心|社區中心|公有場地|集會所|村辦公處|里辦公處/.test(t);
   const wedding=/喜宴|婚宴|辦桌|轉租|借給(?:別人|他人)|出租|開放給外面/.test(t);
   const utility=/(?:代收|代繳|代辦收取|幫忙收|替.{0,8}收|委託收).{0,12}(?:水電|水費|電費)|(?:水電|水費|電費).{0,15}(?:代收|代繳|代辦收取|委託)/.test(t);
   const money=/收費|租金|場地費|清潔費|水電|帳|費用/.test(t);
   const follow=!!prev&&/^(?:補充|更正|其實|是|那)/.test(t)&&/公所|公有|委管|自有|向私人|活動中心/.test(t);
   if(!(pick||follow||org&&venue&&(utility||wedding&&money)))return null;
   const kind=pick||(/公有|公所(?:所有|的|管理|委託)|村辦公處|里辦公處|政府(?:所有|管理)/.test(t)?'public':/協會自有|協會自己所有|向私人承租|自己租私人/.test(t)?'owned':follow?prev.kind:null);
   const isUtil=utility||!!((pick||follow)&&prev?.utility);
   const isWedding=wedding||!!((pick||follow)&&prev?.wedding);
   const fs=/枋山/.test(t)||!!((pick||follow)&&prev?.fs);
   const steps=[
     ['先找有權決定使用與收費的人',kind==='owned'?'先拿權屬文件或原租約查協會有沒有對外出租權，承租的場地不能只憑自己想辦就轉租。也要核對原使用／補助條件、土地建物及目的事業限制。':
       '先確認是哪個活動中心、誰依法管理、借用單或委託契約允許什麼。公有場地借得到不等於可以轉租或收費，村里辦公處口頭同意不等於取得有權機關的書面授權。帶場地名稱及文件向所在地鄉鎮市公所或場館主管確認。']
   ];
   if(isWedding)steps.push(['喜宴或對外出租，先確認用途才談清潔費','先問公所或有權管理單位：能否辦喜宴、誰能申請、協會能否當出租人及有無明定收費。若未確認，不先接單、收租金、清潔費或押金；改叫清潔費也不會改變收費授權。']);
   if(isUtil)steps.push(['代收水電費先核對書面授權','先向有權機關確認代收對象、期間、費率或實支分攤、應用哪種收據、對帳、繳回與退款方式。用電費用分攤、替公所收款與協會的會費是三件事；沒這些書面依據，先不要收，也不自行留下餘額。']);
   steps.push(['先分收入及代收，不全部當協會收入','若合法取得的是協會自己的收入，應開正式收據、存入團體帳戶並據實列帳。若是代收公所或場館款，用主管機關指定的憑證與帳務、按期繳回和對帳，不和會費抵銷、不存到個人戶；款項權屬不明先不要入作自有收入。']);
   if(fs)steps.push(['枋山鄉的例子：核對向鄉公所申請及收入歸屬','若是枋山鄉公所所屬活動中心，依當地自治條例向鄉公所申請，費目及免收例外依該規則；不動產收益納公庫，管理維護等依契約。不得類推到屏東市或其他鄉鎮。']);
   return {direct:true,category:'屏東社區活動中心｜使用、收費及代收',questionState:{focus:'cross-community-venue-fees'},venueFeeContext:{kind,utility:isUtil,wedding:isWedding,fs},title:isUtil?'社區協會代收水電：先確認公所授權與款項歸屬':'社區活動中心辦喜宴或出租：先確認管理權和收費授權',
     summary:isUtil?'先不要直接幫村里辦公處或公所收水電費。要由有權機關確認誰可代收、怎麼開憑證，以及錢最後要交給誰。':'縣府立案或借到場地，不代表可以轉租、辦喜宴收費。先找場地管理單位確認允許用途與收費權；錢是不是協會收入，要看原規定或契約。',
     steps,refs:fs?refs.concat(fangshan):refs,
     ...(!kind?{choiceHeading:'這個活動中心由誰所有或管理？',choices:Object.keys(labels).map(k=>({label:labels[k],question:'櫃檯確認社區活動中心性質:'+k}))}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCommunityVenueFees=route;
})(typeof window==='object'?window:globalThis);
