(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>ref('人民團體法','D0050091',n),c=n=>ref('合作社法','D0050112',n),m=n=>ref('民法','B0000001',n);
const interpretation={title:'內政部：合法居留外籍人士及青少年入會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256743'};
const locality={title:'內政部：組織區域及發起人工作地',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256678'};
const nationwide={title:'內政部：全國性社會團體發起資料',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=81&sms=9015'};
const moa={title:'內政部：如何成立合作社',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&_Query=a117da08-a09c-481e-bb5e-081f0e39df70&n=8361&page=2&sms=9015'};
const tags={found:'要成立協會、核發起人',member:'已立案協會、要入會或投票',coop:'普通合作社、核社員資格'};
const subject=/發起人|籌組|成立|設立|入會|加入|投票|社員|選理事|候補理事|能算|湊滿/;
function cooperativeRepresentatives(t){
 if(!/合作社/.test(t)||!/法人(?:(?:早就|早|已|早就已|目前已)?(?:入社|是社員|就是社員)|社員|早就在社員名冊)/.test(t)||
    !/(?:(?:派|代表).{0,18}(?:投票|表決|幾票|幾張|算幾|能投|幾位|幾個)|(?:能派|想派|可派|要派|派第|找第|加到第)[一二兩三四五六七八九十0-9])/.test(t)||
    /(?:臨時社員大會|書面請求召集|欠繳|退股|罷免|全體社員過半|準社員|想入社|申請入社|(?<!不是)要成立|章程(?:修正|修改|變更))/.test(t))return null;
 const rawChapter=t.match(/(?:社章|章程)(?:寫(?:是|可以派|可派)?|(?:明定|規定|說)(?:只能派|僅能派|只可派|可以派|可派)?|定(?:可派)?|(?:現在|目前)?(?:也)?只准(?:法人社員)?派|是|允許(?:派)?|容許(?:派)?)([一二兩三四五六七八九十0-9]+)(?:名|位|個|人)/)?.[1];
 const num=({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10})[rawChapter]??Number(rawChapter);
 const explicit=Number.isInteger(num)&&num>0&&!/(?:不確定|不知道|尚未確定|可能|打算|擬議|如果|假設|是不是).{0,10}(?:章程|社章)(?:.{0,17})(?:位|名|個|人)/.test(t);
 const cap=explicit?Math.min(num,5):5;
 const asksProxy=/委託|代理|口頭|嘴巴講/.test(t);
 const opening=/不是問(?:要)?(?:幾個|幾位|多少(?:個|位|人)?)發起人/.test(t)?'你不是問要幾個發起人，而是在問既有法人社員表決權怎麼算。':'這是已入社法人的表決，不是成立階段。';
 const missingChapter=!explicit&&/(?:不知道|不確定|不清楚|還沒查).{0,4}(?:章程|社章)/.test(t);
 const summary=explicit?opening+'依題述章程，最多可派 '+cap+' 位代表；每位代表各有 1 票。'+(num>5?'章程寫的人數不能突破法律的 5 位上限。':'超過該數的代表不能再計票。')
  :(missingChapter?'不知道章程寫幾個時，也不能直接把六個都算進去。':'')+'普通合作社的法人社員可由代表表決。每位各有 1 票，名額按章程，最多 5 位，不能派第 6 位來投票。';
 const steps=[['先核章程與合法推派','依合作社法第49條，請確認現行章程允許的名額和實際推派；不能把超額代表算進票數。']];
 if(asksProxy)steps.push(['自然人社員委託是另一件事','不能出席的社員須以書面委託另一位社員代理；只口頭交代不行，每一代理人最多代理一名社員。']);
 return {direct:true,category:'合作社｜法人代表與代理出席',title:'先分法人代表與一般社員委託',summary,steps,refs:asksProxy?[c(49),c(50)]:[c(49)],questionState:{focus:'cooperative-existing-legal-member-votes'}};
}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');if(!raw||raw.length>610)return null;
 const pick=raw.match(/^櫃檯確認加入階段:(found|member|coop)$/)?.[1];
 if(pick&&!prev?.ask)return null;
 const t=(pick?prev.q:raw).replace(/(?:不是|並非)(?:普通|一般)?(?:協會|合作社|社會團體|發起人|全國性團體)(?=[，、；。！？!?,:]|$|而是|是)/g,'');
 if(!t||/信用合作社|信合社|農會|漁會|工會|同業公會|職業團體|工業會|財團法人設立|定期改選|資遣|辭職|總辭|解散|退會會費/.test(t))return null;
 /* 只問發起人夠不夠三十人（2026-12-23）：直接回答人數，不用先分成立或入會 */
 if(!pick&&!prev?.ask&&raw.length<=26&&/發起人/.test(t)&&/少於|不到|不足|低於|湊不到|找不到/.test(t)&&!/歲|成年|學生|外|居留|戶籍|公司|法人|社員|合作社/.test(t))return null;
 const co=/合作社|準社員/.test(t),as=/協會|社會團體|人民團體/.test(t);
 if(co&&as)return null;
 if(co&&!pick){const representation=cooperativeRepresentatives(t);if(representation)return representation;}
 const special=/未滿.{0,4}(?:歲|成年)|[一二][十〇零][一二三四五六七八九]?歲|(?<![0-9])1[0-9]歲|未成年|青少年|國中生|學生|監護人|法定代理人|居留|外籍|外國|外縣|戶籍|在屏東(?:縣)?(?:工作|上班)|縣內(?:工作|上班)|純捐款|只捐款|單純贊助|非營利法人|公司.{0,7}入社|法人.{0,7}社員|三十名|三十個|30人/.test(t);
 const follow=!pick&&!!prev?.kind&&/^(?:更正|補充|那|如果|其實)/.test(t)&&!/換題|另問|新題/.test(t)&&special&&subject.test(t);
 if(!pick&&(!subject.test(t)||!special||!(co||as||follow||/發起人|會員資格|入會|正式會員|候補理事/.test(t))))return null;
 if(/志工隊|志願服務|實習|服務學習/.test(t)&&!/發起人|籌組(?:協會|社會團體)|成立(?:協會|社會團體)|社員|入會|正式會員|候補理事|會員(?:資格|投票)/.test(t))return null;
 const actualMember=/已立案|入會|加入|已是.{0,4}會員|正式會員|監護人.{0,8}同意.{0,8}(?:投票|候補)/.test(t);
 const founding=/發起人|籌組|新成立|成立.{0,10}(?:協會|團體)|要成立|申請成立|湊滿/.test(t);
 const kind=pick||(co?'coop':(as||follow)?actualMember&&!founding||/不是發起人|不是籌組/.test(raw)?'member':founding?'found':follow?prev.kind:'member':null);
 /* 巡檢306（入會退會）：只問已立案協會能不能入會（外縣市、外國人、未成年），沒提發起、候補、監護、投票時，交給 round-fixes 的直接答案，不用發起人／監護人那套說明 */
 /* 理解把關第47輪：只問戶籍剛遷入、住不夠久的會員能不能投票（沒提未成年、外籍、發起），這套說明談的是未成年與監護同意，不對題 → 讓出 */
 if(!pick&&!follow&&kind==='member'&&/戶籍|遷入|遷來|搬來|搬進|住.{0,3}(?:不到|未滿|不滿|沒滿)/.test(t)&&!/未滿.{0,4}(?:歲|成年)|歲|未成年|青少年|國中生|學生|監護|法定代理|居留|外籍|外國|發起|籌組|候補/.test(t))return null;
 if(!pick&&!follow&&!co&&kind!=='found'&&!/發起|籌組|成立|設立|候補|監護|法定代理|投票|選舉|表決|三十|30人|湊滿/.test(t))return null;
 const refs=[],steps=[];const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!kind){summary='先確認您要核的是成立階段的發起人，還是立案後入會、投票。成年、居留、職務及人數不能把兩個階段混在一起。';}
 else if(kind==='found'){
  summary='一般社會團體須至少 30 名合格發起人。17 歲還沒成年，不能算發起人；戶籍在外縣但在組織區域內工作、有工作證明者，可按工作地條件核；持有效居留證的外籍人士也可依適用規定核資格，不能只因外籍就排除。';
  add('先查每一位的資格與文件','依人民團體法第 8 條及組織區域，各自核成年（民法 18 歲）、申請資格、戶籍或工作地、證明效期。團體如依法以團體身分發起，核其立案文件及合法推派代表的資格；只捐款或願意幫忙不等於已同意發起。'+(/全國性/.test(t)?'若確定申請全國性，向內政部核發起人的戶籍、工作地或團體代表分布與文件。':/屏東/.test(t)?'屏東縣級團體向屏東縣主管機關核資料與現行表單；不套全國性的分布條件。':''),p(8),m(12),interpretation,locality,...(/全國性/.test(t)?[nationwide]:[]));
  add('章程與立案先辦，法院登記是另一步','籌組先送申請書、章程草案及發起人名冊；許可後才開發起人、籌備及成立大會，成立大會後 30 日內送立案文件。想另取得社團法人資格時，完成立案後再向有管轄權的法院申請。身份與工作證明只交主管機關正式管道及有權作業人員；發起人證件不是供外界下載的名冊。成立後會員種類、入會與選舉權利依法律、章程及規定審定。',p(9),p(10),p(11),p(12),ref('個人資料保護法','I0050021',5));
 }else if(kind==='member'){
  summary='已立案的協會，不能只拿「發起人要成年」當成所有未成年人不得入會的理由。要看現行章程與實際會員身分；監護人同意也不會自動讓他成為有投票權的正式會員。';
  add('把入會、投票、候補分開','依章程完成入會並經理事會審定，確認他是正式會員、贊助會員或其他類別。依法有權的會員或會員代表得表決、選舉、被選舉及罷免，理監事由符合資格者中選出；候補不是理事長直接指定。依該會章程、選舉資格審定及適用的特別規定確認，不只看監護同意。',interpretation,p(16),p(17),ref('人民團體選舉罷免辦法','D0050093',5));
 }else{
  summary='普通合作社設立要至少 7 名合格發起人，不能把只捐助、還不符正式社員資格的人先湊進去。未具完全行為能力的在學者，不因是學生就當正式社員；有限責任合作社可依章程核是否能以準社員加入。';
  add('學生、贊助者及法人分開','限制行為能力者申請有限責任合作社準社員，依法須法定代理人書面同意；六歲以上無行為能力者，由法定代理人代為申請。準社員無選舉、被選舉、罷免及表決權。一般合作社的法人社員限非營利法人，且須是有限或保證責任合作社；營利公司並不因想入社或捐款而算。員生社如有專門規定，先依實際社別向合作社與主管機關確認。',c(8),c(11),c(12),moa);
  add('退股和創立是兩件事','先看是否確有社股、章程如何規定及出社日期，不把捐款當成股金；自請退社或退股依章程及合作社法相關規定處理，不因國中生或出資就逕行給票。正式創立會通過章程和選出理監事後，依法向所在地主管機關申請成立登記。',c(9),c(27),c(30));
 }
 return {direct:true,category:'成立與會籍｜先分資格階段',title:'發起人、入會和投票，不用同一套資格',summary,steps,refs,founderEligibilityContext:{kind,ask:!kind,q:pick?prev.q:t},questionState:{focus:'cross-founder-member-eligibility'},...(!kind?{choiceHeading:'您正在辦哪一件事？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認加入階段:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedFounderEligibility=route;
})(typeof window!=='undefined'?window:globalThis);
