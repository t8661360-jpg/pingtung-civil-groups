(function(root){
'use strict';
const GROUP=/(?:商業(?:同業)?公會|(?:縣(?:市)?|直轄市|屏東縣)商業會|工商團體|工業同業公會)/;
const MONEY='([0-9零〇一二兩三四五六七八九十百千萬]{1,13})';
const CASH=/(?:付現|現金付|現金支付|付[給現]金|用現金|開支票|怎麼付|要怎.?付)/;
const FLOAT=/(?:[週周]轉金|零用金)/;
const DAY=/(?:日常|平常|平日|平時|普通日常|小額|買東西)/;
const sref=(n,t)=>({title:t,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno='+n});
function amount(s){
 if(/^\d+$/.test(s))return Number(s);
 const mixed=/^(\d+)萬(?:零?(\d+))?$/.exec(s);
 if(mixed&&Number(mixed[2]??0)<10000)return Number(mixed[1])*10000+Number(mixed[2]??0);
 const aliases='零一二三四五六七八九';let total=0,section=0,digits=null,last=100000;
 for(const ch of s.replace(/[兩〇]/g,c=>c==='兩'?'二':'零')){
  if(ch==='萬'){if(total||last===100000&&digits===null)return null;total=(section+(digits??0))*10000;section=0;digits=null;last=10000;continue;}
  const unit={十:10,百:100,千:1000}[ch];
  if(unit){if(unit>=last)return null;section+=(digits??1)*unit;last=unit;digits=null;continue;}
  const d=/^\d$/.test(ch)?Number(ch):aliases.indexOf(ch);if(d<0)return null;
  if(digits!==null&&digits!==0)return null; digits=d;
 }
 const n=total+section+(digits??0);return n>0?n:null;
}
function amounts(text,patterns){
 const vals=[];
 for(const pat of patterns)for(const m of text.matchAll(new RegExp(pat,'g'))){
  const a=amount(m[1]);if(Number.isSafeInteger(a)&&a>0)vals.push(a);
 }
 const unique=[...new Set(vals)];return unique.length===1?unique[0]:null;
}
const nf=n=>n.toLocaleString('en-US');
function route(raw){
 let t=String(raw??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
 if(t.length>420||!GROUP.test(t)||!FLOAT.test(t)||!/週轉金|周轉金/.test(t))return null;
 if(/公益勸募|勸募所得|募捐|合作社|工會|職業公會|補助款|買賣不動產|抵押|捐款/.test(t)||/(?:不是|並非)(?:商業(?:同業)?公會|工商團體)/.test(t))return null;
 const wantsPay=CASH.test(t)&&DAY.test(t);
 const wantsPool=/(?:[週周]轉金)(?:上限|總共|總額|額度|總金額|最高|有多少|能留|可以留)/.test(t);
 const wantsPrivate=/(?:個人|私人|私人的)(?:戶頭|帳戶|戶|錢包)/.test(t)&&/會費|財務收入|收款/.test(t);
 if(!wantsPay&&!wantsPool&&!wantsPrivate)return null;
 const removed=t.replace(new RegExp('(?:並不是|不是|原本是|從)'+MONEY+'(?:元|塊(?:錢)?)?(?=[，。,；;！!？?]|更正|改成|改為)','g'),'');
 // The float's stock and the disbursement from it are different amounts.
 const withoutPool=removed.replace(new RegExp('(?:[週周]轉金)(?:總共(?:有|為|是)?|總額(?:為|是)?|額度(?:為|是)?|總金額(?:是|為)?|共計|共|總數(?:為|是)?|上限(?:是|為)?)'+MONEY+'(?:元|塊(?:錢)?)?','g'),'週轉金總額');
 const end='(?:(?:元|塊(?:錢)?)|(?=[，。,；;！!？?]|$))';
 const dis=amounts(withoutPool,[
 '(?:一筆|這筆)(?:日常開支(?:金額)?(?:是|為)?|日常支出(?:金額)?(?:是|為)?)?(?:正好|剛好|恰好|整整|為|是)?(?:新臺幣|新台幣)?'+MONEY+end,
 '(?:開支|支出|金額|買東西|更正為|更正是|改成|改為|更正，)[:：，,]?(?:從|正好|剛好|恰好|整整|為|是)?(?:新臺幣|新台幣)?'+MONEY+end
 ]);
 const pool=amounts(removed,['(?:[週周]轉金)(?:總共(?:有|為|是)?|總額(?:為|是)?|額度(?:為|是)?|總金額(?:是|為)?|共計|共|總數(?:為|是)?|上限(?:是|為)?)'+MONEY]);
 const lines=[];
 if(wantsPay){
  let wording='日常開支一筆不超過 10,000 元（含剛好 10,000 元），可以從合法週轉金付現；超過就不能付現，應以劃線抬頭支票直接付給受款人。';
  if(dis!==null)wording=dis<=10000?'這一筆 '+nf(dis)+' 元，若是日常開支且週轉金已合法設置，可以由週轉金付現。':'這一筆 '+nf(dis)+' 元，超過 10,000 元，不能付現；應以劃線抬頭支票直接付給受款人。';
  if(pool!==null&&pool>100000&&dis!==null&&dis<=10000)wording='這一筆 '+nf(dis)+' 元本身符合小額現金付款門檻，但你說的週轉金總額超限，不能把這筆超額週轉金當成已合法設置。先將週轉金調整到合法額度並依程序交付保管。';
  lines.push(['單筆日常付款',wording]);
 }
 if(wantsPool||wantsPay){
  let wording='週轉金總額不得超過 100,000 元，由理事會通過後交財務人員保管。';
  if(pool!==null)wording='週轉金總額 '+nf(pool)+' 元，'+(pool>100000?'超過上限，不可按這個金額設置，即使理事會通過也不行。':'未超過 100,000 元上限，但要經理事會通過並交財務人員保管。');
  lines.push(['週轉金總額',wording]);
 }
 if(wantsPrivate)lines.push(['會費收入','不可以放入會計、理事長或其他個人的帳戶；除依法設置的週轉金，應隨收隨存於團體的銀行或中華郵政帳戶。']);
 return {direct:true,guarded:true,title:'工商團體週轉金總額與單筆現金付款分開算',category:'商業團體｜週轉金與付款',summary:lines.map(x=>x[1]).join(' '),steps:lines,refs:[sref(25,'工商團體財務處理辦法第25條：週轉金、現金支出與收入存放')],questionState:{focus:'commercial-float-cash'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialFloatCash=route;
})(typeof window==='undefined'?globalThis:window);
