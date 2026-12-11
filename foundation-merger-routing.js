(function(root){
'use strict';
const source='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0020030';
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function route(q,prior){
 const t=norm(q);
 if(!t||t.length>470||/^(?:換一題|換題|另問|新題)/.test(t))return null;
 const cleaned=t.replace(/(?:不是|並非|不問|不談|而非)(?:普通|一般)?(?:合作社|協會)(?=$|[,，。;；:：、]|是)/g,'');
 const named=/財團法人|基金會/.test(cleaned);
 if(/(?:不是|並非|不問|不談)(?:財團法人|基金會)/.test(t)||/合作社|協會|公會|補助款|報所得稅|改選董事|身分證|個人資料/.test(cleaned))return null;
 const follow=prior&&/^(?:更正|補充|其實|那)/.test(t)&&/留用|異議|登記|債權/.test(t);
 if(!(named&&/合併/.test(cleaned))&&!follow)return null;
 if(/(?:不是|不做|沒有|並非|不談)合併/.test(cleaned))return null;
 const creditors=/債權|債主|財產目錄|公告.{0,7}(?:財報|財務)/.test(t)||!!(follow&&prior.creditors);
 const succession=/概括|承擔舊債|承受(?:權利|債務)/.test(t)||!!(follow&&prior.succession);
 const filing=/登記|存續.{0,12}新設|新設.{0,12}消滅/.test(t)||!!(follow&&prior.filing);
 const labor=/員工|勞工|留用|年資|雇主|資遣/.test(t)||!!(follow&&prior.labor);
 if(!(creditors||succession||filing||labor))return null;
 const steps=[];
 if(creditors)steps.push(['債權人通知與異議','主管機關許可合併後10日內製作並公告合併財務報表和財產目錄，已知債權人須個別通知。債權人可在公告後2個月內書面異議，未提出視為承認；未完成通知及公告，或對及時異議者未清償也未提供相當擔保，不能以合併對抗該債權人。']);
 if(succession)steps.push(['既有債權債務','由存續或新設財團法人概括承受消滅財團法人的權利與義務。']);
 if(filing)steps.push(['法院登記','合併後存續的財團法人辦變更登記、新設的辦設立登記、消滅的辦解散登記，都向法院辦理。合併許可與法院登記是兩件事。']);
 if(labor)steps.push(['勞工留用與年資','存續或新設財團法人須在承受權利義務日30日前，以書面載明勞動條件，通知新舊雇主商定留用的勞工。勞工於收到後10日內以書面通知新雇主是否同意，屆期未通知視為同意；留用者的原年資應予承認。未留用或不同意留用者，由合併前的雇主依法預告終止或給付預告期間工資，並依法給退休金或資遣費。']);
 return {direct:true,guarded:true,category:'業務分流｜財團法人合併',title:'基金會合併不適用合作社法',summary:'這是財團法人合併，不是合作社或協會的會務。個案請向這個基金會的主管機關核對；以下是財團法人法第35至38條的一般規則。',steps,refs:[{title:'財團法人法第35至38條',source}],questionState:{focus:'foundation-merger-scope'},foundationMergerContext:{creditors,succession,filing,labor}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedFoundationMerger=route;
})(typeof window==='object'?window:globalThis);
