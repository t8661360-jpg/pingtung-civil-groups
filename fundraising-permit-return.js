(function(root){
'use strict';
const ref=n=>({title:'公益勸募條例第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050138&flno='+n});
const fmt=n=>n.toLocaleString('zh-TW');
function money(s,u){const n=/^[0-9]+$/.test(s)?Number(s):({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9})[s];return n*(u==='萬'?10000:1);}
function route(q,prior){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>470||/政治獻金|社團立案(?:被|遭)|(?:撤銷|廢止)(?:協會|團體)立案|不是.{0,4}勸募許可/.test(t))return null;
 const passive=/沒有公開募款|未公開勸募|不是公開募款/.test(t)&&/會員主動|個人主動/.test(t)&&/退|未許可/.test(t);
 if(passive)return {direct:true,guarded:true,category:'公益勸募｜會員主動捐贈',title:'單純接受主動捐贈，不等同未許可公開勸募',summary:'不是一律要退。按題意沒有對外募集，僅接受會員主動捐贈，不能直接套未許可公開勸募的退還規則。',steps:[['仍要照主動捐贈規則辦理','符合公益勸募條例第6條的團體，開立收據、定期公開徵信，按指定用途使用；如實際有向外募集，應另查勸募許可。']],refs:[ref(6),ref(7),ref(22)]};
 const carry=prior===true&&/^(?:如果|那如果|更正)/.test(t)&&/從未取得許可或原許可/.test(t)&&/收到錢|已收款/.test(t);
 const topic=/募款|勸募|募集/.test(t)||carry;
 if(!topic)return null;
 const undecided=/不確定|還不清楚|是否.{0,6}(?:被|從未)|從未取得許可或/.test(t);
 const affected=/許可.{0,6}(?:被|經|遭|已)(?:正式)?(?:撤銷|廢止)|(?:撤銷|廢止)(?:其|勸募|募款|原)?許可|主管機關已.{0,6}廢止許可/.test(t);
 const missing=/未(?:獲|取得|經|核發)許可|未經勸募許可|還沒取得許可|未取得勸募許可|沒有取得許可/.test(t)&&!/不是(?:未|沒)/.test(t);
 const activity=/已收|退|返還|繼續|花|使用|聯絡|查哪|支用|買|捐給/.test(t);
 if(!activity||!affected&&!missing&&!undecided)return null;
 const selected=undecided?'unknown':affected&&!missing?'removed':missing&&!affected?'missing':'unknown';
 const common=['難以返還不能自行轉捐','保留清冊、原收據、聯繫及退款證明，個別聯繫能找得到的捐贈人返還；難返還者報主管機關認定後繳交，由機關按原計畫或相關目的執行、也可由機關委託其他團體。不能自行轉捐或換用途。'];
 const notice=['公告不是一律固定天數','第22條沒有訂統一的公告或等候日數；按原處分與勸募主管機關的要求辦理，不套正常計畫變更的一個月異議。不要在公開頁貼完整姓名、證號、帳戶或收據。'];
 const m=t.match(/([一二兩三四五六七八九0-9]+)(萬|元)(?:元)?(?:還沒|尚未|沒)(?:動|用|花)/);
 const unused=m?money(m[1],m[2]):NaN;
 const u=t.match(/([一二兩三四五六七八九0-9]+)(萬|元)(?:元)?(?:在)?(?:廢止|撤銷)(?:之)?(?:以前|前)/);
 const used=u?money(u[1],u[2]):NaN;
 const both=selected==='unknown';
 const summary='先停止募集及支用。'+(both?'請先核對原許可、撤銷／廢止處分與生效日，再分是未取得許可，還是原許可已被撤銷或廢止；不能先買物資。':selected==='missing'?'未獲勸募許可而已收的財物應返還捐贈人，不能先買物資。':'原則返還捐贈人，未使用的'+(unused>0?' '+fmt(unused)+' 元':'款物')+'不能繼續用；只有在撤銷或廢止前、已依原許可目的使用而經查證屬實'+(used>0?'的 '+fmt(used)+' 元':'的財物')+'，才不在返還範圍。');
 const steps=[...((both||selected==='removed')?[['先按日期核實與分類','請勸募主管機關依原核准用途、處分生效日、給付或支用及證據核實；機關確認符合例外以前，不自行排除返還。從未獲許可的情形不能套這個例外。']]:[]),common,notice];
 return {direct:true,guarded:true,category:'公益勸募｜返還財物',title:'先停用，再核對要退還的款物',summary,steps,refs:[ref(7),ref(22)],fundraisingPermitReturnContext:true,...(both?{choiceHeading:'目前是沒有許可，還是原有許可已被撤銷或廢止？',choices:[{label:'從未取得勸募許可',question:'公益勸募一直未取得許可，已收到款物，現在怎麼返還？'},{label:'原勸募許可被撤銷或廢止',question:'公益勸募原許可已撤銷或廢止，已收款物，現在怎麼返還？'}]}:{})};
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedFundraisingPermitReturn=route;
})(typeof window!=='undefined'?window:null);
