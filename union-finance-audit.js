(function(root){
'use strict';
const act=n=>({title:'工會法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0020001&flno='+n});
const rule=n=>({title:'工會財務處理準則第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0020014&flno='+n});
const written={title:'工會法施行細則：書面連署與監事指派',source:'https://laws.mol.gov.tw/FLAW/PrintFLAWDAT0201.aspx?beginpos=6&id=FL014919'};
const labels={union:'縣市職業工會（勞工組成）',guild:'醫師等專門職業公會',chamber:'商業或工業同業公會'};
const entities='(?:縣市)?職業工會|產業工會|企業工會|勞工工會|自由職業公會|專門職業公會|職業公會|(?:商業|工業)(?:同業)?公會|(?:一般|社區(?:發展)?)?協會|合作社|醫師公會|律師公會|會計師公會';
function route(q,old){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>570)return null;
 const pick=raw.match(/^櫃檯確認財務組織:(union|guild|chamber)$/)?.[1];
 if(pick&&old?.kind!=='ask')return null;
 const t=(pick?old.q:raw).replace(new RegExp('(?:不是|而非|並非|不屬於)(?:要問|在問|在說)?(?:'+entities+')','g'),'');
 const fresh=/換(?:個|一)?(?:新)?(?:問題|題)|另一題|另問/.test(raw);
 const union=/職業工會|產業工會|企業工會|勞工工會|依工會法|我們(?:的)?工會|^工會/.test(t);
 const ambiguous=/(?:^|[^由專門自由])職業公會/.test(t)&&!/(?:自由|專門)職業公會/.test(t);
 const other=/協會|合作社|商業(?:同業)?公會|工業(?:同業)?公會|農會|漁會|自由職業公會|專門職業公會|醫師公會|律師公會|會計師公會/.test(t);
 const audit=/查帳|查帳冊|查核|稽核|調帳|看(?:收支|帳|憑證|單據)|調閱|對帳|監事.{0,12}(?:拒絕|不肯|不查)|(?:連署|聯署).{0,10}(?:查|幾|多少)|(?:會費|帳目|帳上).{0,10}(?:短少|少一筆|對不上|有缺|不見|不平)|帳(?:對不上|不平)|錢(?:少了|不見)|(?:印章|印鑑|存摺).{0,8}(?:保管|拿走|領錢|提款)|(?:保管|領錢|提款).{0,8}(?:印章|印鑑|存摺)/.test(t);
 const follow=!fresh&&!other&&!union&&!ambiguous&&old?.kind==='union'&&/^(?:那|所以|如果|更正|補充|他們|會員|監事)/.test(t)&&/連署|聯署|簽名|查帳|對帳|會同|拒絕|不肯|不查|不能查|存摺|提款|單據/.test(t);
 if(!pick&&(other||(!follow&&(!audit||(!union&&!ambiguous)))))return null;
 const k=pick||(union||follow?'union':'ask');
 const payload=(title,summary,steps=[],refs=[],choices)=>({title,summary,steps,refs,direct:true,category:k==='union'?'勞工事務｜工會財務查核':'團體分流｜工會或公會',unionAuditContext:{kind:k,q:pick?old.q:t},questionState:{focus:'cross-union-finance-audit'},...(choices?{choiceHeading:'請按立案全名選擇團體類型',choices}: {})});
 if(k==='ask')return payload('先分清工會和公會，查帳不能套同一套規定','「職業公會」可能是口語簡稱。先把會費收據、帳簿和銀行往來憑證保留，不自行改帳或拿個人資料公開。要確認誰能查帳或保管印鑑，請依立案名稱選一個。',[],[],Object.entries(labels).map(([id,label])=>({label,question:'櫃檯確認財務組織:'+id})));
 if(k==='guild')return payload('專門職業公會：先確認是哪一種公會','醫師、律師、會計師等公會各有專法和章程，不能套用工會法的查帳連署或商業公會的會費規定。請補充正式名稱或職業別（不用貼個資），再核對誰可任監事、如何申請查帳。');
 if(k==='chamber')return payload('同業公會：商業與工業請分開','請補充立案名稱是商業同業公會還是工業同業公會。先保留會費原始憑證及帳目差異，不套工會法的連署門檻，也不把某人掌握印章當作可以單獨領款。');
 const steps=[
  ['會員可以反映，正式查帳有程序','先整理哪個月份、哪筆會費對不上，請監事查核。若要由會員這一方正式選派代表參與財產查核，會員須有十分之一以上書面連署，或由會員代表三分之一以上書面連署；選派的代表要和監事一起查。已有監事會時，由監事會指派監事一起查，不是每位會員都可自行調走完整帳冊。'],
  ['監事拒絕時','由監事或監事會辦理定期、臨時查核；若不願會同查核，依會員大會或會員代表大會訂的查核辦法處理。可向工會的勞工主管機關反映，是否派員依情形判斷。']
 ];
 const refs=[act(4),act(29),act(31),written,rule(28),rule(30)];
 if(/收據|單據|憑證|會費|存摺|印章|印鑑|領款|提款|對帳/.test(t)){
  steps.push(['把收據、帳簿和銀行紀錄對起來','保留原收據存根、其他可證明收入的單據、帳簿及銀行明細。當事人保管印章或存摺不等於有權單獨提款：領款憑證須由理事長、秘書長（未設則由其他相關職務人員）與會計出納人員共同蓋章。遇到缺件照實列出，不補造憑證。']);
  refs.push(rule(20),rule(26));
 }
 if(/兼(?:任)?監事|自己當監事|總幹事/.test(t)){
  steps.push(['不能把總幹事和監事當成同一個職務','總幹事不能只靠自己宣告就取得監事身分。先核對是不是依法選出的監事、章程對聘任及兼任的規定，以及是否是自己監查自己經手的款項。具體兼任資格及職務衝突由工會的勞工主管機關按實際章程與分工確認。']);
  refs.push(act(12),act(17),act(18));
 }
 const deny=/拒絕|不肯|不願|不查|不配合/.test(t);
 return payload('職業工會查帳：先找監事，會員可書面連署選代表',deny?'如果監事或監事會拒絕會同查核，先按會員大會或會員代表大會訂的查核辦法辦理。仍無法處理，可向工會的勞工主管機關反映。':'這是工會，不套協會或同業公會的查帳規定。發現會費或帳目對不上，先留證明、請監事查核。個別會員不能把正式會同查帳當作本人可直接取走帳簿。',steps,refs);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedUnionFinanceAudit=route;
})(typeof window!=='undefined'?window:globalThis);
