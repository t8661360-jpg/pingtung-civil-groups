(function(root){
'use strict';
const link=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const assoc=[link('社會團體財務處理辦法','D0050097',11),link('人民團體會務輔導辦法','D0020094',12)];
const coop=[link('合作社法','D0050112',36),link('合作社法','D0050112',37)];
const guild=[link('工商團體財務處理辦法','D0050106',11),link('工商團體財務處理辦法','D0050106',12)];
const menus={assoc:'一般協會／社會團體',coop:'普通合作社',guild:'工商團體／商業同業公會'};
function route(q,old){
 const coopDeadline=root.verifiedCoopAnnualClosing?.(q,null);if(coopDeadline?.coopDeadlinePriority)return coopDeadline;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>425)return null;
 const picked=raw.match(/^櫃檯確認報備團體:(assoc|coop|guild)$/)?.[1];
 const base=picked?old?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:協會|合作社|工商團體|商業同業公會|商業公會|財團法人)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信合社|信用合作社|工會|農會|漁會|財團法人|政黨|教會財團|管委會|報稅|扣繳|憑證遺失/.test(t))return null;
 const type=[/協會|社會團體/.test(t)?'assoc':null,/合作社/.test(t)?'coop':null,/商業同業公會|商業公會|工商團體|工業同業公會/.test(t)?'guild':null].filter(Boolean);
 if(type.length>1)return null;
 const follow=!picked&&!type.length&&!!old?.q&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|新題|另問|理事長改選|會員除名/.test(t);
 const org=picked||type[0]||(follow?old?.org:null);
 const yearly=/預算|決算|年度(?:書類|財報|收支|會計|工作計畫)|財務表|核備件/.test(t);
 const wrong=/誤植|打錯|寫錯|送錯|寄錯|用錯|舊草案|舊附件|不一致|版本.{0,5}不同|送出.{0,14}決議.{0,7}不同|誤報/.test(t);
 const submitted=/送|報|寄|主管機關|縣府|附件|備查|核備|補正/.test(t);
 const approved=/大會.{0,14}(?:通過|承認|已審|決議)|依法通過|紀錄.{0,10}(?:對|正確)/.test(t)&&!/(?:大會|原案).{0,8}(?:還沒|尚未|未|沒).{0,3}(?:通過|承認|追認)|流會/.test(t);
 if((!yearly&&!follow)||!wrong||!submitted||(!approved&&!follow))return null;
 const clerical=/(?:只|單純|僅).{0,9}(?:年份|年度|打錯字|誤植)/.test(t)&&!/(?:不是|並非).{0,6}(?:只|單純|僅)|金額.{0,10}(?:不對|不同|有誤)/.test(t);
 const realChange=/要增加|要調高|提高預算|想改原|想改金額|改原決議|想減少|超支|改用途|更改原始決議/.test(t);
 const badPublic=/網站|公告|公開|群組|會員要看|聯絡電話|個資/.test(t);
 const bank=/銀行|付款|撥款|舊款|支付/.test(t);
 const refs=org==='assoc'?assoc.slice():org==='coop'?coop.slice():org==='guild'?guild.slice():[];
 const steps=[
 ['拿實際表決通過的原件比對，不覆蓋舊檔','先把原會議紀錄、通過的附件或審核資料、已送出的錯版和受理紀錄放在一起。本會有權的會務、財務人員核對年份、金額及用途，保留原檔並記下更正日期、原因和差異。若原決議附件本身不清楚，先補查證據，不能自行宣稱原本有通過。'],
 ['如果只是把正確版本送回去，不必為補件重開一場','可以向原主管機關說明已送錯，附該次真正通過版本、會議日期與原送件資料，按承辦要求辦補正。若其實要修改大會原決議的金額或用途，按章程及法規重走應有審議與決議，理事長或會計不能把實質變更當成更正錯字。']
 ];
 if(org==='assoc')steps.push(['一般協會不要重算期限','年度預算和決算按社會團體財務處理辦法第11條審議、備查；大會紀錄依會務輔導辦法第12條於閉會後30日內備查。這不是所有附件補正可再有30日。收到錯件也不等於已完成正確備查；盡快向原承辦核對能否補正及如何補。']);
 if(org==='coop')steps.push(['合作社從社員大會承認日起算','第36條的年度書類應在社員大會承認後一個月內書面報備。收到錯附件、換寄或監事提前看，不會自動重起一個月；請向承辦核對有效收件、形式與補正方式。若年度書類要實質改動，不能繞過適用的監事審核和大會承認。']);
 if(org==='guild')steps.push(['工商團體的預算和決算分開','已通過的預算原則在年度開始前備查，決算原則於五月底前備查；修正附件不等於自動延長，也不因送過一版就當符合實質要求。請原主管機關確認補件及原受理狀況。']);
 if(badPublic){steps.push(['把舊表與正確的閱覽版本分開','適用法定閱覽事項依法提供。網站若放錯版先停止提供或明確標為作廢，再依法定範圍提供正確資料；不把電話、簽名或原始名冊隨表公開。']);refs.push(link('個人資料保護法','I0050021',5),link('個人資料保護法','I0050021',20));}
 if(bank)steps.push(['有付款時先核對授權、憑證和交易狀況','請本會有權人核對實際支付及合法義務，不再單靠錯版新增付款；已付款的留存紀錄，按契約與實況辦更正，不直接撤銷已成立義務或要求銀行回沖。']);
 const timing=/期(?:限|日)|起算|重算|重新算/.test(t);
 const summary=realChange?'如果要改的是大會原本通過的金額或用途，就不是補文件。要依法重新審議，不能請會計直接改。':clerical?'只要大會當初通過的版本正確，僅報送表頭的年份打錯，不必只為校正年份重開大會；向原機關補正。':timing&&org==='coop'?'從社員大會承認當年度書類後起算一個月，不是從錯件被收下或重新寄送那天算。':timing&&org==='guild'?'補件通知不會自動重開原期限。工商團體預算和決算的備查時點不同，先核對原案和受理狀況。':'如果只是送錯附件或金額，補送大會真正通過的版本；如果要變更大會原決議，就要依法重新審議，不能只改表。';
 return {direct:true,category:'財務會務｜已通過文件的報備補正',title:'先看錯在送件，還是要改原決議',summary,steps,refs,filingCorrectionContext:{q:base,org},questionState:{focus:'cross-finance-filing-correction'},...(!org?{choiceHeading:'您要補件的是哪一類團體？',choices:Object.entries(menus).map(([k,label])=>({label,question:'櫃檯確認報備團體:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedFinanceFilingCorrection=route;
})(typeof window!=='undefined'?window:globalThis);
