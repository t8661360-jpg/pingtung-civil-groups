(function(root){
'use strict';
const ref=(n)=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const baseRefs=[16,17,18,19].map(ref);
const single=['同一社的每股金額須一致','每股可訂新臺幣6元到150元，兩端都含；不能讓不同社員按不同面額。'];
const own=['個人認股與首次繳款分開','每位社員至少認一股，不得超過股金總額20%；第一次繳款不得低於本人所認股款的四分之一。'];
const setoff=['不能把認股款和個人債權直接抵銷','已認未繳股金，社員不能以對合作社或其他社員的債權抵銷；已繳股金也不能拿去抵銷本人欠合作社或其他社員的債務。'];
const allocated=['合作社可撥充本人應得的股息、結餘','如有欠繳，合作社得以該社員依法已應得的股息及結餘撥充，不等於社員可自行抵銷，也不代表社方可在沒有依法可分配金額時先當成已繳。'];
function make(t,s,steps,state,refs=baseRefs){return {direct:true,guarded:true,category:'合作社｜社股與股款',title:t,summary:s,steps,refs,coopShareAmountState:state};}
function money(n,u){const x=Number(n)*(u==='萬'?10000:1);return Number.isSafeInteger(x)&&x>=0&&x<=1e9?x:null;}
function route(q,prev){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>330||/credit|除名|欠薪|股金退還|股金繼承|轉讓|解散|退社|入社|金融|信用合作社(?:要|的)|準社員|帳戶|借款/.test(t))return null;
 if(/(?:普通|一般)協會/.test(t)&&/常年會費/.test(t)&&/合作社每股/.test(t)&&/不能|能用|能不能|可以/.test(t))
  return make('普通協會會費不套合作社社股面額','不用每股6至150元規定。那是普通合作社社股；一般協會的入會費及常年會費，按會費規定及有效章程辦理。',[['看協會自己的章程','會費標準、繳納方式列於章程；涉及改費另按大會及主管機關核備規定辦理。']],null,[{title:'社會團體財務處理辦法第14條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=14'}]);
 if(/公積|公益/.test(t)&&!/每股|單股|認股|認購|首次股款|抵銷/.test(t))return null;
 const follow=prev?.ordinary&&/^更正/.test(t)&&/每股|單股/.test(t)&&/不變|只改/.test(t)&&!/另問|換題|公會|協會|信用合作社|改成信合社/.test(t);
 const scoped=/(?:普通|一般)合作社/.test(t)&&!/不是(?:普通|一般)合作社|信用合作社/.test(t.replace('不是信用合作社',''));
 if(!follow&&!scoped)return null;
 if(!/每股|一股|單股|認股|認購|股金|股款/.test(t))return null;
 const findFace=follow?t.match(/每股不是\d+(?:元)?[，,、]?(?:是|改成)(\d+)(?:元)?/):t.match(/(?:每股|一股|單股)(?:想|要|打算|初次|只能)?(?:可以|要|想)?(?:訂成|訂|定為|定|新臺幣|是)?(\d{1,5})元/);
 const face=findFace?Number(findFace[1]):null;
 const p=t.match(/(\d+(?:\.\d+)?)%/);
 const share=p?Number(p[1]):null;
 const k=t.match(/(?:第一次|首次|初次).{0,6}?(三成|四分之一)/);
 const paid=k?(k[1]==='三成'?0.3:0.25):(follow?prev.paid:null);
 const sum=t.match(/全社股金(?:總額)?(\d+(?:\.\d+)?)(萬|元)/);
 const num=t.match(/(?:某人|社員|甲|他)認(?:股)?(\d+(?:\.\d+)?)(萬|元)/);
 const total=sum?money(sum[1],sum[2]):null, proposed=num?money(num[1],num[2]):null;
 const steps=[single,own]; const out=[];
 if(face!==null)out.push('每股 '+face+' 元'+(face>=6&&face<=150?'在法定範圍內，仍須同一社一律。':'超出6至150元範圍，不可採用。'));
 if(share!==null)out.push('認全社股金 '+share+'% '+(share>20?'超過上限。':'沒有超過20%上限，仍要至少一股。'));
 if(total>0&&proposed!==null){const max=total/5;out.push('以總股金 '+total.toLocaleString('zh-TW')+' 元計，20% 是 '+max.toLocaleString('zh-TW')+' 元。'+(proposed<=max?'認 '+proposed.toLocaleString('zh-TW')+' 元未超上限，首次最低 '+(proposed/4).toLocaleString('zh-TW')+' 元。':'擬認 '+proposed.toLocaleString('zh-TW')+' 元已超上限。'));}
 if(paid!==null)out.push('首次繳'+(paid===0.3?'三成':'四分之一')+'達最低比例，但不會讓面額或認購上限的錯誤變合法。');
 if(/抵銷|欠繳|債權.*抵|股金能抵|股金.*欠/.test(t)){steps.push(setoff,allocated);if(!out.length)out.push('不能自行用個人債權抵股款。');}
 if(!out.length)return null;
 return make('把每股、認購比例與首期股款分開核對',out.join(''),steps,{ordinary:true,paid});
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedCoopShareAmount=route;
})(typeof window!=='undefined'?window:null);
