(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const work=ref('勞動基準法第9、10-1、11、16、19、38條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0030001');
const wage=ref('勞動基準法施行細則：結清工資與未休假','https://laws.mol.gov.tw/FLAW/FLAWDOC01.aspx?flno=24-1&id=FL014931');
const notice=ref('勞動部：預告期間的天數與工資','https://www.mol.gov.tw/1607/28162/28296/81778/81787/81922/');
const people=ref('社會團體工作人員管理辦法第6、7條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050096');
const notify=ref('就業服務法第33條：資遣通報','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0090001&flno=33');
const pension=ref('勞工退休金條例第12條：新制資遣費','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0030020&flno=12');
const job=ref('就業保險法第11、25條：離職類別及證明','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0050021');
const insurance=ref('勞保局：依實際離職日辦退保','https://www.bli.gov.tw/0005465.html');
const digits=s=>+s||'零一二三四五六七八九'.indexOf(s==='兩'?'二':s);
function route(q,prior){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>450||/^(?:換個|換問|換題|另問|新題)/.test(t))return null;
 const clean=t.replace(/(?:不是|非)(?:選任的)?(?:理事|監事|志工)/g,'');
 if(/合作社|信合社|公司|工會|公會|農會|漁會|職災|重大傷病/.test(clean))return null;
 if(/帳本|帳簿|帳冊|存摺|憑證|圖記|印章|移交|交接|不交|不還|帶走|拿走|扣著|扣留/.test(clean))return null; /* 2026-11-30 佇列 #149：離職不交帳冊是移交問題，不是勞動契約終止 */
 const chosen=t.match(/^確認協會員工離職:(layoff|quit|fixed)$/)?.[1];
 const assoc=/協會|社會團體|人民團體/.test(clean);
 const talk=/(?:我更正|更正|補充|我補充|我們沒有|那|如果)/.test(clean.slice(0,8))&&/員工|雇主|契約|補助|特休|資遣|退保/.test(clean);
 if(!chosen&&!assoc&&!(prior&&talk))return null;
 const staff=/員工|工作人員|專職|助理|社工|雇用|聘僱|僱用|會計|勞工|離職證明/.test(clean);
 const ended=/資遣|辭退|辭職|離職|解僱|解聘|不續聘|約滿|(?:明天|隔天).{0,8}(?:不用|不要).{0,3}(?:來|到)|補助.{0,8}(?:到期|停案|停計畫|沒了)/.test(clean);
 if(!chosen&&(!staff||!ended))return null;
 const layoffExplicit=/不續聘|(?:明天|隔天).{0,8}(?:不用|不要).{0,3}(?:來|到)|(?:要|準備|想|打算)資遣|雇主.{0,8}(?:要離職|解僱|終止)|理事長.{0,8}(?:叫|要求|不要)/.test(clean);
 const resign=/員工.{0,5}(?:自行|自願|自己|主動)(?:提)?(?:辭職|離職)|本人.{0,6}(?:自請|自行|主動)(?:辭職|離職)/.test(clean)&&!/從來沒|沒有簽(?:自願)?辭職|被要求|被迫/.test(clean);
 const fixed=/一年一聘|一年一簽|定期契約|約滿|期滿|計畫聘用/.test(clean.replace(/不定期契約/g,''));
 const benefit=/補助|專案|計畫/.test(clean);
 const m=clean.match(/(?:工作|連續|做了|做滿|任職|年資|已做)(?:了|滿|為|已)?([0-9一二兩三四五六七八九]{1,2})年(半)?/);
 const mos=clean.match(/(?:工作|做了|已做|年資)(?:了|滿|為)?([0-9一二兩三四五六七八九]{1,2})個?月/);
 const y=m?digits(m[1]):null,b=mos?digits(mos[1]):null;
 const months=y>=1?12*y+(m[2]?6:0):b>=1?b:prior&&talk||chosen?prior?.months:null;
 const days=months>=36?30:months>=12?20:months>=3?10:null;
 const lane=chosen||(resign?'quit':fixed?'fixed':layoffExplicit||/資遣費|資遣通知|預告金|預告.{0,8}(?:錢|日|天)|不定期契約/.test(clean)?'layoff':'');
 const make=(title,summary,steps,refs,extra={})=>({direct:true,title,summary,steps,refs,category:'協會勞動｜終止契約與離職',taxo:'employment',employmentExitContext:{months},questionState:{focus:'cross-association-employment-exit',domain:'association-employment-exit'},...extra});
 if(!lane)return make('協會員工離職：先分誰提出終止','自請離職、雇主資遣及定期契約到期，不是同一套程序。先確認是哪一種，不用貼具名契約或離職單。',[],[work,people],{choiceHeading:'這次是哪一個情況？',choices:[
  {label:'協會要求離職或停止上班',question:'確認協會員工離職:layoff'},
  {label:'員工自己提出辭職',question:'確認協會員工離職:quit'},
  {label:'契約寫期間已到',question:'確認協會員工離職:fixed'}
 ]});
 const settle=['離職時核算工資與未休特休','依法終止時應結清應付工資，未休完的法定特休按規定折發工資、列明日數與計算明細。代墊費用另依憑證及約定結清，不拿它替代工資或資遣費。'];
 const end=['保險、勞退與離職證明分開辦','依實際離職日辦理適用的勞保等退保，按規定停止勞退提繳，不提回個人專戶。員工請求服務證明書不得拒絕；非自願離職證明按實際終止事由開立，不叫員工一律簽自願離職。'];
 const review=['先核對終止的法定事由及協會權限','若是一般社會團體的工作人員，解聘（僱）須由理事會通過，並符合社會團體工作人員管理辦法第6條的勞基法事由。補助結束或理事長口頭要求，不等於理由已成立。若以業務性質變更為由，還須檢視是否有適當工作可安置；有調動時另依勞基法第10條之1，不任意減薪。'];
 const timeline=['通知員工與通報機關分開算', (days?'若依勞基法第16條適用，依你提供的連續年資應提前'+days+'日預告。':'適用勞基法第16條時，連續工作滿3個月未滿1年提前10日、1年以上未滿3年提前20日、3年以上提前30日；年資不明不可亂算。')+'預告不夠須給不足日數的工資，不能用錢補足欠缺的法定終止事由。資遣另外通常在離職10日前通報當地主管機關及公立就業服務機構；天災等法定例外另算。'];
 const payment=['適用新制的資遣費在契約終止後30日內發給','依勞工退休金條例第12條，適用勞退新制的年資，每滿1年為半個月平均工資，未滿1年按比例，最高6個月平均工資；舊制或混合年資另核，不等同最後工資或預告工資。'];
 if(lane==='quit')return make('員工自請離職：不當資遣，仍要結清','如果是員工真意辭職，一般不是雇主資遣，不走資遣通報；若其實是雇主要求離職，不能靠自願離職單改變事實。',[settle,end,['如果離職原因有爭議','先留好本人通知、出勤、工資及往來。不要強迫簽自願書，個案可洽所在地勞工主管機關。']],[work,wage,notify,job,insurance]);
 if(lane==='fixed')return make('一年一聘不一定是定期契約：先看實際工作','如果仍做日常會務或會計等繼續性工作，不能只看契約寫一年或補助將屆就說約滿，不要直接叫員工明天不用來。',[['先核對工作是不是繼續性','勞基法第9條：具繼續性工作原則為不定期契約；符合臨時、短期、季節或特定性等法定條件，才另按定期契約與相關條件確認。原始契約、實際職務、受僱時間及續約等資料都要留。'],review,timeline,payment,settle,end],[work,people,notice,notify,pension,wage,job,insurance]);
 return make('協會要停止僱用：先確認事由，再算預告與資遣','補助到期或計畫停止，不等於可以叫員工隔天不用到。先確認實際契約與終止理由。'+(days?'若依法資遣且適用勞基法第16條，你提供的年資是提前'+days+'日預告。':''),[review,timeline,payment,settle,end],[work,people,notice,notify,pension,wage,job,insurance]);
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedAssociationEmploymentExit=route;
})(typeof window==='object'?window:globalThis);
