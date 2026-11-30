(function(root){
'use strict';
const standard='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112';
const finance='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380098';
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function route(q,prior){
 let t=norm(q);
 if(!t||t.length>520)return null;
 const reset=/^(?:換題|另問|換一題|換個問題|新問題)[,，:：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const cleaned=t.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:社區發展協會|協會|社會團體|一般社團|信用合作社|信合社|保險合作社)(?=$|[,，。；;]|而是)/g,'');
 const hasMerger=/合併|併成(?:一|同)家|合成一家/.test(cleaned);
 const explicitCoop=/合作社|協同組合/.test(cleaned);
 const follow=prior?.kind&&/^(?:補充|那|更正|如果)/.test(t)&&t.length<140&&/債權|異議|清償|擔保|公告|通知|登記|股金/.test(t)&&!/協會|公會|工會|社區|補助|改選|選票|退社|除名/.test(cleaned);
 if(!explicitCoop&&!follow||!hasMerger&&!follow)return null;
 if(/協會|公會|工會|商業團體|工業團體|農會|漁會|股東會|行政區|縣市合併|銀行合併/.test(cleaned))return null;
 const isCredit=/信用合作社|信合社|保險合作社/.test(cleaned)||(!explicitCoop&&prior?.kind==='special');
 const wrap=(kind,title,summary,steps,refs)=>({direct:true,category:kind==='special'?'信用或保險合作社｜合併':'一般合作社｜合併程序',title,summary,steps,refs,coopOrdinaryMergerContext:{kind},questionState:{focus:'compound'}});
 if(isCredit)return wrap('special','信用或保險合作社合併，不能只看出席是否到齊','到齊只是出席達標，不代表同意通過。依金融機構合併法第10條，須有全體社員或社員代表四分之三以上出席，且出席者三分之二以上同意；另要依法向金融主管機關申請許可。',[['先確認是哪一類金融機構','如由社員代表大會決議，須將決議和合併契約應記載事項以書面通知非社員代表的社員，或依法公告，留至少三十日供書面異議。異議社員達三分之一以上，原決議失效。另核對合併契約和第12條許可文件。']],[{title:'金融機構合併法第10、12條',source:finance}]);
 const low=/(?:到|出席|來)(?:了|的|剛好|只有|才|大約|不到|僅)?(?:三分之二|一半|半數)|(?:一半|半數)(?:人)?同意/.test(cleaned);
 const figures=cleaned.match(/(\d+)(?:位|名|個)?社員.{0,16}?(?:到|出席)(\d+)(?:位|名|個|人).{0,16}?(\d+)(?:位|名|個|人)?(?:人)?(?:表決)?同意/);
 let result='';
 if(figures){const [,ns,as,ys]=figures.map(Number);if(ns>0&&as<=ns&&ys<=as){const minA=Math.ceil(ns*3/4),minY=Math.ceil(as*2/3);result='按您所說的這一社，全體'+ns+'人需至少'+minA+'人出席，實到'+as+'人；到場'+as+'人至少需'+minY+'人同意，實得'+ys+'票。這一社'+(as>=minA&&ys>=minY?'兩項門檻均有達到，另一社仍須獨立核對。':'沒有同時達到兩項門檻，不能當作合併通過。');}}
 if(!result&&low)result='依您提供的人數，只有約三分之二出席、或只有半數同意，都不夠；不要當作已通過。';
 const objected=/異議/.test(cleaned)&&/不(?:曾|再)?清償|沒(?:有)?清償|未還|沒還|沒(?:有)?提供擔保|未提供擔保|沒(?:有)?擔保/.test(cleaned);
 const missed=/沒(?:有)?收到|未收到|漏通知|沒(?:有)?通知|未通知|要另外通知/.test(cleaned);
 return wrap('ordinary','一般合作社合併：各社先過門檻，再處理債權人與登記',
 (objected?'債權人在指定期限內提出異議，若未清償、也未提供相當擔保，不能以合併對抗該債權人；不能把他當成已同意。':missed?'有沒有提出異議，都不能省略依法通知各債權人和公告。供應商未收到時，先核對個別通知、公告與送達證明，不能只靠登記補足。':'兩家是分開表決，不是把人數或票數合在一起。')+result,
 [['每一社各自核對兩個門檻','依合作社法第55條，各社社員大會應有全體社員四分之三以上出席，並有出席社員三分之二以上同意。這是合併的特別門檻，不是普通議案過半。若未達，不依這次表決辦合併登記。'],
 ['分別通知各債權人、另行公告','第59條：為合併時應在一個月內分別通知各債權人並公告，指定至少一個月可提出異議。留好清冊和送達、公告證明。未完成法定通知及公告，或對在期限內提出異議者未清償也未給相當擔保，不能以合併對抗債權人；這不等於直接宣告整個合併無效。'],
 ['依合併型態向主管機關辦登記','第58條規定一個月內申請：留下來的社辦變更，消滅的社辦解散，另成立新社辦設立。通知、異議和登記是不同要求，不先假定要等異議期完才能送登記；有待釐清的通知或異議，應即帶紀錄問主管機關如何依法辦理。'],
 ['先整理兩社股金、債務與交接文件','對帳列財產、存款、應收應付及每位社員股金，保留議事與表決紀錄，釐清擬議承接方案。章程、合併型態及程序未確認前，不逕退股、移轉財產或宣布理監事自動延任。']],
 [{title:'合作社法第55、58、59條',source:standard}]);
}
root.verifiedCoopOrdinaryMerger=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});
