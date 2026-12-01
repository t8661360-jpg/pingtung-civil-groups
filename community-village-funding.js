(function(root){
'use strict';
const labels={grant:'縣府核定補助',own:'協會自有經費',mixed:'補助和自有經費都有'};
const reset=/^(?:換一個問題|換個問題|換一題|換題|新題|另案|再換題)[，,。:：；;]*/;
const refs=[
 {title:'衛福部《社區發展工作要點》第10點：社區工作與村里協調',source:'https://www.mohw.gov.tw/dl-95691-ae093933-e48d-4251-9512-22e9d33885a8.html#page=3'},
 {title:'《社會團體財務處理辦法》第5、7、8、16、17、20條：帳務、憑證與金流',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'}
];
const grantRef={title:'《屏東縣政府對民間團體補助經費作業要點》第3、6至8及第10點',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'};
const pd={title:'《個人資料保護法》第5條：必要範圍及目的',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno=5'};
function route(question,previous){
 let t=String(question??'').normalize('NFKC').replace(/\s+/g,'');
 if(reset.test(t))previous=null;
 t=t.replace(reset,'').replace(/(?:不是|不談|並非)(?:一般)?(?:消費合作社|合作社|工業同業公會|商業公會)/g,'');
 if(!t||t.length>390||/信用合作社|合作社|工業公會|商業公會|工業同業公會|公務員差旅|公共工程標案/.test(t))return null;
 const tag=t.match(/^櫃檯確認社區合作款源:(grant|own|mixed)$/)?.[1];
 if(tag&&!previous)return null;
 const org=/社區(?:發展)?協會/.test(t);
 const village=/村(?:辦|長|里)|里(?:辦|長)/.test(t);
 const transfer=/匯|代收|代付|代墊|墊款|墊資|墊一張|個人戶|私人戶|私人帳戶|私人代收|個人帳戶|撥|收款|付款|先轉|轉給|錢.{0,10}給/;
 const accounting=/發票|單據|收據|核銷|明細|帳務|記帳|會費|補助|核列|核定|原核/;
 const follow=!!previous&&/^(?:補充|更正|改一下|如果|那|其實|所以|已經|還不知道|確定)/.test(t)&&(transfer.test(t)||accounting.test(t));
 if(!(tag||follow||org&&village&&/補助|會費|協會自(?:有|費)|自籌|經費|辦活動|辦理活動|合辦/.test(t)&&transfer.test(t)))return null;
 const unknown=/不(?:確定|知道).{0,22}(?:補助|款源|經費)|還沒.{0,5}(?:確定|確認).{0,20}(?:補助|經費)/.test(t);
 const own=/會費|自有(?:費用|款|經費|會費)?|協會自費|自籌/.test(t);
 const notGrant=/不是(?:用)?(?:縣府|政府|公所)?補助|沒有(?:用)?(?:縣府|政府|公所)?補助|完全是.{0,6}(?:自有|會費)/.test(t);
 const govt=!notGrant&&/縣府(?:補助|核給|核撥|核定)|核定補助|補助核定|公款|政府補助|已核定.{0,18}(?:補助|協會)|核定.{0,10}(?:場地|印刷)|合作補助/.test(t);
 const possibleGrant=!notGrant&&/(?:原核(?:定)?(?:的|是|給|列)|核定(?:項目|內容|表|案|經費)|公所.{0,6}核准)/.test(t)&&!/理事會.{0,6}(?:核定|通過)全部|理事會原核/.test(t);
 const grantContext=govt||possibleGrant&&/核銷|縣府|補助機關|公款|公所.{0,6}(?:補助|核准)/.test(t);
 const mode=tag||(unknown?'unknown':grantContext&&own?'mixed':grantContext?'grant':own&&notGrant?'own':own&&follow&&(previous.mode==='grant'||previous.mode==='mixed')?'mixed':possibleGrant?'unknown':own?'own':follow?previous.mode:'unknown');
 const already=/已(?:經)?(?:經手|匯|付|轉)|如果已付|核銷之後|事後補/.test(t)||!!((tag||follow)&&previous?.already&&!/未付|還沒付|沒有匯/.test(t));
 const personal=/私人|個人帳戶|個人戶|私戶|村長自己帳戶/.test(t)||!!((tag||follow)&&previous?.personal);
 const privacy=/名冊|名簿|個資|上傳/.test(t)||!!((tag||follow)&&previous?.privacy);
 const vendor=/廠商|供應商|印刷店|發票|收據|單據/.test(t)||!!((tag||follow)&&previous?.vendor);
 const context={mode,already,personal,privacy,vendor};
 const steps=[];
 steps.push(['村里辦協助，不等於村里長能代收款','借場地、協調或合辦，不等於把協會經費交給個人管理。先核對核定文件、書面分工、契約和實際交易對象。一般由實際購買或委託的一方按授權程序付款；協會是買方時，原則由協會直接付給實際廠商，不先轉進村里長私人帳戶。付款給實際供應貨物或服務的個人，與請不相干的個人帳戶代收，是不同情況。']);
 if(mode!=='own')steps.push(['核定款怎麼列、怎麼核銷','核定給協會的部分由受補助協會按核定項目及實際支用列明細、辦核銷。先準備核准文件、領款收據、支用明細與憑證，另按補助機關要求附成果報告等。若適用屏東縣政府民間團體補助經費作業要點第8點，原則為計畫執行完竣後二十日內；如有專案規定，核對核定函及適用期限。若要換受款方式、用途或分工，先向原核定承辦確認是否須書面同意；不能靠後補一張收據保證可核銷。']);
 if(mode!=='grant')steps.push(['協會會費與自籌款另外列帳','協會按章程、預算與授權，保留真實的發票或收據、付款和核准紀錄，依憑證入帳。若只是會費支出，通常不是向縣府辦補助核銷；若是核定案列明的自籌部分，依規定據實分列，不冒列成補助。確有先墊款，先核對交易對象、付款者、內部核准、代墊與還款紀錄，不把代墊等同私人代管。']);
 if(vendor||already)steps.push(['收據寫實際交易對象，領款收據是另一種文件','憑證依實際買方與交易內容開立；協會是實際買方時，用協會正確名稱並依適用規定填統編。補助領款收據按核准受補助單位辦理，不拿村長私人簽名代替廠商發票。已匯或已付時保留原始金流和單據，據實向會計或原補助承辦核對處理，不倒填、換名或重複申報。']);
 if(privacy)steps.push(['會員名冊不是一般核銷憑證','先看核定文件有無明確需要及用途，未要求不另送全份會員名簿；依法確須提供時，僅附必要欄位，用指定受理管道，不傳私人群組。']);
 const summary=mode==='mixed'?'先不要匯到村里長私人帳戶。把核定款和另外支付的會費分開列；如果場租、印刷列在補助核定、餐費用會費，就各按實際用途與憑證處理，不把會費支出列成補助支出。':mode==='grant'?'先不要匯到村里長私人帳戶。縣府核定給協會的部分按核定和真實憑證核銷；自有經費另外列帳，不是同一筆公款。':mode==='own'?'這是協會自有經費，不是縣府補助核銷。由協會依章程和預算辦理、憑真實單據記帳，不用村里長私戶代管。':'先不要匯入私人帳戶。請先確認這筆是縣府核定補助、協會自有經費，還是兩者都有；縣府核銷和協會內部記帳的要求不同。';
 return {direct:true,category:'社區發展協會｜與村里合辦的款項',title:mode==='own'?'協會自有經費：照授權付款與留單據':mode==='unknown'?'先分清款源，再決定付款與核銷':'縣府核給協會的補助，不先交私人帳戶代收',summary,steps,refs:[...refs,...(mode!=='own'?[grantRef]:[]),...(privacy?[pd]:[])],villageFundingContext:context,questionState:{focus:'cross-community-village-funding',domain:'village-association'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(mode==='unknown'&&!tag?{choiceHeading:'這筆經費是哪一種？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認社區合作款源:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedVillageFunding=route;
})(typeof window==='object'?window:globalThis);
