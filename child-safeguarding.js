(function(root){
'use strict';
const refs=[
 {title:'衛福部保護服務司｜113 保護專線及立即危險處理',source:'https://dep.mohw.gov.tw/DOPs/cp-1183-6499-105.html'},
 {title:'兒童及少年福利與權益保障法第51、53、54、56、57條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050001'},
 {title:'兒童及少年保護通報與處理辦法第2、3條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050009'},
 {title:'衛福部｜脆弱家庭通報與轉介',source:'https://www.mohw.gov.tw/SS/cp-4531-50114-204.html'}
];
const labels={urgent:'孩子現在可能不安全',protection:'懷疑孩子遭受傷害或疏忽',support:'孩子目前安全，但家庭需要支持'};
const normalize=s=>String(s||'').normalize('NFKC').replace(/\s/g,'');
function route(q,p){
 const raw=normalize(q), reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>520)return null;
 const pick=t.match(/^櫃檯兒少安全確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const child=/兒少|兒童|未成年|少年|孩子|小孩|學童|小朋友/.test(t);
 const follow=p&&/^(?:更正|補充|其實|所以|那)/.test(t)&&/照顧|危險|通報|受傷|孩子|小孩|獨自|監護/.test(t);
 const stripped=t.replace(/(?:不是|沒有|並無|不再)(?:現在|目前)?(?:有)?(?:威嚇|被打|受傷|立即(?:人身)?危險|遭傷|遭受傷害)/g,'').replace(/(?:或|還是)現在有危險/g,'');
 const active=/現在.{0,8}(?:正在被打|被威嚇|處於危險)|大聲威嚇|正(?:在)?威嚇|立即.{0,4}人身危險|眼前.{0,5}危險|(?:監護人|照顧者|家人).{0,10}來接.{0,14}(?:威嚇|威脅)|(?:孩子|小孩).{0,5}(?:昏迷|叫不醒|大量出血)/.test(stripped);
 const unsure=/可先選|給我選|能先選|分不清.{0,12}(?:危險|通報|照顧)/.test(t);
 const injury=/看見有傷|看到有傷|不敢回家|疑(?:似|遭|有).{0,8}(?:受傷|傷害|虐待|疏忽)|被打|遭虐|遭(?:到)?傷|不當對待|有傷|受虐/.test(stripped);
 const shortCare=/多日|幾天沒吃|沒吃飯|照顧不足|照顧不到|未獲.{0,3}照顧|家庭照顧需要|脆弱家庭|食物資源|(?:獨自在|獨留|一個人在)家/.test(t);
 const assistance=/報警|通報|113|110|安置|警方|警察|社工|家長|監護|救護|志工家|地址|群組|保護|怎麼辦/.test(t);
 if(!pick&&!(child&&(active||injury||shortCare||unsure)&&(assistance||active||unsure))&&!follow)return null;
 const className=pick||(active?'urgent':unsure?'unknown':injury?'protection':shortCare?'support':'unknown');
 const steps=[];
 if(className==='urgent')steps.push(['先通報緊急狀況','若還在受威脅或不安全，先打110；有緊急傷勢、意識異常或需要救護，打119。請具名工作人員在安全且可見處陪同，照警政、社政指示；不要自行對質、強行攔人或把孩子帶回志工家。']);
 if(className==='urgent'||className==='protection'||className==='unknown')steps.push(['疑似受傷、虐待或疏忽，請及早向正式管道求助','非當下急迫，也可及早打113保護專線或由關懷e起來平台通報主管機關。描述所見及孩子的話，不自行調查，不用等家長同意、團體開會或查到完整證據才通報。']);
 if(className==='urgent'||className==='protection'||className==='unknown')steps.push(['責任通報要立即，最遲24小時','兒少法第53條所列社工、教育、保育、教保及其他執行兒少福利業務人員，在執行業務時知悉法定情形，應立即通報，最遲24小時。緊急可先電話通報，並於知悉起24小時內補通報表；一般人也能通報，志工有無法定義務看實際職務，不能用志工稱呼一律判定。']);
 if(className==='support'||shortCare||className==='unknown')steps.push(['家庭支持和兒少保護不是同一件事','有經濟或教養等困境而可能未獲適當照顧，可透過關懷e起來或所在地社會福利服務中心請求社工評估並轉介食物及照顧資源。若已疑似有傷害、嚴重疏忽或立即危險，先依保護機制，不等一般轉介。孩子若已身體明顯虛弱或需急救，打119。六歲以下或需要特別看護的兒少，不得被留獨處。']);
 steps.push(['交接、安置與紀錄','如擔心來接的人可能危及孩子，先聯絡警方或社政，按現場指示處理，不自行安排留宿或交付。依法評估並決定必要緊急安置的是縣市主管機關，不是協會或志工。保留時間、地點、客觀所見及孩子自述，僅經正式渠道提供；勿在群組或小屏貼孩子姓名、地址、照片或證號。']);
 const title={urgent:'孩子眼前不安全：先打110，需救護打119',protection:'疑似兒少受傷或疏忽：及早找113',support:'孩子現在安全：先確認照顧與家庭支持',unknown:'先分眼前危險、兒少保護及家庭支持'}[className];
 const summary={urgent:'這類眼前威嚇先打110，需緊急救護打119，不要等證據、家長同意或小屏回報。另一位孩子若疑似照顧不足，仍可分別轉介或通報。',protection:'如果孩子眼前不安全，先打110；有緊急傷勢打119。若目前安全但疑似遭傷害或疏忽，可打113，勿等證據或家長同意。',support:'目前安全也不用把名字地址傳群組。先請社福服務中心或113協助辨別照顧風險、有無需保護；不要由志工自行安排安置。',unknown:'有眼前危險先打110，需要緊急救護打119。若不急迫，再選最符合目前情況的一項，不用填姓名或地址。'}[className];
 return {direct:true,category:'兒少安全｜保護通報及家庭支持',title,summary,steps,refs,questionState:{focus:'cross-child-safeguarding'},childSafetyContext:{active:className==='urgent'},...(!pick&&className==='unknown'?{choiceHeading:'請選現在最接近的情況',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯兒少安全確認:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedChildSafeguarding=route;
})(typeof window==='object'?window:globalThis);
