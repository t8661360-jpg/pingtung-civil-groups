(function(root){
'use strict';
const ref=(p,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const law=ref('D0050112','3-1','合作社法第3條之1');
const rule=ref('D0050113',5,'合作社法施行細則第5條：自行拓展');
const detail=(n)=>ref('D0050200',n,'合作社業務提供非社員使用辦法第'+n+'條');
const fmt=n=>n.toLocaleString('zh-TW');
const amt=(n,u)=>{
 const d='零一二三四五六七八九',units={十:10,百:100,千:1000};
 let v=0,x=0;
 if(/^\d+(?:\.\d+)?$/.test(n))v=Number(n);
 else for(const c of n){if(units[c]){v+=(x||1)*units[c];x=0;}else x=d.indexOf(c==='兩'?'二':c==='〇'?'零':c);}
 return (v+x)*(u==='萬'?10000:1);
};
const num='(\\d+(?:\\.\\d+)?|[零〇一二兩三四五六七八九十百千]+)(萬|元)';
function extract(t,p){const m=t.match(new RegExp(p+num));return m?amt(m[1],m[2]):null;}
function make(title,summary,steps,refs,tail={}){
 return {direct:true,guarded:true,category:'合作社｜非社員業務',title,summary,steps,refs,...tail};
}
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>500||!/非社員|未入社的人/.test(t))return null;
 if(/(?:不是|非屬|不涉及)非社員(?:服務|業務|使用)/.test(t))return null;
 if(/信用合作社|信合社|入社申請|退社|強制執行/.test(t))return null;
 if(/一般協會|普通協會/.test(t)&&/不是合作社|非合作社/.test(t)&&/直接套|適用|上限/.test(t))
   return make('一般協會不套合作社的非社員比例','不直接適用。30% 是《合作社法》對合作社自行拓展非社員業務的限制；協會對外服務須依其章程、實際業務與該業主管規定另行確認。',[],[law]);
 if(!/合作社/.test(t)||!/營業|收入|收益|分紅|分配|發展|拓展|代辦|委辦|委託/.test(t)||/協會/.test(t))return null;
 const unsure=/(?:不確定|不清楚|不知道).{0,15}(?:委託|委辦)|(?:有沒有|是否有).{0,8}(?:正式委託|委辦)/.test(t);
 const denied=!unsure&&/沒(?:有)?政府委託|沒有正式委託|不是(?:政府、?公益團體|政府及公益團體).{0,5}(?:委辦|委託)|不是(?:政府|公立學校|公益團體|公益機構).{0,8}(?:委辦|委託)|無(?:政府|公益團體)委託/.test(t);
 const authorized=!unsure&&!denied&&/(?:政府|公立學校|公益團體|公益機構).{0,10}(?:委託|委辦)/.test(t)&&!/是不(?:是)?|不確定/.test(t.slice(0,35));
 const develop=denied||/為拓展業務|自己拓展|自行拓展|發展需要|自己發展/.test(t);
 const total=extract(t,'(?:(?:當年度|當年|今年)(?:總)?(?:營業額)?|全部)(?:約|是|有|為)?');
 const ratioTotal=t.match(new RegExp('非社員(?:占)?(?:當年)?'+num+'(?:中的|裡的|的)'+num));
 const base=ratioTotal?amt(ratioTotal[1],ratioTotal[2]):total;
 const non=ratioTotal?amt(ratioTotal[3],ratioTotal[4]):extract(t,'非社員(?:使用的業務占|使用(?:的)?營業額|使用|業務占|收入|占|營業額)?');
 const net=extract(t,'(?:剩|淨收益(?:為|有|是)?|賸餘|後有)');
 const proposed=extract(t,'(?:想提|擬提|提列)'),
 hasPermit=/(?:已|已經)取得主管機關許可/.test(t),
 noPermit=/(?:未|尚未|沒有|還沒)取得主管機關許可/.test(t);
 const check=Number.isFinite(base)&&Number.isFinite(non)&&base>0&&non>=0&&non<=base;
 const max=!unsure&&authorized&&!develop?0.5:!unsure&&develop&&!authorized?0.3:null;
 let summary=max===0.5?'正式委託代辦先經主管機關許可，非社員業務上限是當年營業額的50%。':max===0.3?'自行拓展非社員業務，上限是當年營業額的30%，須經社員（代表）大會決議後報主管機關備查，不能只由理事會同意。':'先分清楚是否有政府或公益團體正式委託：委辦須許可、最多50%；自行拓展須由社員（代表）大會通過後備查、最多30%。';
 if(max===0.5&&noPermit)summary+='題述尚未取得許可，即使比例未超限，也不能先做。';
 if(max===0.5&&hasPermit&&!noPermit)summary+='題述已取得許可，仍依核准範圍辦理。';
 if(max!==null&&check){const cap=base*max;summary+='按當年 '+fmt(base)+' 元計，上限 '+fmt(cap)+' 元；題述 '+fmt(non)+' 元，'+(non>cap?'超過上限，不能按這個金額辦理。':'沒有超過上限，仍要符合業務範圍與程序。');}
 const steps=[['帳務獨立','只限章程所訂且法規可開放的業務；非社員業務帳務與社員使用業務要分開，以當年營業額計算限額，不看人數或前一年營業額。'],['非社員收益不能分紅','收入減成本與按比率分攤的管銷費後，決算後全數提列，公積最多為該收益的10%，其餘全列公益金，不能分給社員。'+(net>0&&/公積/.test(t)?'若淨收益 '+fmt(net)+' 元，公積最多 '+fmt(net/10)+' 元；若提到上限，公益金為 '+fmt(net-net/10)+' 元。'+(proposed!==null?'題述 '+fmt(proposed)+' 元'+(proposed>net/10?'超過公積上限。':'未超過公積上限。'):''):'')]];
 if(/解散|分掉/.test(t))steps.push(['解散也不分','非社員業務收益提列的公積與公益金，解散後仍不得分給社員，優先捐贈合作事業發展基金。']);
 const choice=max===null&&!/解散/.test(t)?{choiceHeading:'是否有正式的政府或公益團體委託？',choices:[{label:'正式委託代辦',question:'一般合作社有政府正式委託代辦非社員業務，'+(check?'當年度營業額'+base+'元，非社員收入'+non+'元，':'')+'上下限、許可及帳務如何辦理？'},{label:'自行拓展業務',question:'一般合作社自行拓展非社員業務，'+(check?'當年度營業額'+base+'元，非社員收入'+non+'元，':'')+'決議、備查及帳務如何辦理？'}]}:{};
 return make('先分委託代辦與自行拓展，收益不得分給社員',summary,steps,[law,rule,detail(5),detail(6),detail(7),...(/解散|分掉/.test(t)?[detail(8)]:[])],choice);
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedCoopNonmemberBusiness=route;
})(typeof window!=='undefined'?window:null);
