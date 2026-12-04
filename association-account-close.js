(function(root){
'use strict';
const business=/公司|行號|商業公會|職業團體|工會|合作社|農會|漁會|財團法人|基金會|個人(?:戶|帳戶|戶頭)/;
const norm=q=>String(q??'').normalize('NFKC').replace(/\s+/g,'');
const negated=/不(?:是|要|會|用|打算|能|準備)?(?:要問|問|說|打算|涉及|辦理|準備)?(?:團體|協會)?(?:要)?解散|並非(?:要)?(?:團體|協會)?解散|沒有(?:要|說要|打算)(?:解散|收掉|把協會收掉)|沒說要解散/g;
const closure=/(?:結清|銷戶|關閉|關掉|停用|取消|不用|不再用|關戶).{0,13}(?:銀行|郵局|戶頭|收款戶|帳戶)|(?:戶頭|收款戶|帳戶|郵局戶|銀行戶).{0,14}(?:結清|銷戶|關閉|關掉|停用|不用|不再用)|結清銷戶/;
const source=(title,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno='+flno});
const post={title:'中華郵政：存簿儲金結清銷戶（團體戶請另確認）',source:'https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=16020402&sn=110DE6FD-CA35-483F-A257-8F57F3E247E7'};
function answer(q,prior){
 const raw=norm(q),t=raw.replace(negated,'');
 if(!raw||raw.length>390||business.test(t)||/解散|清算|過世|繼承|凍結|警示帳戶|法院扣押|信用卡|數位資產|登出/.test(t))return null;
 const keep=prior?.focus==='association-account-close'&&/^(補充|那|更正|所以|還有|請問)/.test(raw)&&!/換題|新問題|另問/.test(raw);
 const explicitlyBank=/銀行|郵局|金融機構|戶頭|收款戶|帳戶/.test(t);
 if(!(closure.test(t)&&explicitlyBank)&&!(keep&&/銀行|郵局|核銷|補助|餘額|印鑑|存摺/.test(t)))return null;
 if(!keep&&!/協會|社會團體|社團法人/.test(raw)&&!/(?:舊郵局|舊銀行|團體戶)/.test(raw))return null;
 const ambiguous=/不知道|不確定|不清楚/.test(t)&&/銀行|郵局/.test(t);
 const institution=ambiguous?'':/郵局/.test(t)?'post':/銀行/.test(t)?'bank':keep?prior.institution??'':'';
 const grant=/補助|核銷/.test(t)?(/未結|還沒|沒有|不知|不確定|還有|沒核銷|未核銷/.test(t)?'open':'check'):keep?prior.grant??'':'';
 const steps=[
 ['先確認是團體戶、以及誰有權辦理','讓現任有權代表向原開戶'+(institution==='post'?'郵局':'金融機構')+'核對團體戶銷戶、是否須先變更代表或印鑑、需要的團體決議及身分或授權文件。存摺、留存印鑑或新的代表資格有缺，就請機構說明補件；各家不一樣，不直接使用前任的私人帳密或印鑑。'+(/理事長|負責人|印鑑|簽章/.test(t)?'一般社會團體提用存款另須依第17條核對負責人、秘書長或總幹事、財務人員共同蓋章。':'')],
 ['結清前，對帳並處理還在使用的交易','先核對餘額、代扣或代收、已開未兌現款項及尚待入帳的款項。確需移轉時，依團體授權轉入同一團體名下的合規戶頭，保存收支和轉帳憑證，不轉私人戶。完成後留存銷戶證明與末期對帳資料。'],
 ['補助與舊帳簿不要一起結掉', (grant?'如果有補助還在執行或沒核銷，先看核定文件並向該補助承辦核對改戶、未用餘額、退還與核銷方式，不先移款或關原戶。':'如果帳戶承接指定補助款，先查有沒有未結核銷及改戶限制。')+'一般社會團體的帳簿、會計憑證與報告，自年度決算程序辦理終了起至少保存十年；未結或應永久保存的資料不能單以銷戶日處理掉。']
 ];
 if(!institution)steps.push(['只要再確認是哪家機構','請確認是原開戶銀行或郵局，若有補助再確認是否已完成核銷。不要貼帳號、存摺照片、印鑑圖或身分證資料。']);
 return {direct:true,category:'協會財務｜團體帳戶結清',title:'結清一個帳戶，不等於協會解散',summary:'只要關掉原本的團體帳戶，不需要因此辦理協會解散。'+(grant?'補助還有未結事項時，先確認核定條件，別先移款或銷戶。':'先把帳和未完成款項核對，再由現任有權代表向原開戶機構確認。'),steps,refs:[source('社會團體財務處理辦法第16條：收入存放',16),source('社會團體財務處理辦法第17條：提用存款',17),source('社會團體財務處理辦法第21條：帳證保存',21),...(institution==='post'?[post]:[])],accountCloseState:{focus:'association-account-close',institution,grant},questionState:{focus:'compound',domain:'association-bank-account-close'}};
}
if(typeof module!=='undefined'&&module.exports)module.exports=answer;else root.verifiedAssociationAccountClose=answer;
})(typeof window!=='undefined'?window:globalThis);
