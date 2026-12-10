(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rule={title:'商業團體法施行細則第31、32條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'};
const d={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
const cash='(?:[1-9]\\d{2,7}元?|[一二兩三四五六七八九]千(?:[一二兩三四五六七八九](?:百)?|零[一二兩三四五六七八九]十?)?元?)';
function amount(raw){
 const s=raw?.replace(/元$/,'');if(!s)return null;
 if(/^\d+$/.test(s))return +s;
 const m=s.match(/^([一二兩三四五六七八九])千(?:(零)?([一二兩三四五六七八九])([百十])?)?$/);
 if(!m)return null;
 return d[m[1]]*1000+(m[3]?d[m[3]]*(m[2]?(m[4]==='十'?10:1):100):0);
}
function route(raw){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
 if(!t||t.length>430)return null;
 t=t.replace(/不是(?:公會會員資格之爭|在問入會)[,，。；;]?/g,'');
 if(/一般(?:社會團體|協會)|合作社|工業會|工業同業|職業公會|未加入|還沒加入|沒加入|欠費|停權|罰鍰|個資|全國商業總會|公會聯合會|不是(?:商業(?:同業)?公會|縣商業會)|不打算加入|要不要加入|是否應加入|是否要加入/.test(t))return null;
 const hasDues=/(?:常年)?會費|年費/.test(t);
 const plural=/兩(?:個|家|邊)(?:商業)?(?:同業)?公會|甲乙兩個(?:商業)?(?:同業)?公會|[二2]個(?:商業)?(?:同業)?公會|兩業.{0,10}各自.{0,5}公會|各自.{0,8}(?:商業)?同業公會/.test(t);
 const business=/公司|行號|商號|店家|兩種生意|兩業|二業/.test(t);
 const members=/(?:已經|已|真的|確實|都).{0,9}(?:加入|都有加)|公會也真的都有加|兩業都加入/.test(t);
 const dual=hasDues&&plural&&business&&members;
 const county=/(?:屏東縣|本縣|縣|市)商業會/.test(t)&&/直接(?:入會|加入|公司|會員)|直接公司會員/.test(t)&&/團體會員/.test(t)&&hasDues;
 const clips=t.split(/[。；;？！!?]/).filter(s=>/(?:縣|市)商業會|團體會員.*最低|最低.*團體會員/.test(s)).join('，');
 const lpat=new RegExp('團體會員(?:的)?(?:常年)?(?:會費|年費|所繳年費)?(?:所繳)?最低(?:額|金額|的)?(?:常年會費|會費|年費)?(?:為|是|有|要繳|繳)?('+cash+')(?![\\d〇零一二兩三四五六七八九千萬百十])','g');
 const beforeCorrection=new RegExp('(?:不是|並非)'+cash+'[，,](?:而)?是','g');
 const ppat=new RegExp('(?:而是|要繳|想收|收|定|訂|擬收)('+cash+')(?![\\d〇零一二兩三四五六七八九千萬百十])','g');
 const lows=[...new Set([...clips.matchAll(lpat)].map(m=>amount(m[1])))];
 const fees=[...new Set([...clips.replace(beforeCorrection,'而是').matchAll(ppat)].map(m=>amount(m[1])))];
 const low=lows.length===1?lows[0]:null,fee=fees.length===1?fees[0]:null;
 const same=/(?:等於|正好是|剛好是)(?:最低團體會員|團體會員最低)(?:的)?(?:年費|常年會費|最低年費|會費)/.test(clips)&&!/否|是否等於|不等於|不確定|假如|不清楚/.test(clips);
 const compare=county&&!/不確定|不清楚|不知道|還沒查|尚未查證/.test(clips)&&((low>0&&fee>0)||same);
 if(!dual&&!compare)return null;
 const refs=[],steps=[],headline=[];
 if(dual){
  const msg='公司或行號已加入兩個商業同業公會，常年會費各按所參加公會部分的業務狀況、依各會章程分開算，不是兩邊都按全公司營業額。';
  headline.push(msg);
  steps.push(['兩邊年費，各算各的','公司自行核算兩筆應繳金額，各附計算方法報各該公會；各該公會理事會分別通過後再繳。宗旨、資格或是否必須加入是另一個問題。']);
  refs.push(law(33),law(34),rule);
 }
 if(county){
  const cap=compare?(low>0&&fee>0
    ?(fee>low?'不可以：'+fee+' 元超過 '+low+' 元。':'可以就金額上限而言：'+fee+' 元'+(fee===low?'等於':'低於')+' '+low+' 元，沒有超額。')
    :'就金額上限而言，等於最低額可以，並未超過。'):(fee>0&&!(low>0)?'已知直接會員擬繳 '+fee+' 元，只需再確認各團體會員所繳的最低常年會費。':low>0&&!(fee>0)?'已知團體會員最低繳 '+low+' 元，只需再確認該直接會員擬繳常年會費。':'目前不能確定兩個金額；請只補能確認的直接會員擬繳常年會費及團體會員最低常年會費。');
  headline.push('縣商業會直接會員：'+cap);
  steps.push(['縣商業會直接會員是另一套','公司、行號直接會員的常年會費由縣（市）商業會章程訂定，不得超過各團體會員繳納常年會費的最低金額。不能把同業公會章程的年費分級拿來替代。']);
  refs.push(law(59));
 }
 if(dual&&/事業費/.test(t)){
  steps.push(['同業公會事業費，不是常年會費','決定或調整總額、每份金額及會員分擔份數，須由會員大會決議，不能由理事會自己定。依規定繳納的事業費，依法退會不能請求退還。其他費項或不合法徵收不能直接套這句。']);
  refs.push(law(35),law(36));
 }
 return {direct:true,guarded:true,category:'商業團體｜分開核算會費',title:'區分同業公會分算年費和縣商業會收費',summary:headline.join(' '),steps,refs,questionState:{focus:'commercial-dual-dues'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCommercialDualDues=route;
})(typeof window==='object'?window:globalThis);
