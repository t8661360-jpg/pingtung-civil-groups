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
 function professionalNumericCap(raw,previous){
   const t=normal(raw).replace(/(?:非|不是|並不是|並非)(?:勞工)?工會/g,'');
   if(!t||t.length>260||/理事會|監事會|商業|工業|合作社|社會團體|一般協會|工會|有專法|另有專法|醫師|護理|藥師|會計師|律師|改選|罷免|候選人/.test(t.replace(/無(?:另外)?專法/g,'')))return null;
   const follow=previous?.scope==='professional-numeric-proxy'&&/^(?:只)?更正/.test(t)&&!/換題|另問|新題|另一場/.test(t);
   if(!follow&&(!/職業團體|自由職業(?:這類)?公會|自由職業這類公會/.test(t)||!/會員(?:代表)?大會|職業這類公會/.test(t)))return null;
   if(!/委託|代理/.test(t)||!/上限|最多|超過|全算|全採|可算|幾份|幾人|合格|有效/.test(t))return null;
   const digit=x=>{if(/^\d+$/.test(x))return +x;const a={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}, k=x.indexOf('十');return k<0?a[x]:(k?a[x[0]]:1)*10+(x[k+1]?a[x[k+1]]:0);};
   const n='(\\d{1,5}|[一二兩三四五六七八九]?十[一二兩三四五六七八九]?|[零一二兩三四五六七八九])';
   const find=(pats)=>{const vals=new Set(pats.flatMap(p=>[...t.matchAll(new RegExp(p,'g'))].map(m=>digit(m[1]))));return vals.size===1?[...vals][0]:undefined;};
   const n0=find(['(?:親自出席|親到|本人(?:到|出席)?|來了)(?:人數為|是|有|:)?'+n+'(?!\\d)']);
   const p0=find(['(?:代理|委託)(?:只有|共|是|改為|有|書)?'+n+'(?:份|張)(?!\\d)','(?<!\\d)'+n+'(?:份|張)(?:書面|代開會)?(?:委託|代理)(?:書)?']);
   const a=n0??(follow?previous.n:undefined), b=p0??(follow?previous.p:undefined);
   if(a===undefined&&b===undefined)return null;
   const cap=a===undefined?undefined:Math.floor(a/3);
   const basis='適用人民團體法第38條且無優先特別法時，會員（代表）有事不能親到，可書面委託同團體有資格的其他代表；每人最多代理一位，全場不逾親自出席人數的三分之一。';
   return {direct:true,guarded:true,category:'職業團體｜會員大會代理',title:'用親自出席人數算代理上限',summary:cap===undefined?'要算上限，還缺這場親自到場的會員（代表）人數，不是全體名冊人數。':'親自出席 '+a+' 人，總代理上限 '+cap+' 人，不是用全體名冊數除以三。'+(b===undefined?'':'已有 '+b+' 份，'+(b>cap?'超過數字上限 '+(b-cap)+' 份，不能全數採計。':'未超過數字上限，仍須核對每份有效性。')),steps:[['核對資格和有效書面',basis+' 不因這個算式就認定會議或決議有效。']],refs:[sources.professional],proxyCapContext:{scope:'professional-numeric-proxy',n:a,p:b},questionState:{focus:'professional-numeric-proxy'}};
 }

 function route(question,previous){
   const directProf=professionalNumericCap(question,previous);if(directProf)return directProf;
   const raw=normal(question);if(reset.test(raw))previous=null;
   const q=raw.replace(reset,'');
   const tag=q.match(pickId)?.[1];
   if(tag&&!previous)return null;
   const t=q.replace(/(?:不是|並非|不談|不是問)(?:一般|普通)?(?:協會|社會團體|職業團體|自由職業公會|商業(?:同業)?公會|工業(?:同業)?公會|(?:理事|監事)會)/g,'');
   const sameRound=previous?.scope==='commercial-guild-quorum'&&/同(?:一)?次(?:會員(?:代表)?大會|大會)|同一場(?:會員(?:代表)?大會|大會|補充|更正|[,，；;])|剛才的?(?:那場)?(?:會員(?:代表)?大會|大會)|同一個公會.{0,10}(?:剛到|改成|現在)/.test(t)&&!/另(?:一|場)|不同場|另一場|不是同一|不是剛才|改問.{0,5}(?:合作社|工業|職業|協會)|新一場|隔天|下次|下週/.test(t);
   const explicitlySettled=/(?:已)?(?:撤回|排除|取消).{0,11}(?:不算|未算|不計入|不計算|排除)/.test(t)&&!/怎麼撤回|如何撤回|可以撤回嗎|可否撤回|能否撤回/.test(t);
   if(!q||q.length>440||/合作社|工會|股東會|農會|漁會|家長會|職員(?:能不能|可以|可否)代|(?:董事|理事|監事)會/.test(t)||(/撤回|終止委託/.test(t)&&!(sameRound&&explicitlySettled)))return null;
   const hits=[/一般協會|社會團體|社團法人|協會/.test(t)&&'social',/商業(?:同業)?公會/.test(t)&&'business',/工業(?:同業)?公會/.test(t)&&'industrial',/職業團體|自由職業公會|職業公會/.test(t)&&'professional'].filter(Boolean);
   if(hits.length>1)return null;
   if(hits[0]==='business'||sameRound&&!hits.length){const bounds=guildBounds(t,sameRound?previous:null);if(bounds)return bounds;}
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
 const excludedOrg='(?:一般|勞動|信用)?合作社|信合社|工業(?:同業)?公會|商業(?:同業)?公會|職業公會|公司';
 const denial=new RegExp('(?:不是|並非|非屬|不屬於)(?:在問|問的是|一般)?(?:'+excludedOrg+')','g');
 const unrelatedTo=new RegExp('(?:跟|和|與)(?:'+excludedOrg+')(?:一點)?(?:沒有關係|沒關係|無關|不相干)','g');
 const qty=s=>{if(!s)return null;if(/^\d+$/.test(s))return Number(s);const v=x=>'零一二三四五六七八九'.indexOf(x==='兩'?'二':x);if(s.includes('十')){const [a,b]=s.split('十');return (a?v(a):1)*10+(b?v(b):0);}return v(s);};
 const n='([0-9]{1,3}|[一二兩三四五六七八九十]{1,3})';
 function guildBounds(t,old){
   if(!old&&!/(?:會員(?:代表)?大會|會員代表|代表.{0,5}核定名冊)/.test(t)||!/(?:委託|代理|受託|有效書面|[0-9一二兩三四五六七八九十]+(?:份|張)書面.{0,6}未核)/.test(t)||!/改章|修章|(?:修改|變更)章程|章程(?:變更|修改)|預算|普通(?:議|提)?案|一般(?:議|提)?案|表決門檻|成會|能(?:不|否|夠)|可(?:以|否).{0,5}(?:開|議|表決|投)|夠不夠/.test(t)&&!(old&&/據實記|怎麼記|如何記錄|還是.{0,8}(?:兩案|同一案)/.test(t)))return null;
   const unit='(?:位|名|個|人)';
   const first=(...patterns)=>{for(const p of patterns){const m=t.match(new RegExp(p));if(m)return qty(m[1]);}return null;};
   const roster=first(
     '(?:應出席|應到|合法名冊|核定名冊|名冊|全體(?:會員代表)?|原名冊)(?:有|為|共|計)?'+n+unit,
     n+unit+'(?:代表|會員代表)?(?:應出席|應到|在核定名冊|列冊|核定)',
     n+unit+'(?:有資格的|合法的)(?:會員)?代表','(?:代表總數|合格名冊|這場名冊)(?:有|為|共|計)?'+n+'(?=[,，、;；。]|$)', '(?:^|[,，、;；。])'+n+'名冊(?=[,，、;；。]|$)')??old?.roster;
   const explicitPersonal=first(
     '(?:親自(?:出席|到場|到)?|本人(?:親自)?(?:出席|到場|到)?|實際親到)(?:有|共|計|只有|僅|只|為|變成|改成)?'+n+unit,
     n+unit+'(?:會員代表|代表)?(?:自己來|自己到|自到|自行來|親到|親自(?:到場|出席|到)|本人(?:親自)?(?:出席|到場|到))',
     '(?:現場|目前|現在|當場)(?:有|只|實際)?'+n+'(?:位|名|人)?(?:會員代表|代表)?本人(?=[,，、;；。]|$)',
     '(?:現場|目前|現在|當場)?'+n+'本人(?:親自)?(?:到了?|出席)(?=[,，、;；。]|$)',
     '本人(?:是|共|有|到了|到場了)'+n+unit);
   const vaguePersonal=first('實到(?:有|共|只有)?'+n+unit+'(?:會員)?代表');
   const personal=explicitPersonal??vaguePersonal;
   const vague=explicitPersonal===null;
   if(!Number.isInteger(roster)||roster<1)return null;
   const refs=[sources.business,{title:'商業團體法第16、18、29條：代表資格及成會門檻',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},{title:'商業團體法施行細則第16條：受託人簽到順序',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}];
   const cycle={scope:'commercial-guild-quorum',kind:'business',roster};
   if(!Number.isInteger(personal)){
     if(!old)return null;
     return {direct:true,category:'商業同業公會｜代理、成會及表決',title:'同一場會員大會：還要確認現在本人出席幾位',summary:'同一場大會先沿用 '+roster+' 位合格名冊人數。普通案至少 '+(Math.floor(roster/2)+1)+' 位有效出席，修章至少 '+Math.ceil(roster*2/3)+' 位。您還沒有確認現在有幾位本人出席，不以先前的數字判定能表決。',steps:[['先補本人數，不重問名冊','請確認現在有幾位合格代表親自到場。代理總量最多是本人出席人數的一半，符合書面及資格的代理才計入；名冊有更正再換算。']],refs,proxyCapContext:cycle,questionState:{focus:'commercial-guild-proxy-quorum-count'}};
   }
   if(personal<0||personal>roster)return null;
   const rawProxies=first('(?:收到|收了|另有|另外有|另|有|拿了)'+n+'(?:份|張)(?:書面)?(?:有效|合格|已核對合格的)?(?:委託|代理)','(?:合格)?(?:委託|代理)(?:書)?(?:有|共|計)?'+n+'(?:份|張)', n+'(?:份|張)(?:書面)?(?:合格|有效|已核對合格的)?(?:委託|代理)');
   const good=first(n+'(?:份|張)(?:已核對(?:均)?合格的?|經查核(?:均)?合格的?|合格的?|有效的?)(?:書面)?(?:委託|代理)',n+'(?:份|張)有效書面(?=[,，、;；。]|$)',n+'(?:份|張)合法(?:書面)?(?:委託|代理)',n+'(?:份|張)(?:是|皆為|已核實|核實)?(?:仍)?有效的?書面(?:委託|代理)?(?=[,，、;；。]|$)');
   const changed=/委託人.{0,12}(?:本人到了|自己(?:也)?到|親自(?:也)?到|後來(?:也)?到)|(?:離席|先走|退場|中途離開|親自(?:又|也)到)/.test(t);
   const disputed=/重複|超額|未核|沒核|沒簽|未簽|有爭議|非代表|不是代表|助理|無效|口頭(?:委託|授權)|空白/.test(t.replace(/(?:沒有|無|不曾|並未)(?:互相|任何)?重複/g,''));
   const limit=Math.min(Math.floor(personal/2),roster-personal);
   const cap=Math.min(limit,Number.isInteger(rawProxies)?rawProxies:limit);
   const floor=Number.isInteger(good)&&!disputed&&!changed?Math.min(cap,good):0;
   const lo=personal+floor,hi=personal+cap;
   const ordinary=Math.floor(roster/2)+1,amend=Math.ceil(roster*2/3);
   if(vague&&(hi>=ordinary||changed))return null;
   const state=(need)=>changed?'現場人數已有變動，先重算有效出席，不把同一代表的本人出席和代理算兩次。':hi<need?'即使把可計入的代理加到上限，也不夠。':lo>=need?'依已知且有效的出席數，已達出席門檻；不代表議案已通過。':'有可能達門檻，但須先核對實際有效代理，不先表決。';
   const summary=changed?'委託人後來親自出席，要依實際在場情況重新核算，不將同一人的本人出席和委託重複計入。':roster+' 位有資格的代表，普通案至少 '+ordinary+' 位出席，修章至少 '+amend+' 位出席。'+(vague?'即使將你說的 '+personal+' 位全視為本人出席，最多也只到 '+hi+' 位。':lo===hi?'按現有條件計入 '+hi+' 位。':'先確定 '+lo+' 位，依所述人數最多 '+hi+' 位。')+(hi<ordinary?'兩種都不足，不要進行表決。':hi<amend?'修章不足；普通案須照下方核對。':'是否成會與通過議案是兩件事。');
   const details=changed?'請分開登記本人到場及有效代理，並重新計算上限；不接受公司助理只憑委託就算公會代表。':(vague?'把 '+personal+' 位都當親自出席估上限時，':personal+' 位代表親自出席，')+'依法最多 '+limit+' 位代理。'+(Number.isInteger(rawProxies)?'已知 '+rawProxies+' 份委託不等於全部有效。':'尚未核清的委託不能先算入。');
   const steps=[
     ['先核對代理後算出席',details+'限書面委託同一公會的其他合格會員代表；每人只能代理一人。整體上限依合格受託人簽到順序計算，超出部分不算；不是比誰早交委託書。'],
     ['普通案，例如通常的年度預算', '至少 '+ordinary+' 位有效出席；'+state(ordinary)+'成會後，普通案還要出席者過半同意。'],
     ['變更章程，包括修章程明定的會費條款', '至少 '+amend+' 位有效出席；'+state(amend)+'達出席門檻後，此類議案才以有效出席者三分之二以上同意計算。'],
     ['不能用補簽或合併議案代替程序','不要把未核對的代理、已失去資格的舊代表、沒有依法派為代表的公司助理或重複席次算進去。先確認依法通知及議程；紀錄照實寫。']
   ];
   if(/先做哪|先後順序|投票先|書面.{0,6}未核/.test(t)){
     steps.unshift(['辦理順序：先核對會員代表名冊，再認定成會，最後逐案投票','確認本場有權出席的會員代表名冊、本人及每份書面委託。預算和修改章程的會費規定是不同議案，依各自的出席及同意門檻處理；沒有表決的項目照實記載，不事後補簽成已通過。']);
   }
   if(!changed&&lo===hi&&lo>=ordinary)steps.push(['同意票怎麼算','若本案有效出席確為 '+lo+' 位，普通案至少 '+(Math.floor(lo/2)+1)+' 票同意。'+(lo>=amend?'修章至少 '+Math.ceil(lo*2/3)+' 票同意。':'因修章未達出席門檻，不能只算同意票。')]);
   return {direct:true,category:'商業同業公會｜代理、成會及表決',title:'先算公會大會有效出席，再分預算和修章門檻',summary,steps,questionState:{focus:'commercial-guild-proxy-quorum-count'},refs,proxyCapContext:cycle};
 }

 const notJoint=/(?:不是|並非|非屬|不開)(?:理[、及與]?監事(?:會議)?|理事監事)?聯席(?:會議|會)?/g;
 function verifiedAssociationNegation(q,previous){
   const input=normal(q);if(!input||input.length>330)return null;
   const continuation=!!previous&&/^(?:補充|更正|那|剛剛)/.test(input)&&/(?:視訊|連線|通話)/.test(input)&&/(?:算.{0,5}出席|算進|點人數|斷線|中斷)/.test(input)&&!/(?:協會|社會團體|合作社|公會|理事會|監事會|大會)/.test(input);
   const raw=continuation?previous+'；'+input:input;
   const orgClean=raw.replace(denial,'').replace(unrelatedTo,'');
   const t=orgClean.replace(notJoint,'');
   const explicitJoint=/(?:確實是|這一場是|開的是|本次是)(?:理監事|理事監事)聯席/.test(t)&&/寄.{0,8}(?:票|表決)|代投|代理/.test(t);
   if((orgClean===raw&&t===orgClean&&!explicitJoint)||!/(?:協會|社團(?:法人)?|社會團體)/.test(t)||new RegExp(excludedOrg+'|工會|農會|漁會|股東會|外國團體|解散|住戶大會').test(t))return null;
   const askVotes=/委託|代理|代投|代簽|寄.{0,8}(?:票|表決)|(?:表決票|選票).{0,6}寄|算.{0,8}出席|成會|點人數|簽到|出席加總/.test(t)||t!==orgClean&&/(?:夠不夠|可以開嗎|開得成|怎麼算|視訊|連線)/.test(t);
   const assembly=/(?:會員(?:代表)?大會|會員\(代表\)大會)/.test(t);
   const board=/理事會|監事會|理監事聯席|理監事會議/.test(t);
   const refs=[{title:'人民團體法第26、27、29、31、34、42條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},{title:'人民團體會務輔導辦法第10、11、12條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'}];
   if(!askVotes||(!assembly&&!board&&!/理事|監事/.test(t)))return null;
   if(assembly&&!board){
     const steps=[['一位受託者只能代理一人','不能同時拿兩份有效委託。先核對同一團體會員（代表）資格、書面委託及本人是否到場，不能看總張數就算全有效；不套工業或商業公會的代理總量比例。']];
     if(/審定|核准|批准|新會員|修章|章程|成會|表決|票數|當選/.test(t))steps.push(['成會和修章分開','先用審定的應出席會員（代表）名冊核對到場和有效委託。未取得會員資格者不能先算；還不知道應出席總人數及委託有效數，就不能斷定成會。一般依第27條，應出席者過半成會；章程變更須出席人數三分之二以上同意。']);
     if(/補選|選舉|監票|選票|封存/.test(t))steps.push(['補選和紙本票另外辦','補選按選舉辦法確認出席、資格及投票方式，不把修章的三分之二當選舉門檻。紙本開完票後依法封包並由會議主席和監票員驗簽，與會議紀錄分開留存。']);
     return {direct:true,category:'一般社會團體｜大會與代理',title:'一般協會會員大會：每人最多代理一人',summary:'這是一般社會團體，不適用工業、商業公會的代理總量上限。不能把兩份委託都算給同一人；先查合法出席，再分開算修章和選舉。',steps,refs:[...refs,{title:'人民團體選舉罷免辦法第5、7、13條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'}],questionState:{focus:'compound'}};
   }
   if(assembly&&board)return null;
   if(orgClean===raw&&!(board&&!assembly))return null;
   const isMon=/監事會/.test(t)&&!/理事會/.test(t);
   const joint=/聯席|理監事會議/.test(t);
   const label=joint?'理監事聯席會':isMon?'監事會':board?'理事會':'理事會或監事會';
   const role=isMon?'監事':'理事';
   const mark='(?:現任|在任|實際任職|全體|總共|共有)';
   const units='(?:席|人|位|名|個)';
   const cap=continuation?previous.replace(denial,'').replace(unrelatedTo,'').replace(notJoint,''):t;
   const all=qty(cap.match(new RegExp(mark+'(?:的)?'+role+'(?:有)?'+n+units))?.[1]
       ??cap.match(new RegExp(n+units+mark+role))?.[1]
       ??cap.match(new RegExp(n+units+role+'(?=有|中|共|只有|僅|[，,：:]|'+n+units+')'))?.[1]
       ??(board&&!joint?cap.match(new RegExp(mark+n+units+'(?=[，,、。；;])'))?.[1]:null));
   const live=qty(cap.match(new RegExp('(?:只有|僅|共)?'+n+units+'(?:'+role+')?(?:親自到|親自出席|親到|到會|出席|在(?:現場|場)|現場)'))?.[1]);
   const visual=/視訊|連線|通話|線上參與|遠端參加/.test(t);
   const status=continuation?input:t;
   const noCharter=/章程.{0,4}(?:沒有|未|沒寫|沒訂|不允許).{0,8}視訊/.test(status);
   const lawfulVisual=/依法(?:加入|採用|以)視訊|章程(?:明訂|允許|有規定|有寫|有訂).{0,8}視訊|公告允許視訊/.test(status)&&!noCharter;
   const v=qty(cap.match(new RegExp('(?:另(?:有)?)?'+n+units+'(?:依法加入|以|用|同步)?視訊'))?.[1]);
   const counts=!joint&&Number.isInteger(all)&&all>0&&Number.isInteger(live)&&live>=0&&live<=all;
   const step=[['先核對本人出席，再計人數','理事、監事應親自出席各該會議，不能找他人代理。寄委託書或表決票不列入出席；會議紀錄應如實記載。'+(joint?'理事與監事各自要過半，不能相加。':board?'只算本會的在任'+role+'；其他旁聽或列席者不計。':'理事會、監事會均要各自過半。')]];
   if(counts){
     const min=Math.floor(all/2)+1;
     const max=Number.isInteger(v)&&live+v<=all?live+v:null;
     const enough=max!==null&&lawfulVisual&&max>=min;
     let state=live+' 位已明確親自到場。';
     if(enough)state+='若這 '+v+' 位依法視訊且身分與實際參與均確認，'+live+' 位到場加視訊可算 '+max+' 位，達出席門檻。';
     else if(live<min)state+=noCharter?'若沒有適用的中央主管機關公告，仍只算現場 '+live+' 位，未達過半。':visual?'只算這 '+live+' 位時未達過半；須確認能否計入有效視訊，不能以寄票補足。':'所以未達過半，不成會。';
     else state+='已達出席門檻，但不代表議案已通過。';
     if((enough||live>=min)&&/表決|決議/.test(t)){
       const base=enough?max:live;
       state+='若當下為 '+base+' 位有效出席，採過半同意的議案至少須 '+(Math.floor(base/2)+1)+' 票；有不同適用規定時另核對。';
     }
     step.push(['用當屆在任名單計算',all+' 位'+role+'須至少 '+min+' 位有效出席。'+state]);
     if(visual&&/斷線|中斷/.test(t))step.push(['斷線時先核對有效出席','若斷線後只剩 '+live+' 位有效出席'+(live<min?'，低於門檻，應先暫停表決，恢復並確認出席後再處理。':'，也要按當時實際出席重新核對決議門檻。')+'在紀錄中保留中斷時點、出缺席與表決情況，不事後補登。']);
   }else step.push(['不要猜總席次','先確認在任人數及實際有效出席人數，才算過半門檻。不把會員大會的書面委託規則套到理事或監事會議。']);
   if(visual)step.push(['視訊不是代投',noCharter?'章程未訂視訊且沒有當時適用的中央主管機關公告時，不把電話或通話自行算出席。先查是否是有身分確認及即時參與的正式會議，與只聽通話或寄票分開。':'核對章程是否允許，或是否有適用的中央主管機關公告。符合規定、核實身分及實際參與的視訊出席，與寄票或代投不同；有選舉另確認選務規定。']);
   if(/決算|查帳|審帳|賬|帳|代簽|會計/.test(t))step.push(['未成會不要用他人代簽補程序','年度決算須經合法的監事會審核，按程序提大會。監事會若未合法成會，不能冒作監事同意或以理事長代簽；要依法重新召集。內部查核與把名冊對外提供是不同事情，不自行擴散。']);
   return {direct:true,category:'一般協會｜理監事出席',title:'一般協會'+label+'：不得委託出席或代投',boardAttendanceContext:board&&!joint?(continuation?previous:input):null,summary:board?'理事或監事要親自出席。缺席者的委託書或寄來的票，不能當成出席或拿來補足人數。':'若這是理事會或監事會，不能把委託書算成出席；只有會員大會另有書面代理規定。',steps:step,refs,questionState:{focus:'compound'}};
 }
 function supervisorQuorum(question,prior){
   const q=normal(question);
   const same=prior?.kind==='supervisor-quorum'&&/^(?:更正|補充|再問一下|那|剛才|剛剛)/.test(q)&&!reset.test(q);
   const t=q.replace(/(?:不是|不問|並非)(?:在問)?(?:會員大會|理事會|董事會)(?=[,、。;:!?]|是|$)/g,'');
   if(!t||t.length>310||/合作社|工會|公會|農會|漁會|財團法人|聯席|改選|罷免|除名|會費|決算|預算審查|補選|解散|視訊|連署|聯名/.test(t))return null;
   if(!/監事會|監事(?:們|的|在開|自己開).{0,5}會|監事們(?:可不)?可以開/.test(t)||/理事會|董事會|會員(?:代表)?大會/.test(t))return null;
   if(!same&&!/協會|社會團體|人民團體/.test(t))return null;
   if(!/過半|成會|能(?:開始|開)|可以(?:開|開始)|人數.{0,5}夠|可以?表決|表決|出席門檻|開得成|怎麼判斷/.test(t))return null;
   const N='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})',U='(?:個|位|名|人|席)';
   const qtyOf=(...rules)=>{for(const rule of rules){const m=t.match(new RegExp(rule));if(m){let n=qty(m[1]);if(Number.isInteger(n)&&n>=0)return n;}}return null;};
   const unknown=/(?:不知道|不確定|不清楚|未核對|還沒查到).{0,18}(?:總數|總共|總席次|應到)|(?:總數|總席次|應到).{0,10}(?:不知道|不清楚|不確定)/.test(t);
   const roster=unknown?null:qtyOf(
    '(?:監事|監事的)(?:有|一共有|一共|共有|總共有|總共|在任共|共)'+N+U,
    '(?:共有|總共|現任|監事總數(?:是|為)?|應到)'+N+U+'(?:現任|有資格的)?監事',
    N+U+'(?:現任|有資格的|在任)監事(?!本人)',
    N+U+'監事(?!本人)(?=裡|之中|中|[,、;。]|$)',N+'監事(?=[,、;。])'
   )??(same?prior.roster:null);
   const attendance=qtyOf(
    N+U+'(?:監事)?(?:本人(?:親自)?(?:到|來|出席)|親自(?:到|出席|進場)|真的到場|自己(?:到|來|進來)|親到)',
    '(?:到|實到|到場|出席)(?:共有|有|共|為|只有)?'+N+U+'監事本人',
    '(?:本人|親自|實際|實到)(?:到場|到|有|共)?'+N+U+'(?:監事)?(?:到場|出席|親自到|本人|[,、;。]|$)',
    '(?:有|到|只來|只有)'+N+U+'監事(?:到場|親到|親自出席)', '(?:現場|只有|親到)'+N+U+'(?:監事)?本人(?=加|另|[,、;。]|$)'
   );
   if(attendance===null||roster===null&&!unknown||roster!==null&&(roster<1||attendance>roster))return null;
   // Only subtract an explicit departure from a previously stated initial
   // count. Never promote the remaining attendance into the legal roster.
   const dep=t.match(new RegExp('(?:其中|原本在場的)'+N+U+'(?:監事)?(?:會議開始後|開會後|之後|後來)?(?:已經|已|先)?(?:離席|離場|先走)'));
   const d=dep?qty(dep[1]):0;
   if(!Number.isInteger(d)||d>attendance||d!==0&&!/(?:開始後|開會後|後來|之後|已經|已離席|先離席)/.test(t))return null;
   const here=attendance-d,need=roster===null?null:Math.floor(roster/2)+1;
   const enough=need!==null&&here>=need;
   const summary=need===null?'已知 '+here+' 位監事本人在場。是否過半只差一項資料：這場依法應出席的有效在任監事有幾位？不能套理事人數或把實到人數當總數。'
     :'在任 '+roster+' 位監事至少要 '+need+' 位本人出席。'+(d?'起初 '+attendance+' 位，離席後剩 '+here+' 位。':'本次 '+here+' 位本人出席。')+(enough?'人數達監事會成會門檻，仍須核對召集是否合法。':'人數不足，不能作成決議。');
   const steps=[['列席、代理和本人出席分開','只有應出席且親自到場的合格監事計入。主管機關或其他人員列席不能補出席，也不能投監事票；委託書也不能補。']];
   if(d)steps.push(['離席後按規定清查','依人民團體會務輔導辦法第16條，有人提清查動議時，主席交付表決，以表決人數較多數同意後清點。清點不足法定人數，主席應宣布散會；紀錄照實記載離席和未決事項，不沿用原簽到完成表決。']);
   if(enough&&/普通(?:議|提)案|表決/.test(t))steps.push(['成會不等於議案已通過','一般是非表決以 '+here+' 位有效出席計，過半至少 '+(Math.floor(here/2)+1)+' 票；特別決議或選舉可能另有規定，不從到場人數推知贊成票。']);
   return {direct:true,guarded:true,category:'一般協會｜監事會本人出席',title:'監事會成會：在任總數和實際出席分開算',summary,steps,
    refs:[29,31].map(n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n})).concat(d?[{title:'人民團體會務輔導辦法第16條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=16'}]:[]),
    boardAttendanceContext:{kind:'supervisor-quorum',role:'監事',roster,own:here},questionState:{focus:'social-board-counts'}};
 }
 function directorAlternate(question,prior){
   const raw=normal(question);
   const same=prior?.kind==='director-alternate'&&/^(?:更正|補充|那|剛才|剛剛)/.test(raw);
   const t=raw.replace(/後補(?=理事|還|仍|沒|僅|列席|只)/g,'候補').replace(/(?:不是|不問)(?:會員大會|監事會)(?=[,、。;:!?]|是|$)/g,'').replace(/(?:不是|並非)(?:只有)?[0-9零一二兩三四五六七八九十]+(?:個|位|名|人|席)(?:是|現任|理事)?(?:理事)?(?:到場|出席|在任)?(?=[,、。;]|而是)/g,'');
   if(!t||t.length>285||/合作社|公會|工會|漁會|農會|公司|董事會|監事會|聯席|改選|罷免|除名|解散|決算|預算|連署|視訊|修章|補選/.test(t))return null;
   if(/會員(?:代表)?大會/.test(t)||!same&&!/協會|社會團體|人民團體/.test(t))return null;
   const N='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})',U='(?:個|位|名|人|席)';
   const from=(input,...patterns)=>{for(const pattern of patterns){const m=input.match(new RegExp(pattern));if(m&&Number.isInteger(qty(m[1])))return qty(m[1]);}return null;};
   const count=(...patterns)=>from(t,...patterns);
   const board=/理事會|理事(?:總數|在任|們|有|[0-9一二兩三四五六七八九十])|現任理事|正任理事|正式理事|有.{0,8}位在任理事/.test(t)||new RegExp(N+U+'(?:現在當|在任|現任|正式)?理事').test(t);
   if(!board&&!same&&!new RegExp(N+U+'現任中|正任'+N+U+'本人').test(t)||!/成會|表決|決議|普通|能不能|可開|能開|夠不夠|過半|投票|紀錄|如何算|怎麼算|可以(?:開|過)|需要查|查哪個|算了?候補|出席門檻/.test(t))return null;
   const hasAlternate=/候補|遞補/.test(t);
   if(!hasAlternate&&!same)return null;
   // Order matters: uncertainty and explicit denial cannot be treated as a replacement.
   const uncertain=/(?:不確定|不知道|不清楚|待確認).{0,22}(?:遞補|頂上|接任)|(?:遞補|頂上|接任).{0,9}(?:還不確定|還不知道|不清楚)/.test(t);
   const unseated=/(?:還沒|尚未|沒有|未曾|沒有完成|沒|未)(?:依法|正式)?(?:遞補|頂上|接任)|候補(?:理事)?(?:只|仍|只是|僅)?(?:旁聽|列席|來聽|坐著聽)|候補(?:理事)?(?:到場)?列席|旁聽的是候補/.test(t);
   const seated=/(?:已經|已|確定|有)(?:正式|依法)(?:遞補|頂上|接任)|候補(?:理事)?已遞補|(?:正式|依法)遞補(?:生效|了)|已依法由候補(?:理事)?完成遞補/.test(t);
   const state=uncertain||unseated&&seated?'unknown':unseated?'observer':seated?'seated':hasAlternate?'unknown':prior.state;
   // Explicit denominator wins. An attendance phrase must never supply it.
   const rosterText=t.replace(new RegExp('(?:只到(?:了)?|到場(?:有|共)?|實到(?:有|共)?|出席(?:有|共)?|到會|來了?|只有|僅有|會議當天)'+N+U+'(?:現任|正任|正式|在任)?理事(?:本人|親自|到場|出席|到|來)?','g'),m=>/理事(?:總數|在任)/.test(m)?m:',');
   if(/(?:章程(?:原訂|定額|規定)|原本)(?:有)?[0-9一二兩三四五六七八九十]+席.{0,15}(?:缺額|出缺|尚未遞補)/.test(t)&&!/在任總數|現任共|有效應到|實際在任/.test(t))return null;
   const roster=from(rosterText,
     '(?:法定應到|法定應出席|理事會應到|理事會應出席|應到|應出席)'+N+U,
     '(?:協會|社會團體|理事會)'+N+'席理事(?=[,;。]|沒有缺額|全數在任)',
     N+U+'(?:理事|現任理事|正任理事|正式理事)?(?:都)?(?:沒有|無|並無)缺額',
     '有'+N+U+'(?:現任|正任|正式|在任)理事(?=[,;。]|沒有缺額|全數在任)',
     N+U+'(?:理事)?(?:裡|中)(?:有)?(?:一|1)席(?:已|正式|依法|出缺)',
     '協會'+N+U+'理事(?=就來|卻只|只有|沒有缺額)',
     N+U+'理事(?=[,;。]|全數在任|都在任|沒有缺額)', '(?:在任|現任|正任|正式)(?:的)?理事(?:有|共|總數(?:是|為)?)?'+N+U,
     '理事(?:有|共有|總共|應到)?'+N+U+'(?=,|;|。|會議|一半|之中|裡|$)',
     N+U+'(?:現在當|現任|在任|正式|正任|有資格的)理事(?!已|因|剛|今|本人|親自|到|出席|離席|來|簽到)',
     N+U+'現任(?=中|裡|其餘|,|。|;)',N+U+'理事(?=一半|全數在任|都是現任)',
     '在任總數(?:是|為|仍是|仍為)?'+N+'(?:'+U+')?',
     '(?:應出席|應到)(?:的)?理事(?:有|共)?'+N+U)??(same?prior.roster:null);
   const plusOfficial=state==='seated'&&/(?:這位|該位)(?:新|新任|已遞補)理事與(?:另|其他)[0-9一二兩三四五六七八九十]+(?:位|人|名)都(?:是)?(?:一開始)?(?:親自|本人)(?:到場|出席)/.test(t);
   const actual=count(
     '(?:只到(?:了)?|到場|實到|到會|來了?)'+N+U+'(?:現任|正任|正式|在任)?理事',
     '(?:理事就來了?|只來了?)'+N+U+'(?=[,;。]|理事|正任|現任|而已)',
     '(?:只有|僅有|就有)'+N+U+'(?:現任|正任|正式|在任)理事(?=[,;。]|另有|候補|到|親自|本人|出席)',
     '(?:這位|該位)(?:新|新任|已遞補)理事與(?:另|其他)'+N+U+'都(?:是)?(?:一開始)?(?:親自|本人)(?:到場|出席)',
     N+U+'原本理事(?=和|加)',N+U+'(?:正任|正式|現任|在任)?(?:理事)?(?:本人|親自|親到|真的來|真的有來|到場|到,|都到|實到)',
     '(?:會議當天|其他|只有|少了候補剩)'+N+U+'(?:原本|正任|正式|現任)?(?:理事)?(?:到|來|親自)',
     '(?:親自到場|本人出席|親到|實到)(?:有|共|為)?'+N+U)
      ??(Number.isInteger(roster)&&roster%2===0&&/一半(?:真的有來|真的有到|親自來|親自到)/.test(t)?roster/2:null)
      ??(same&&state===prior.state&&!/不知道|不清楚|不確定|離席|先走|離場/.test(t)?prior.actual:null);
   if(!Number.isInteger(roster)||roster<1||!Number.isInteger(actual)||actual>roster)return null;
   const extraSeated=plusOfficial||state==='seated'&&new RegExp(N+U+'原本理事(?=和|加)').test(t)&&/(?:新遞補|新接任|遞補(?:的)候補)(?:理事)?(?:有)?一(?:位|個|人).{0,7}(?:到|出席)/.test(t);
   const vote=count(N+'(?:票|位(?:理事)?|個|人)(?:同意|贊成)','(?:贊成|同意)(?:的有|有|共|為)?'+N+'(?:票|位|個|人)',N+'票(?:能否|能作成|可否|可以|夠不夠)');
   const n=actual+(extraSeated?1:0), need=Math.floor(roster/2)+1;
   if(n>roster)return null;
   const already=n>=need, ordinary=/普通(?:議|提)?案|一般(?:議|提)?案/.test(t);
   let summary='以 '+roster+' 位已確認依法應出席的理事計，至少 '+need+' 位本人出席。';
   if(state==='observer')summary+='本次只算 '+n+' 位理事本人；未正式遞補的候補雖可列席，但不算出席理事，也不能投理事票。';
   else if(state==='unknown')summary+='目前能確認 '+n+' 位有效出席，候補先不算。只需核對是否已依法完成遞補、且本人確實出席；僅旁聽不計。';
   else summary+=extraSeated?'已正式遞補且本人親到的新任理事可算，合計 '+n+' 位。':'正式遞補後本人出席就可計入。依已確認的 '+n+' 位出席計，不再把同一人加一次。';
   if(!already)summary+=state==='unknown'?'以目前確認的人數未達成會門檻，不能先表決。':'未達成會門檻，不能作成有效決議。';
   else summary+='已達出席人數門檻，仍須召集和其他程序合法。';
   const steps=[['列席、遞補和代理分開','缺席理事不能用委託書補出席或代投；候補依法依序遞補成為理事，才有理事的出席及表決資格。章程定額或出缺狀態有爭議時，先核對應出席名冊，不自行減少分母。']];
   if(already&&ordinary){const yes=Math.floor(n/2)+1;steps.push(['再算普通案',n+' 位有效出席時，普通是非議案至少須 '+yes+' 票同意。'+(vote!==null&&vote<=n?vote+' 票'+(vote>=yes?'達普通議案的票數門檻。':'不足，沒有通過。'):'尚未確認有效同意票，不能認定通過。')]);}
   if(!already&&vote!==null)steps.push(['不以贊成票補足出席','未達出席門檻時，即使有 '+vote+' 票同意，也不能記為決議通過。']);
   const later=/後來(?:才)?到|後到|之後(?:才)?到|先投|到場以前|補簽/.test(t);
   if(later)steps.push(['依實際到場時間判斷','後到的現任理事從實際出席起才計入。若原先未達成會門檻，不能靠補簽或後到追認先前表決。達門檻後是否可依法另行表決，先核對會議是否已結束及召集程序；已宣布散會不要當成同場續會。']);
   const minutes=/紀錄|記錄|註記|怎麼記|怎麼寫/.test(t);
   if(minutes)steps.push(['會議紀錄據實區分','記錄日期、在任及本人出缺席、另列候補列席及表決情形。未成會則記未成會、未作成決議，不補簽或補投。理事會紀錄原則留存供會員（代表）查閱，依法須報核的個別事項再另行辦理。']);
   const ref=(name,pcode,flno)=>({title:name+'第'+flno+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
   const refs=[ref('人民團體法','D0050091',29),ref('人民團體法','D0050091',31),ref('人民團體選舉罷免辦法','D0050093',17)];
   if(minutes)refs.push(ref('人民團體會務輔導辦法','D0020094',12));
   return {direct:true,guarded:true,category:'一般協會｜理事會候補與出席',title:'理事會：候補列席不能算成理事出席',summary,steps,refs,
    boardAttendanceContext:{kind:'director-alternate',role:'理事',state,roster,actual:n},questionState:{focus:'social-board-counts'}};
 }
 function socialProxyTwoForOne(question,prev){
   const raw=normal(question), q=raw.replace(/^(?:另問|另外一題|新題|換一題)[,，。:：；;]*/,'');
   if(!q||q.length>240||/合作社|社務會|商業會|公會|工會|工業會|農會|漁會|股東|基金會|財團法人|罷免|改選|補選|解散|修章|除名|停權|延會|改期|未確認|不確定|還沒說|沒說是哪|不知道|董事會|^確認/.test(q))return null;
   const t=q.replace(/(?:不是|不問|並非)(?:在問|開)?(?:理事會|監事會|會員(?:代表)?大會)(?=[,，。;；:：、]|而?是|$)/g,'');
   const d=/會員(?:代表)?大會|^大會/.test(t);
   const other=/理事會|監事會/.test(t);
   const follow=q===raw&&prev?.kind==='social-proxy-two-for-one'&&/^(?:更正|補充|剛才|其實)/.test(t);
   const society=/協會|社會團體/.test(t);
   if(!d||!(society||follow))return null;
   const multi=/(?:已經有人委託我.{0,9}另一位會員|[兩二2](?:張|份)(?:有效|合格|書面|別人的){0,3}(?:委託|代理)|[兩二2](?:位|個|名)(?:正式|不同的)?(?:會員|朋友).{0,16}(?:委託|代理|寫紙|紙條|替|代)|(?:代|代理)[兩二2](?:個|位|名|人)|(?:接到|收|拿|有|給我).{0,10}[兩二2](?:張|份|位).{0,9}(?:委託|紙|代理))/.test(t);
   const one=/(?:只有|只留|只剩|改成|只有一位).{0,4}[一1](?:份|張)(?:有效|合格|書面){0,3}(?:委託|代理)/.test(t);
   const refersSame=/(?:同一(?:個|位|名)?(?:人|會員|受託人|代理)|一個人|委託我|[我他她](?:本人)?(?:有|只|都|也|自己|同時|會|可以|拿|接|代)|給我|一口氣|同時接到)/.test(t);
   if(/(?:不同|各自|各代|兩個人各|兩個不同的代理人).{0,8}(?:受託人|代理人|各|代理|收到|拿到|一份)/.test(t))return null;
   if(!(multi&&refersSame||follow&&one&&other)||/\d+(?:人|名|席).{0,28}(?:本人|到場|實到)|(?:普通|一般)(?:議|提)?案|要算.{0,8}門檻/.test(t))return null;
   const answer=follow&&one?'會員大會那一份既已確認有效，可以算該名缺席會員的代理出席。受託會員本人到場的出席，是他自己的另一個身分，不得重複登記同一人。':'不可以由同一人代兩位會員，兩份不能都算。會員本人如果到場，可計本人一次；另只可核計一位合規的代理出席。';
   const board='理事會或監事會應由各自的理事或監事本人出席，委託書不能代簽、代投或補人數。';
   return {direct:true,category:'一般協會｜會員代理與理監事本人出席',title:'會員大會一人最多代理一人；理監事會不能代理',summary:answer+(other?' '+board:''),
     steps:[['先核對場次、身分及委託書','確認缺席、同一團體且具資格、授權是書面。只有一份有效時才按實際代理計入，在場本人和代理出席分開記；選務依法核驗領票。不能有兩份都算出席或兩張代理票。'],...(other?[['兩場會議分開簽到和記錄','各自記開會日、本人出席、合法代理或缺席、實際決議；不要補寫成到場。有效大會書面委託不能搬到理事會或監事會。']]:[])],
     refs:[sources.social,{title:'人民團體法第31條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=31'},{title:'人民團體會務輔導辦法第12條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}],
     boardAttendanceContext:{kind:'social-proxy-two-for-one'},questionState:{focus:'social-proxy-two-for-one'}};
 }
 function socialBoardCounts(question,prev){
   const overlap=socialProxyTwoForOne(question,prev);if(overlap)return overlap;
   const alternate=directorAlternate(question,prev);if(alternate)return alternate;
   const text=normal(question);
   // Structured roster + written proxy is already covered by the legacy
   // arithmetic; departure/observers must be handled by the separate path.
   const structuredProxy=/應出席(?:[0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})(?:席|位|名)監事/.test(text)&&/委託|代理/.test(text)&&!/離席|離場|列席|不知道|不確定/.test(text);
   const verifier=structuredProxy?null:supervisorQuorum(question,prev);if(verifier)return verifier;
   const raw=normal(question),same=prev?.kind==='social-board-counts'&&/^(?:更正|補充|那|如果|其實|剛才|剛剛|同一)/.test(raw)&&!/(?:換|另)(?:一個|個|一|新|別的)?(?:題|案|問題)/.test(raw);
   if(!raw||raw.length>300)return null;
   const t=raw.replace(/(?:不是|並非|不問)(?:剛才的|本次的)?(?:會員(?:代表)?大會|理事會|監事會|合作社)/g,'').replace(/(?:照|比照|像|跟|和|當成)(?:縣府規定的)?會員(?:代表)?大會(?:那樣|一樣)?/g,'');
   if(/合作社|公會|工會|農會|漁會|公司|基金會|股東會|理監事聯席|理監事會|會員(?:代表)?大會.{0,10}(?:投票|委託出席|開、)|(?:是|改成)(?:會員(?:代表)?大會|社務會)|選舉|修章|章程變更|罷免|改選|除名|決算|預算|停權|解除|連署|補選|解散|視訊/.test(t))return null;
   const director=/理事會|理事(?:自己|大家|們)?(?:親自)?開會/.test(t), supervisor=/監事會|監事(?:自己|大家|們)?(?:親自)?開會/.test(t);
   if(director&&supervisor||!director&&!supervisor&&/會員(?:代表)?大會/.test(t)||/(?:本次|這次|現在)(?:要開|問的是|是)(?:一般協會的?)?會員(?:代表)?大會/.test(t))return null;
   const spokenProxy=/(?:傳|寫|給|拿).{0,5}(?:紙|單).{0,13}(?:代|替|幫).{0,7}(?:按票|投票|開會|表決)/.test(t);
   const inferred=!/大會|聯席/.test(t)&&/(?:席理事(?:都|全)在任|(?:[0-9一二兩三四五六七八九十]+)(?:位|名|席|個)現任理事|理事(?:總共|合計|共有|在任))/.test(t)&&(/替.{0,5}(?:開會|投票)|代理|委託/.test(t)||spokenProxy);
   const role=supervisor?'監事':director||inferred?'理事':same?prev.role:null;
   const org=/協會|社會團體|社團法人|人民團體/.test(t);
   const proxy=spokenProxy||/(?:委託|授權|代理|代投|代出席|代開會|代簽到|(?:找人|請人).{0,6}(?:替|代|幫).{0,4}(?:投票|投|表決|出席)|託.{0,7}理事|託.{0,7}監事)/.test(t);
   const wanted=/可.{0,5}(?:成會|開會|過)|能否|能不能|開得成|夠不夠|夠嗎|記成|寫成|記為|票|人數|湊|出席|成會|門檻|紀錄/.test(t);
   if(!role||(!org&&!same)||!wanted)return null;
   const countIn=(source,...patterns)=>{for(const p of patterns){const m=source.match(new RegExp(p));if(m){const x=qty(m[1]);if(Number.isInteger(x)&&x>=0)return x;}}return null;};
   const count=(...patterns)=>countIn(t,...patterns);
   const nums='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})';
   const statedRoster=role==='理事'&& !/(?:空缺|出缺|停權|候補|不得列入|席次未補|原定|可能有缺|不確定|不清楚|不知道)/.test(t)?count('理事會(?:現(?:在|有))?(?:定有|有|共有|一共|總共)'+nums+'席','理事(?:總共|共有|有)'+nums+'(?:個|位|名)(?=[，,。；;？！]|$)', '有'+nums+'(?:位|個|名)有效理事', '(?:協會|理事會)(?:總共|共有|有)?'+nums+'(?:位|個|名)理事(?=不是|並非|來|實到|親到|[，,。；;？！]|$)'):null;
   const addedRoster=role==='理事'&&!/(?:空缺|出缺|停權|候補|不得列入|席次未補|原定|不確定|不清楚|不知道|先走|離席|離場|離開|退出)/.test(t)?count('(?:理事(?:應有|定有)|應有理事)'+nums+'席','理事會'+nums+'席(?=[，,。；;？！]|[0-9零一二兩三四五六七八九十]+(?:位|名|人|個|席)親到|$)'):null;
   const safeBoardPair=(director||supervisor||same)&&!/空缺|出缺|候補|不確定|不清楚|不知道|離席|離場|離開|退出/.test(t);
   const boardPair=safeBoardPair?t.match(new RegExp('(?:應到|應出席)'+nums+'(?:位|名|人|席)?[，,、；;]?(?:實際只來|實際來|實際只到|實到|到場|到|來|親到)'+nums+'(?:位|名|人|個)?')):null;
   const plainPairRoster=boardPair?qty(boardPair[1]):null;
   const plainPairAttendance=boardPair?qty(boardPair[2]):null;
   const roster=count(nums+'(?:席|名|位|個)現任'+role,nums+'(?:席|名|位|個)'+role+'(?:都在任|全在任|全體|席次|總共|總數|[,，。；;、]|$)',nums+'席'+role,'(?:全體|應到|應出席)(?:有|共|共計)?'+nums+'(?:位|名|人|席)(?:現任(?:'+role+')?)',role+'(?:原定|共有|合計|總共|全體|共|總數|在任|還是|仍有)'+nums+'(?:席|名|位|人|個)', '(?:還是|同樣|另改|原來)'+nums+'席(?:在任|都在)?')??statedRoster??addedRoster??plainPairRoster??(same&&prev.role===role?prev.roster:null);
   const ownText=t.replace(new RegExp('(?:不是|並非)(?:有|原本|只有|原本只有)?'+nums+'(?:位|名|人|個)(?:理事)?(?:親到|本人(?:到場|出席|到)|親自出席|實到|親自到)(?=[，,。；;、]|而是|是|改成)','g'),'');
   const own=countIn(ownText,nums+'(?:位|名|人|個|席)(?:'+role+')?(?:本人(?:親自?|實際)?(?:到|出席)|親自(?:到|出席)|親到|自己來|自己到)', '(?:本人(?:親自)?(?:出席|到場|到)|親自(?:出席|到場|到)|實到)(?:有|為|共|只有|僅)?'+nums+'(?:位|名|人|個)','(?:親到|實際親到)(?:有|為|共|僅)?'+nums+'(?:位|名|人|個)', '理事(?:只)?來'+nums+'(?:位|名|人|個)本人', '(?:只有|只有到|到的只有)'+nums+'(?:人|位)到','(?:只(?:來|到)|椅子(?:只|才)坐|在場只有|現場只來)'+nums+'(?:位|名|人|個)');
   const joined=same&&prev.role===role?count('(?:現在|剛才|剛剛|已經)第'+nums+'(?:位|名|個)(?:'+role+')?本人(?:已|也)?(?:親自)?(?:入場|到場|到會|進場)'):null;
   const movedIn=Number.isInteger(joined)&&Number.isInteger(prev?.own)&&joined===prev.own+1&&!/(?:有人|一位|一個|兩位|兩個).{0,6}(?:先走|離席|離場)|(?:未|沒)(?:正式|真的)?(?:入場|進場|到場)/.test(t.replace(/(?:不是|並非)第[0-9一二兩三四五六七八九十]+(?:位|名|個)沒到/g,''))?joined:null;
   const simpleActual=safeBoardPair?count('(?:實際只來|實際來|只來|真的來|實際只到|到場只有)'+nums+'(?:位|名|人|個)',nums+'(?:位|名|人|個)(?:理事)?(?:真的來|真的到)'):null;
   const knownAttendance=(director||supervisor)&&/(?:不清楚|不確定|不知道)(?:應到|應出席)(?:理事|監事)?(?:總)?人數/.test(t)&&!/(?:不是|並非)已知本人/.test(t)?count('已知本人'+nums+'(?:位|名|人|個)(?=[，,。；;、？！]|$)'):null;
   const attendance=own??plainPairAttendance??simpleActual??knownAttendance??movedIn??(same&&prev.role===role&&!/(?:本人|到場|出席).{0,6}(?:還不清楚|不確定|不知道|沒確認)|(?:還不清楚|不確定|不知道|沒確認).{0,9}(?:本人|親到|出席|實到)/.test(t)?prev.own:null);
   const vote=count(nums+'(?:位(?:理事|監事)?|人|票)(?:明確)?(?:同意|贊成)', '(?:贊成|同意)(?:有|的有|共|為)?'+nums+'票');
   const ordinary=/普通(?:議|提)?案|一般(?:議|提)?案|只是一般表決/.test(t);
   const requestedRecord=/紀錄|記錄|結果|寫成|記成|註記|補簽/.test(t);
   const needMath=roster!==null||attendance!==null;
   if(!(needMath&&(proxy||same||ordinary&&vote!==null))||roster!==null&&(roster<1||attendance!==null&&attendance>roster))return null;
   const minimum=roster===null?null:Math.floor(roster/2)+1;
   const proper=minimum===null||attendance===null?null:attendance>=minimum;
   const needed=proper?Math.floor(attendance/2)+1:null;
   const ordinaryVote=proper&&ordinary&&vote!==null&&vote<=attendance;
   const stages=proper===false?'這場未達成會門檻：'+roster+'席'+role+'至少要'+minimum+'人本人出席，只有'+attendance+'人，委託和代投都不能算。':proper===true?'按已知人數，'+roster+'席至少要'+minimum+'人，'+attendance+'人本人出席已達'+role+'會成會門檻。'+(movedIn?'從實際入場確認達門檻時起，原召集等其他程序合法才可辦理，不能回補先前的出席或表決。':'')+(ordinaryVote?'這個普通是非議案至少'+needed+'票同意；'+vote+'票'+(vote>=needed?'達門檻。':'不足，沒有通過。'):''):'這是'+role+'會，不算任何委託代理出席或代投。'+(minimum!==null?'至少要'+minimum+'位本人出席；請核對實際親到的是幾位。':'已知'+attendance+'位本人出席；要知道有沒有過半，只需核對應出席'+role+'總數。');
   const steps=[['出席、代理與表決分開','依人民團體法第29、31條，'+role+'應親自出席，其他理事、監事、同事或家人不能替缺席者簽到或投票。這不是會員大會的書面代理。']];
   if(proper===false)steps.push(['沒有成會，不能記普通案已通過','據實記錄出缺席、未成會及議案未議決；補簽或補投不能把未成會改成合法決議。']);
   if(proper===true&&!ordinaryVote)steps.push(['成會不等於議案已通過','若是一般是非提案，按'+attendance+'位出席至少需'+needed+'票同意。另有較多數決或其他特別規則的議案，不一律照這個票數；目前未確認實際贊成票，不能稱已通過。']);
   if(requestedRecord)steps.push(['紀錄留存，不套大會30日','據實記開會日期、出缺席與決議情形，留存以供會員（代表）查閱。不是會員（代表）大會，不適用一律閉會後三十日備查；只有依法應報核辦的個別決議另行檢附文件。']);
   return {direct:true,category:'一般協會｜'+role+'會出席及表決',title:role+'會：先算本人出席，再判決議',summary:stages,steps,refs:[29,31].map(n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n})).concat(requestedRecord?[{title:'人民團體會務輔導辦法第12條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}]:[]),boardAttendanceContext:{kind:'social-board-counts',role,roster,own:attendance},questionState:{focus:proper===true&&movedIn?'cross-social-board-arrival':'social-board-counts'}};
 }
 function socialPlainProxy(question,previous){
   const raw=normal(question), t=raw.replace(/(?:不是|並非|不問)(?:商業(?:同業)?公會|工業(?:同業)?公會|職業公會|(?:會員(?:代表)?大會|大會|理事會|監事會|理事(?:們|大家)?(?:在)?開會|監事(?:們|大家)?(?:在)?開會))(?=[,，。；;?!！？]|而是|是|$)/g,'');
   const directSocial=/協會|社會團體|(?:一般|普通)社團/.test(t);
   const sameSocial=!reset.test(raw)&&typeof previous==='string'&&/協會|社會團體|(?:一般|普通)社團/.test(previous)&&/^(?:是|我是說|更正|補充|那|剛才|剛剛)/.test(raw);
   if(!t||t.length>128||!(directSocial||sameSocial)||/合作社|工會|公會|農會|漁會|公司|法人登記|基金會|股東|改期|離席|流會|除名|罷免|改選|修章|解散|預算|決算|投訴|當選|聯席|理監事會|視訊/.test(t))return null;
   const uncertainKind=/(?:還)?(?:不清楚|不知道|不確定|沒說)(?:是|要開|會議類型|這次開)?[^,，;；。！？?!]{0,12}(?:哪(?:一|種|個)?(?:種)?(?:會議|會)|大會|理事會|監事會)|會議(?:類型|種類)(?:還|仍)?(?:不清楚|不確定|未知|不知道)|(?:還|仍)(?:不清楚|不知道|不確定)(?:會議(?:類型|種類)|是哪一場|是哪個會)/.test(t);
   const askDelegate=/委託(?:書)?|書面代理|代簽到|(?:替|代).{0,5}(?:出席|開會|簽到|投票|代投)|拜託.{0,13}(?:替|代)/.test(t);
   const sourcesBoard={title:'人民團體法第31條：理事、監事應親自出席',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=31'};
   if(uncertainKind&&askDelegate&&!/(?:[二兩三四五六七八九十2-9]|[1-9][0-9]+)(?:份|張)(?:書面)?(?:委託|代理)/.test(t)){
    return {direct:true,category:'一般協會｜出席與書面代理',title:'先分開的是會員大會、理事會還是監事會',summary:'如果是會員（代表）大會，不能出席的會員可書面委託同團體的其他合格會員，一人最多代理一人。如果是理事會或監事會，理事或監事須本人出席，不能找人代簽到或代投。',
     choiceHeading:'請確認你要參加哪一種會議？',choices:[
      {label:'會員（代表）大會',question:'確認，一般協會的會員大會，我不能出席，可以書面委託其他合格會員嗎？'},
      {label:'理事會',question:'確認，一般協會的理事會，不能親到能請同事替我簽到、代投嗎？'},
      {label:'監事會',question:'確認，一般協會的監事會，不能親到能請同事替我簽到、代投嗎？'}
     ],refs:[sources.social,sourcesBoard],boardAttendanceContext:directSocial?raw:previous,questionState:{focus:'social-plain-proxy'}};
   }
   if(/^(?:確認)[,，]?一般協會的會員大會/.test(raw)&&askDelegate){
    return {direct:true,category:'一般協會｜大會書面代理',title:'會員大會可使用符合規定的書面代理',summary:'如果你是已確認有資格的會員，可以書面委託同一團體另一位合格會員代為出席，每位受託人最多代理一人。請用這場會議的書面，在簽到時核對，不把實到和代理重複計算。',refs:[sources.social],questionState:{focus:'social-plain-proxy'}};
   }
   if(uncertainKind)return null;
   const assembly=/會員(?:代表)?大會|協會(?:的)?大會|大會(?:有|中|上)/.test(t);
   const oralDirectorMeeting=/理事(?:們|大家|要|在|同仁|一起){0,3}(?:開(?:的(?:那(?:一)?[個場]|這[個場])?會|會)|集合開會)|理事開的那(?:一)?場/.test(t);
   const oralSupervisorMeeting=/監事(?:們|大家|要|在|同仁|一起){0,3}(?:開(?:的(?:那(?:一)?[個場]|這[個場])?會|會)|集合開會)|監事開的那(?:一)?場/.test(t);
   const board=/理事會|監事會/.test(t)||oralDirectorMeeting||oralSupervisorMeeting;
   if(assembly&&board)return null;
   const oralDelegate=/(?:叫|找|請|託)(?:一位|一個|其他|別的|另一位)?(?:會員|理事|監事|同事|其他人|別人|別位|朋友|家人).{0,9}(?:代開|代理|頂替|坐.{0,3}席次)|頂替出席|代開(?:會)?[，、,。；;]|代簽(?:會議)?紀錄/.test(t);
   const askedVenue=/會議(?:能|可|要|想).{0,10}(?:外地|外縣市|國外)|(?:能否|可否|可以|能不能).{0,8}(?:在外地|在外縣市|在國外).{0,5}(?:開|辦)/.test(t.replace(/不是(?:問)?(?:可否|能否|能不能|是不是)(?:在)?(?:外地|外縣市|國外)開(?:會)?/g,''));
   if(askedVenue)return null;
   const oralVote=/(?:叫|找|請|託|拜託).{0,10}(?:理事|監事|他|別人|對方).{0,14}(?:(?:幫(?:忙|我|他)?|替(?:我|他)?).{0,6}(?:投(?:票)?|表決|舉手|按(?:下)?(?:贊成|反對)|簽到)|代表(?:我|他)?(?:投票|表決))|(?:替|幫)(?:忙|我|他)?(?:投(?:票)?|表決|舉手|按(?:下)?(?:贊成|反對)).{0,8}(?:我的票|他的票|算票)/.test(t);
   const agency=oralVote||oralDelegate||/代簽(?:到|名)|代投|請.{0,12}代理|代(?:替)?出席|替.{0,5}(?:開會|出席|投票|投)|(?:其他|別的|另一位)(?:理事|監事).{0,9}(?:投票|開會|簽到)/.test(t);
   const attendance=/算.{0,4}(?:出席|到場)|列入人數|計(?:入)?出席/.test(t);
   const explicitAbsence=/(?:理事|監事).{0,14}(?:沒來|缺席|請假|來不了|不能出席)/.test(t);
   /* 理解把關第59輪：「理事長請假多久、期間誰代理」問的是理事長職務代理，不是理監事委託出席 */
   if(/理事長|會長/.test(t)&&/(誰|由誰|哪一?位|什麼人)(來|要|可以|能)?代理|職務代理|代理(理事長|會長)/.test(t)&&!/(代簽|代投|委託書|簽到)/.test(t))return null;
   if(!assembly&&agency&&(board||explicitAbsence)){
    const name=/監事會/.test(t)||oralSupervisorMeeting?'監事會':'理事會';
    const summary=board?'不可以。一般協會的'+name+'要由本人出席，不能請別人代簽到、代投或用委託書補人數。':'如果是以理事或監事身分參加理事會或監事會，不能代簽到、代投，也不算本人出席。若你問的是以會員身分參加會員大會，才另有書面委託規定。';
    const remember=directSocial?raw:previous;
    return {direct:true,category:'一般協會｜理監事出席',title:board?name+'不能代簽或代投':'先分理監事會與會員大會',summary:(board&&attendance?'不算出席。':'')+summary,boardAttendanceContext:remember,
     steps:[['如實記錄','核對本場應出席、本人實際出席與未出席的人數，不能事後補簽成到場。依人民團體會務輔導辦法第12條，會議紀錄依法留存，記錄出缺席與實際決議。'+(/紀錄|記錄/.test(t)?'不能替缺席理事簽成他有出席或表決。依法製作會議紀錄與理事的出席簽到是兩件事；紀錄簽章方式另查章程、內規及會議程序。':'')]],
     refs:[{title:'人民團體法第31條：理事、監事應親自出席',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=31'},...(board?[]:[sources.social]),{title:'人民團體會務輔導辦法第12條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}],questionState:{focus:'social-plain-proxy'}};
   }
   if(!assembly)return null;
   const correction=/^(?:更正|我是說|補充|其實|我說的是)/.test(raw);
   const oralWritten=/書面(?:拜託|請|託).{0,15}(?:另一位|一位|其他|同團體的?)?(?:合格)?會員|(?:用|以)書面.{0,8}請.{0,12}會員.{0,8}(?:投票|表決)/.test(t);
   if(correction&&oralWritten){
    return {direct:true,category:'一般協會｜大會書面代理',title:'更正為會員大會：可以書面委託',summary:'如果你是有出席資格的會員，會員大會不能到，可用書面委託同一團體的另一位合格會員代理。每位受託會員最多代理一人；和理事會、監事會不得代投不同。',refs:[sources.social],boardAttendanceContext:directSocial?raw:previous,questionState:{focus:'social-plain-proxy'}};
   }
   const two=/(?:一(?:個)?人|有人|一(?:位|名)(?:會員|代表|受託人)|同(?:一(?:個)?)?人|有個人).{0,14}(?:(?:兩|二|2|三|3)(?:張|份)(?:書面)?(?:委託|代理)|(?:替|代|代表)(?:兩|二|2|三|3)(?:個|位|名)?(?:沒來的人|會員|人))/.test(t);
   const counting=/出席|到場|人頭|(?:可以|可否|能否|能不能)加[二兩2]|都(?:可以|能|算)|代表.{0,9}(?:可以|能|算)/.test(t);
   if(!two||!counting)return null;
   return {direct:true,category:'一般協會｜大會代理',title:'同一位會員最多代理一人',summary:'不能把兩份都算進出席。同一位合格會員（或會員代表），在一般協會的會員大會最多代理一人，不能替兩個人同時算進去。',
    steps:[['先查有效書面，不按張數加人','依人民團體法第42條，要由不能出席的會員（代表）書面委託同一團體的其他合格會員（代表）。請先核對身分及書面，再分別記錄親到和有效代理；哪一份有效還要核實，不能把每張都算進去。']],refs:[sources.social],questionState:{focus:'social-plain-proxy'}};
 }
 function protectLegacy(answer){
   return function(q,ctx){
     const prior=answer.call(this,q,ctx);
     if(prior?.questionState?.focus!=='cross-1130r12'||!String(prior?.title??'').includes('公會另有三分之一上限'))return prior;
     return route(q)||route('會員代表可以委託別的代表出席嗎，限幾個');
   };
 }
 if(typeof module==='object'&&module.exports){module.exports=route;module.exports.professionalNumericCap=professionalNumericCap;module.exports.protectLegacy=protectLegacy;module.exports.socialPlainProxy=socialPlainProxy;module.exports.socialBoardCounts=socialBoardCounts;module.exports.verifiedAssociationNegation=verifiedAssociationNegation;}
 else {
   root.verifiedRepresentativeProxyCap=route;root.verifiedProfessionalNumericCap=professionalNumericCap;
   root.verifiedSocialPlainProxy=socialPlainProxy;root.verifiedSocialBoardCounts=socialBoardCounts;
   root.verifiedAssociationNegation=verifiedAssociationNegation;
   if(typeof root.verifiedRoundAnswer==='function')root.verifiedRoundAnswer=protectLegacy(root.verifiedRoundAnswer);
 }
})(typeof window==='object'?window:globalThis);
