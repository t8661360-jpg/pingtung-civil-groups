(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const a=n=>ref('社會團體財務處理辦法','D0050097',n),g=n=>ref('人民團體會務輔導辦法','D0020094',n),c=n=>ref('合作社法','D0050112',n),v=n=>ref('公益勸募條例','D0050138',n);
const buttons={assoc:'一般協會／社會團體',coop:'普通合作社',gifts:'這筆是捐款，要先辨認募集方式'};
function route(q,old){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>630)return null;
 const choice=raw.match(/^櫃檯確認代收款類型:(assoc|coop|gifts)$/)?.[1];
 if(choice&&!old?.q)return null;
 const t=(choice?old.q:raw).replace(/(?:不是|並非)(?:一般|普通)?(?:協會|合作社|勸募|會費|捐款|補助)(?=[，。！？、；:!?,]|$|而是|是)/g,'');
 if(!t||/信用合作社|信合社|農會|漁會|工會|同業公會|凍結別人帳戶|查別人戶頭|不是錢|私人帳戶支付場地租金/.test(t))return null;
 const co=/合作社|社員股金/.test(t),as=/協會|社會團體|人民團體|社團法人/.test(t);
 if(co&&as)return null;
 if(/(?:不是|並非|沒有用|沒用)(?:私人|個人)(?:帳戶|戶頭|帳號).{0,12}(?:是|而是|而用).{0,6}(?:團體|協會|合作社)(?:的)?(?:帳戶|戶頭)/.test(t))return null;
 if(/誤寄|誤傳|名冊外洩|個資外流/.test(t)&&/會員名冊|個資|資料/.test(t))return null;
 const privateBank=/(?:私人|個人|他自己|理事長自己|前任自己).{0,4}(?:帳戶|戶頭|帳號)|戶頭在(?:他|理事長)名下/.test(t);
 const funds=/會費|團體款|協會的錢|社款|股金|營業收入|補助|捐款|捐給|押金|帳款|款項/.test(t);
 const action=/曾|以前|多年|原本|已|收(?:了|到|過)|存|保管|補開|補帳|補登|點交|課稅|清查|換屆|追回|沒有?明細|轉帳/.test(t);
 const follow=!choice&&!!old?.kind&&/^(?:更正|補充|那|如果|其實)/.test(t)&&!/換題|另問|新題/.test(t)&&funds&&/(?:收據|匯款|點收|移交|轉入|核銷|公開|改印|對帳)/.test(t);
 if(!choice&&!follow&&!(privateBank&&funds&&action))return null;
 const gifts=!/不是勸募|並非勸募/.test(raw)&&/指定捐|對外募款|主動.{0,4}捐|捐給.{0,9}活動|捐贈|公開募款/.test(t)&&!/會費.{0,15}補助.{0,12}押金|會費和補助|股金/.test(t);
 const kind=choice||(gifts?'gifts':co?'coop':as?'assoc':follow?old.kind:null);
 const refs=[],steps=[];const add=(h,b,...xx)=>{steps.push([h,b]);for(const x of xx)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!kind){summary='先不要再用私人帳戶代收。把原收據及有關轉帳紀錄留好，確認是一般協會、合作社或公益捐款，再決定正式收回、補帳及交接方式。';}
 else if(kind==='gifts'){
  summary='先停用私人收款帳號，不要先把入帳款項改名成會費或當作合法公開募款。看原貼文有沒有向不特定人邀款、實際用途和是否已有許可；只看轉帳或指定用途不能判斷。';
  add('主動捐贈和公開募款分開','真的是個別主動捐贈，依適用規定開真實收據、依指定用途使用、作必要徵信及備查。若是公開勸募而當時沒有許可，保留原貼文、收款期間、已收款項及聯絡紀錄，向主管機關核返還與後續申請，不假定之後拿到許可可以追認。',v(6),v(7),v(16),v(22));
  add('留款項流向，不公開身分資料','把收款及轉回的證明、捐贈用途和原收據對起來，由有權人員點收。外部徵信所需範圍、對主管機關的正式資料與個人手機、地址要分開，不把完整名冊公開。',a(16),a(17),ref('個人資料保護法','I0050021',20));
 }else if(kind==='assoc'){
  summary='先停止用私人帳戶代收，保全原收據與轉帳證明，再逐筆查款、由有權人員點收轉回團體帳戶。沒有或已有法院法人登記，都不等於可以把協會收入放在個人戶頭。';
  add('把會費、補助、押金和捐款分開','逐筆列日期、款源、付出與入帳依據、金額、待查差異。受限制的補助及指定捐款另列，待退押金先查契約及是不是負債，不拿各筆收入互相抵消。確有收款而沒有原收據，先保留匯入或其他佐證，按實補正，不能倒填、虛開、任填付款人或宣布已點清。',a(4),a(5),a(16),a(17));
  add('交接和銀行印鑑都要做','換屆把帳冊、銀行、收據、圖記及未結案款項列清冊。新任理事長就任後 15 日內會同新任監事會召集人或新任監事互推的監交人接收；缺件照實載明。更新團體銀行有權人及留印是另一件事，不代表原帳已完成。有爭議依法請本人提供或走正式程序，不能自行調閱、提領或處置別人的私人帳戶。',g(18),a(17),a(21));
  add('監事查帳與對會員說明分開','將有權查核所需資料交監事會及主管機關的正式管道，留查核與補正紀錄；向會員說明調查結果、收支與未確認差異，不要公布會員手機或逐人欠費。',a(20),a(21),a(22),ref('個人資料保護法','I0050021',5),ref('個人資料保護法','I0050021',20));
 }else{
  summary='普通合作社先把股金、營業收入、補助和原私人代管資料逐筆分開，找有權理事會及監事查核。不要把這題當主席辭職、社員退股，或直接把問題留給新任會計。';
  add('先保全原始交易，再補分錄','按社股名冊、對帳、收入和補助條件列已核及待查。原銀行明細和證明限權留存，不動他人的私人帳戶、不自行寫成已移交。帳務與管財按準則分工，理事依章程及社員大會決議執行，核實代表與銀行授權。',c(34),c(35),c(36),ref('合作社財務報表及經費處理準則','D0050114',5),ref('合作社財務報表及經費處理準則','D0050114',10));
  add('背後款項有不同用途','由監事依法查財務、要求必要簿冊，理事會按正式查核記錄回覆。轉回合法帳戶、更新授權、追討和補助核銷都要分開，先查原款用途及有權人，不套協會的換屆天數或擅自沖帳。',c(36),c(39),ref('合作社監事監查規則','D0050122',7),ref('合作社監事監查規則','D0050122',9));
 }
 return {direct:true,category:'財務｜私人帳戶代收與交接',title:'團體款放過私人帳戶：先查款、保留憑證，再正式移交',summary,steps,refs,privateHandoverContext:{q:choice?old.q:t,kind},questionState:{focus:'cross-private-account-handover'},...(!kind?{choiceHeading:'這筆款項屬於哪一種？',choices:Object.entries(buttons).map(([k,label])=>({label,question:'櫃檯確認代收款類型:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedPrivateAccountHandover=route;
})(typeof window!=='undefined'?window:globalThis);
