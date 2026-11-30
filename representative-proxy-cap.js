(function(root){
 "use strict";
 const normal=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:換題|換一題|換個問題|新題|新問題)[,，。:：；;]*/;
 const labels={social:'一般協會／社會團體',business:'商業同業公會',industrial:'工業同業公會',professional:'其他職業團體'};
 const sources={
   social:{title:'人民團體法第42條：社會團體的書面代理',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},
   business:{title:'商業團體法第19條：代理上限',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},
   industrial:{title:'工業團體法第19條：代理上限',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050103'},
   professional:{title:'人民團體法第38條：職業團體代理上限',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},
   election:{title:'人民團體選舉罷免辦法第7條：書面委託與專法優先',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'}
 };
 const pickId=/^櫃檯確認大會代理上限:(social|business|industrial|professional)$/;
 function route(question,previous){
   const raw=normal(question);if(reset.test(raw))previous=null;
   const q=raw.replace(reset,'');
   const tag=q.match(pickId)?.[1];
   if(tag&&!previous)return null;
   const t=q.replace(/(?:不是|並非|不談|不是問)(?:一般|普通)?(?:協會|社會團體|職業團體|自由職業公會|商業(?:同業)?公會|工業(?:同業)?公會|(?:理事|監事)會)/g,'');
   if(!q||q.length>440||/合作社|工會|股東會|農會|漁會|家長會|撤回|終止委託|職員(?:能不能|可以|可否)代|(?:董事|理事|監事)會/.test(t))return null;
   const hits=[/一般協會|社會團體|社團法人|協會/.test(t)&&'social',/商業(?:同業)?公會/.test(t)&&'business',/工業(?:同業)?公會/.test(t)&&'industrial',/職業團體|自由職業公會|職業公會/.test(t)&&'professional'].filter(Boolean);
   if(hits.length>1)return null;
   const intent=/(?:委託|代理|受託)/.test(t)&&/(?:會員代表|會員(?:代表)?大會|親自(?:出席|到)|到場|受託)/.test(t);
   const limit=/(?:上限|幾個|幾人|幾份|幾位|幾張|多少|半數|三分之一|超過|第二|每人|一人|一位)/.test(t)||/\d+(?:個|位|名|人)/.test(t)&&/\d+(?:份|位|名|張)/.test(t);
   const follow=!!previous&&/^(?:補充|更正|其實|我們是|是).{0,45}/.test(q)&&hits.length===1&&(!intent||limit);
   if(!tag&&!follow&&!(intent&&limit&&(hits.length||/會員代表/.test(t))))return null;
   const kind=tag||hits[0]||(follow?previous?.kind:null);
   const n0=t.match(/(?:親自(?:到場|出席|到)?|本人(?:出席|到)?|到場)(?:有|共|只有|的有)?(\d{1,5})(?:人|名|位|個)/)?.[1]??t.match(/(\d{1,5})(?:個人|個|人|位|名)(?:親自(?:出席|到)|本人(?:出席|到)|到場)/)?.[1];
   const p0=t.match(/(?:委託|代理|受託)(?:書)?(?:出席|到場)?(?:有|了|共|計|達|總共)?(\d{1,5})(?:份|位|名|人|張)/)?.[1]??t.match(/(?:收到|收了|拿了)(\d{1,5})(?:張|份)(?:書面|委託)/)?.[1]??t.match(/(\d{1,5})(?:份|張)(?:書面)?委託/)?.[1];
   const n=n0!=null?Number(n0):tag||follow?previous?.n:undefined;
   const p=p0!=null?Number(p0):tag||follow?previous?.p:undefined;
   const ctx={kind,n,p};
   const basis={
     social:'一般社會團體依人民團體法第42條，不能親自出席時，可以書面委託同一團體合格會員或代表，每位受託人最多代理一人；本條沒有公會的總量比例。',
     business:'商業同業公會依商業團體法第19條，書面委託同一公會其他會員代表，每位代表最多代理一人，全場代理不超過親自出席人數的半數。',
     industrial:'工業同業公會依工業團體法第19條，每位會員代表最多代理一人，全場代理不超過親自出席人數的半數。選舉或罷免依適用選務規定辦理書面委託。',
     professional:'其他職業團體若無專法另定，按人民團體法第38條以書面委託，總人數不得超過親自出席人數的三分之一；選舉或罷免還須核對選罷辦法第7條及專法。'
   };
   const steps=kind?[[labels[kind]+'的規則',basis[kind]]]:Object.keys(labels).map(k=>[labels[k],basis[k]]);
   const divisor=kind==='professional'?3:kind==='business'||kind==='industrial'?2:null;
   if(divisor&&Number.isInteger(n)&&n>0){
     const max=Math.floor(n/divisor);
     const report=Number.isInteger(p)?'，'+p+' 份委託'+(p>max?'超過這個總上限。':'未超過這個總上限。'):'。';
     steps.push(['用親自出席人數算總上限',n+' 人親自出席，最多 '+max+' 人可以依法代理'+report+'這只比較總量，不代表每張委託都有效或會議一定成會。']);
   }
   steps.push(['委託、出席與投票分開核對','先核對代理人及委託人資格、委託文件和每人受託份數；簽到要區分親自出席與有效代理，不把同一人或同一權利重複算。全體應出席人數與議案種類另影響成會及表決，不只看委託張數。']);
   return {direct:true,category:'會員代表大會｜委託及出席',questionState:{focus:'representative-proxy-cap'},proxyCapContext:ctx,
     title:kind?labels[kind]+'的會員代表委託上限':'會員代表可依法委託；總上限要先看團體類型',
     summary:kind?basis[kind]:'如果是商業或工業同業公會，委託總量上限是親自出席人數的半數，不是三分之一。其他職業團體要查是否有專法；一般社會團體另按自己的規則。',
     refs:(kind?[sources[kind]]:Object.keys(labels).map(k=>sources[k])).concat(sources.election),steps,
     ...(!kind?{choiceHeading:'這是哪一類團體的會員代表大會？',choices:Object.keys(labels).map(k=>({label:labels[k],question:'櫃檯確認大會代理上限:'+k}))}:{})};
 }
 function protectLegacy(answer){
   return function(q,ctx){
     const prior=answer.call(this,q,ctx);
     if(prior?.questionState?.focus!=='cross-1130r12'||!String(prior?.title??'').includes('公會另有三分之一上限'))return prior;
     return route(q)||route('會員代表可以委託別的代表出席嗎，限幾個');
   };
 }
 if(typeof module==='object'&&module.exports){module.exports=route;module.exports.protectLegacy=protectLegacy;}
 else {
   root.verifiedRepresentativeProxyCap=route;
   if(typeof root.verifiedRoundAnswer==='function')root.verifiedRoundAnswer=protectLegacy(root.verifiedRoundAnswer);
 }
})(typeof window==='object'?window:globalThis);
