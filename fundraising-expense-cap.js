(function(root){
'use strict';
const refs=[{title:'公益勸募條例第17條：必要支出級距及捐物時價',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050138&flno=17'},{title:'公益勸募條例施行細則第2、12、13條：折算及未變現例外',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050146'}];
const num={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};const small={十:10,百:100,千:1000};
function base(s){
 if(!s)return 0;if(/^\d+$/.test(s))return Number(s);
 let out=0,n=0;for(const x of s){if(x in num)n=num[x];else if(x in small){out+=(n||1)*small[x];n=0;}else return NaN;}return out+n;
}
function parse(s){
 let out=0;for(const [unit,value] of [['億',1e8],['萬',1e4]]){const idx=s.indexOf(unit);if(idx>=0){out+=base(s.slice(0,idx))*value;s=s.slice(idx+1);}}out+=base(s);return Number.isSafeInteger(out)&&out>0&&out<=1e11?out:null;
}
const money='(?:[0-9零〇一二兩三四五六七八九十百千]+億)?(?:[0-9零〇一二兩三四五六七八九十百千]+萬)?(?:[0-9零〇一二兩三四五六七八九十百千]+)?';
const after='(?:是|為|有|正好|剛好|共|計|約|合計|已折算為|總計|新臺幣|新台幣|大約)*';
const get=(t,p)=>{
 const m=t.match(new RegExp(p+after+'('+money+')(?:元|整)?'));
 return m&&m[1]?parse(m[1]):null;
};
const fmt=n=>n.toLocaleString('en-US')+' 元';
const formula=['三級上限','一千萬元以下：所得的15%。超過一千萬元至一億元：150萬元加上超過一千萬元部分的8%。超過一億元：870萬元加上超過一億元部分的1%。'];
const val=['捐贈物品','可直接依勸募用途使用的物品，以捐贈當時時價折算；其他可折價的動產或不動產，在處分變現前不列入必要支出比率計算。已折入的不要加算第二次。所算的是上限，仍只能列合法、實際必要的勸募活動支出。'];
function ans(title,summary,steps){return {direct:true,guarded:true,category:'公益勸募｜必要活動支出',title,summary,steps,refs,questionState:{focus:'fundraising-expense-cap'}};}
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/(?<=\d),(?=\d)/g,'').replace(/\s+/g,'');
 if(!t||t.length>330)return null;
 if(/不是公益(?:勸募|募款)|非公益勸募/.test(t)&&/補助/.test(t)&&/行政費|活動費|核銷/.test(t))
   return ans('政府補助的行政費，不套勸募15%','對，不能套用。依該補助案的核定函、准列費用及適用的核銷規定。',[['先核對核定項目','行政費能不能列、額度與憑證，應以該案文件及補助機關規範為準，不用勸募活動必要開支規定代替。']]);
 if(!/公益(?:勸募|募款)|依法許可.{0,4}勸募/.test(t)||!/必要.{0,8}(?:費用|開支|支出)|(?:勸募|募款).{0,7}(?:費用|開支|支出).{0,8}(?:上限|最高|最多)|(?:支出|開支).{0,4}上限/.test(t))return null;
 if(!/必要|上限|最高|最多|捐贈當時/.test(t)||/單筆|哪個三十日|未獲許可/.test(t))return null;
 const body=t.replace(/不是(?:超過)?(?:一千萬(?:元)?(?:現金)?(?:整)?|計畫服務支出)/g,'');
 const cash=get(body,'現金'), goods=get(body,'(?:捐贈當時價值|捐物時價|物品時價|捐物價值)');
 const mixed=/(?:另有|另外還有|再加|加上).{0,12}捐物|沒有重複計/.test(body)&&!!cash&&!!goods;
 const direct=/不須變現|不用變賣|直接依勸募用途使用|可直接使用/.test(body)&&!/不能直接使用|不可以直接使用/.test(body);
 const unconverted=/尚未變現|未處分變現|還沒賣|尚未變賣/.test(body)&&/不動產|其他動產|未必能直接使用/.test(body);
 const capFor=n=>n<=1e7?n*0.15:n<=1e8?1.5e6+(n-1e7)*0.08:8.7e6+(n-1e8)*0.01;
 if(mixed&&!direct&&!unconverted)return ans('先確認捐物是否可直接使用','若物品不須變現且能依勸募用途直接使用，以上兩項合計 '+fmt(cash+goods)+' 計，上限 '+fmt(Math.floor(capFor(cash+goods)+1e-6))+'；若屬其他動產或不動產且尚未變現，不先加進去，只按已知現金算上限 '+fmt(Math.floor(capFor(cash)+1e-6))+'。',[val,formula]);
 const combined=mixed&&direct&&!unconverted;
 const onlyCash=/(?:無|沒有|並無|沒收到|沒收)物資|全是現金|只有現金/.test(body)&&!goods&&!!cash;
 const total=combined?cash+goods:mixed&&unconverted?cash:get(body,'(?:總所得|全部所得|全部勸募所得|勸募所得|公開公益募款.{0,3}收到|公益募款.{0,4}收到|(?:公益勸募|公益募款).{0,5}(?:募到|募得|募了))')||(onlyCash?cash:null);
 if(!total)return ans('先核對勸募總所得再代算','需要這次許可活動可列入計算的全部所得。請補充總額或捐物性質，不用提供捐贈者個資。',[formula,val]);
 const cap=capFor(total),detail=total<=1e7?'所得 × 15%':total<=1e8?'150萬元 + 超過一千萬元部分 × 8%':'870萬元 + 超過一億元部分 × 1%';
 const allowed=Math.floor(cap+1e-6);
 const added=onlyCash&&get(body,'(?:如果|假如|若)(?:又|再)?多募');
 const alternate=added&&total+added<=1e11?total+added:null;
 const compare=/估計|目標|可能/.test(body)?null:alternate;
 return ans('按勸募所得級距計算必要活動支出','以總所得 '+fmt(total)+' 算，必要勸募活動支出上限 '+fmt(allowed)+'（以整元計）。'+(compare?'如果按題意再增加 '+fmt(added)+'，總所得為 '+fmt(compare)+'，上限是 '+fmt(Math.floor(capFor(compare)+1e-6))+'。'+(compare>1e7&&compare<=1e8?'第二級只將超過一千萬元的部分乘8%，不是整筆乘8%。':''):''),[
  ['算法',(combined?'現金 '+fmt(cash)+' 加捐贈時的物品價值 '+fmt(goods)+'。 ':'')+detail+'。'],val
 ]);
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedFundraisingExpenseCap=route;
})(typeof window!=='undefined'?window:null);
