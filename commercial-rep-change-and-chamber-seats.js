(function(root){
'use strict';
const guild=/商業(?:同業)?公會/;
const chamber=/(?:縣|縣市|縣級|市)商業會/;
const company=/公司|行號|直接會員/;
const repChange=/改派|另派|換(?:掉)?(?:會員)?代表|代表.{0,12}(?:換掉|換人|換名字)|(?:人|代表)換掉|把出去參加會議的那個人換掉|把外面代表的人換/;
const officer=/理事|監事|席次|席位|位子/;
const countyAsk=/同時|兩(?:個|人|名|位)|二(?:個|人|名|位)|幾(?:個|人|名|位)|只(?:能|可)?派一|一律一|公司(?:的)?經理|誰有資格|誰可以/;
const banned=/工業|職業公會|合作社|工會|農會|漁會|信用|全國商業總會|公會聯合會|罷免|撤免|解散|停業|欠費|表決門檻|代理出席|投票門檻|法院宣告|監護宣告/;
const no=/只是(?:考慮|想|規劃)|還沒(?:正式)?(?:改派|派定)|尚未(?:正式)?(?:改派|派定)|未正式改派|先提出構想|還在討論/;
const yes=/已(?:經)?(?:收到.{0,10})?(?:正式)?(?:改派|另派|派定|換掉)|改派已(?:經)?生效|已經生效|正式(?:另派|改派|換掉)|(?:確定|正式).{0,18}(?:換掉|改派生效)/;
const ref=(n,title)=>({title:'商業團體法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const companyQuota='縣（市）商業會的直接公司、行號會員只派一位，由負責人或經理人擔任。不能同時派負責人和經理人各一名，也不能另派一般職員。這與商業同業公會的派法不同。';
const clubQuota='同業公會是縣（市）商業會的團體會員時，出席代表人數依其所負擔經費的比例，按商業會章程決定，不是一律一人。直接加入的公司、行號會員才適用一人上限。';
function sayGuild(v){
 const common='公司不會只因改派代表而退會。新代表須符合代表資格，得依法行使會員代表權利，但不能直接接任原人的理事或監事。理監事由會員代表互選。';
 if(v==='yes')return common+'新代表已正式派定，原代表喪失代表資格；原代表若任理事或監事，應即解任，由候補理事或監事依序遞補。';
 if(v==='no')return '目前只是考慮、尚未正式派定新代表，不能只因這個構想就說舊代表喪失資格或舊任理監事立即解任。'+common+'若日後正式派定，原代表喪失資格且在任理監事應即解任，由候補依序遞補。';
 return common+'只須確認新代表有沒有正式派定。若已派定，原代表喪失資格；若是理事或監事，應即解任，由候補依序遞補。還沒派定時，僅討論不會自動使舊代表失去席位。';
}
const contextualGuard=(c,p)=>c&&p?.guild&&p?.county;
function votingAfterSwap(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>360||banned.test(t)||/代理|委託|政黨|會費|出席門檻|(?:不是|並非)商業(?:同業)?公會/.test(t))return null;
 const clean=t.replace(/(?:不是|並非)(?:屏東)?縣商業會(?=[。,.，；;])/g,'');
 if(!guild.test(clean))return null;
 if(chamber.test(clean)&&/會員是公會還是.{0,24}個人/.test(clean)&&/公會自己加入/.test(clean)){
  const summary='會員是公會本身；它派到縣商業會的個人是出席代表，不是以個人名義入會。';
  return {direct:true,guarded:true,title:'縣商業會：公會是會員，個人是代表',category:'商業團體｜會員代表',summary,steps:[['分清會員和代表',summary+'團體會員依經費負擔比例與商業會章程決定代表名額。']],refs:[ref(55,'縣商業會會員'),ref(60,'出席代表')]};
 }
 if(!/公司|行號|已離職/.test(clean)||!/改派|換派|換人|換(?:掉)?代表|換.*現職職員/.test(clean))return null;
 const part=clean.split(/[;；。？！?]/).filter(x=>x&&!x.startsWith('更正'));
 const county=chamber.test(clean);
 const countyGroup=county&&/團體會員/.test(clean);
 if(county&&!countyGroup)return null;
 if(officer.test(clean)||part.length>4)return null;
 const invalid=/(?:已|剛)?離職.{0,12}(?:且|又|也|並).{0,6}(?:不是|不具|非)負責人(?:或|及|、)經理人/.test(clean);
 const asksOld=/(?:舊代表|前一位|原本那位|原代表|舊人).{0,16}(?:投票|投嗎|有沒有票|資格|有票)/.test(clean);
 if(!invalid&&!asksOld)return null;
 const settled= !no.test(clean)&&!/能不能改派|想改派|打算改派|要改派|改派申請/.test(clean)&& (yes.test(clean)||/換人後|換代表後|老闆換派|行號改派成年/.test(clean));
 const answer=invalid?'不能。已離職，又不是該公司、行號的負責人或經理人，不符商業同業公會會員代表資格；提出這種改派不能當成已有效派定。':settled?'新代表一經有效派定，舊代表就喪失代表資格，不能再用原代表身分投票。':'若新代表已有效派定，舊代表就不能再用原代表身分投票；只是在考慮或尚未有效派定，不能因此認定舊代表已喪失資格。';
 const steps=[['商業同業公會：新舊代表',answer+'新代表須為成年且是該公司、行號的負責人、經理人或現任職員，仍須核對法定失格事由；合格的新代表每人各有一權。']];
 if(countyGroup)steps.push(['縣商業會：團體與直接會員','團體會員是公會本身，由該團體產生出席代表，依負擔經費比例與商業會章程定名額，不由個別會員公司自行代公會派人；符合直接會員資格的公司、行號則只限一位，由負責人或經理人充任。']);
 return {direct:true,guarded:true,title:'商業同業公會改派代表：何時能投票',category:'商業團體｜代表資格',summary:answer,steps,refs:[ref(16,'資格及改派'),ref(17,'失格'),ref(18,'每位代表一權'),...(countyGroup?[ref(55,'縣商業會會員'),ref(60,'代表類別與名額')]:[])]};
}
function votingWithCountyCap(raw,capRoute){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const parts=t.split(/[?？。;；](?:另問|再問|另外)[,:：，]?/);
 if(parts.length!==2||typeof capRoute!=='function')return null;
 const [first,second]=parts;
 if(!/(?:屏東)?縣(?:市)?(?:的)?商業同業公會/.test(first)||/縣商業會|直轄市|全國/.test(first))return null;
 const m=second.match(/^(?:這個|同一個|該|本)?縣(?:市)?(?:商業同業)?公會(?:全體|有效)?(?:會員)?代表(?:有|共|為)?(\d{1,4})人[,，](?:理事(?:可不可以|可以|能不能|能|可)?(?:有|設)|(?:可不可以|可以|能不能|能|可)設)(\d{1,2})席(?:理事)?(?:嗎|呢)?[?？]?$/);
 if(!m||+m[1]===0||+m[2]===0)return null;
 const vote=votingAfterSwap(first);
 const cap=capRoute('縣商業同業公會全體會員代表'+m[1]+'人，理事'+m[2]+'席可以嗎？');
 if(!vote||!cap)return null;
 const refs=[...new Map([...vote.refs,...cap.refs].map(r=>[r.source,r])).values()];
 return {direct:true,guarded:true,title:'改派代表與理事席數是兩件事',category:'商業團體｜代表資格與理事席數',summary:vote.summary+'\n\n'+cap.summary,steps:[...vote.steps,...cap.steps],refs};
}
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>450||banned.test(t.replace(/不是商業(?:同業)?公會/g,''))||/(?:不是|並非)商業(?:同業)?公會/.test(t))return null;
 const fresh=/^(?:換題|換新問題|另問)/.test(t);
 const s=t.replace(/^(?:換題|換新問題|另問)[：:，,]?/,'');
 const correction=!fresh&&/^(?:只更正|更正)/.test(s)&&prior?.scope==='commercial-rep-change-seats'&&/還沒正式改派|尚未正式改派|未正式改派|已正式改派|已正式派定/.test(s)&&!/更正.{0,7}(?:乙公司|另一家公司|只更正B(?:方|案)?[：:，,])/.test(s);
 const g=guild.test(s)&&company.test(s)&&repChange.test(s)&&officer.test(s);
 const county=chamber.test(s)&&countyAsk.test(s)&&/(?:代表|名額|派人|派負責人)/.test(s);
 const directPhrase=/直接(?:會員|加入|入會|加進)|公司(?:、行號)?會員/;
 const combined=g&&county&&directPhrase.test(s)&&!/(?:是|作為)縣商業會的團體會員/.test(s);
 if(g&&chamber.test(s)&&!combined&&!contextualGuard(correction,prior))return null;
 const contextual=correction&&(prior.guild&&prior.county||g&&!chamber.test(s));
 const pureGuild=g&&!chamber.test(s);
 const directCounty=county&&!guild.test(s)&&company.test(s)&&directPhrase.test(s)&&!/尚未入會|還沒入會|不是直接會員/.test(s);
 const countyGroup=county&&guild.test(s)&&/團體會員/.test(s)&&!g;
 if(!contextual&&!combined&&!pureGuild&&!directCounty&&!countyGroup)return null;
 // Do not assume that a different employer is the same company or that an unrelated section is this petition.
 let gClause=s;
 if(combined){
  const gi=s.search(guild), ci=s.search(chamber);
  gClause=gi<ci?s.slice(gi,ci):s.slice(gi);
 }
 const state=no.test(gClause)?'no':yes.test(gClause)?'yes':'unknown';
 const includeGuild=pureGuild||combined||contextual;
 const includeCounty=directCounty||countyGroup||combined||contextual;
 const steps=[...(includeGuild?[['商業同業公會：公司、代表與理監事席次',sayGuild(state)]]:[]),...(includeCounty?[['縣（市）商業會：代表名額',countyGroup?clubQuota:companyQuota]]:[])];
 const refs=[...(includeGuild?[ref(16,'公司改派代表'),ref(18,'代表權利'),ref(20,'理監事互選'),ref(25,'解任及候補遞補')]:[]),...(includeCounty?[ref(55,'縣（市）商業會會員種類'),ref(60,'團體與公司代表名額')]:[])];
 return {direct:true,guarded:true,title:'商業同業公會換代表，與縣商業會派人分開',category:'商業團體｜會員代表與理監事',summary:steps.map(x=>x.join('：')).join(' '),steps,refs,commercialRepChangeSeatsContext:{scope:'commercial-rep-change-seats',guild:includeGuild,county:includeCounty},questionState:{focus:'commercial-rep-change-and-seats'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,votingAfterSwap,votingWithCountyCap};else {root.verifiedCommercialRepChangeAndChamberSeats=route;root.verifiedCommercialVotingAfterSwap=votingAfterSwap;root.verifiedCommercialVotingWithCountyCap=votingWithCountyCap;}
})(typeof window==='undefined'?globalThis:window);
