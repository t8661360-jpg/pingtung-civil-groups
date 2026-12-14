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
function sayGuild(v,managerChanged){
 const eligibility='不能直接判定原代表已解任。先確認原代表是否仍符合代表資格：是否成年，且仍是原公司、行號的負責人、經理人或現任職員。若仍具資格且尚未派定新代表，負責人變更本身不使他解任；若已喪失會員代表資格，縱未改派，在任理監事也應即解任，由候補依序遞補。';
 const common='公司不會只因改派代表而退會。新代表須符合代表資格，得依法行使會員代表權利，但不能直接接任原人的理事或監事。理監事由會員代表互選。';
 if(v==='yes')return common+'新代表已正式派定，原代表喪失代表資格；原代表若任理事或監事，應即解任，由候補理事或監事依序遞補。';
 if(managerChanged)return '公司負責人已變更，與是否正式改派公會會員代表是兩件事。'+eligibility+common+'若日後正式派定新代表，原代表喪失其代表資格，在任理監事應即解任，由候補依序遞補。';
 if(v==='no')return '目前只是考慮、尚未正式派定新代表，不能只因這個構想就說舊代表喪失資格或舊任理監事立即解任。'+common+'若日後正式派定，原代表喪失資格且在任理監事應即解任，由候補依序遞補。';
 return common+'只須確認新代表有沒有正式派定。若已派定，原代表喪失資格；若是理事或監事，應即解任，由候補依序遞補。還沒派定時，僅討論不會自動使舊代表失去席位。';
}
const contextualGuard=(c,p)=>c&&p?.guild&&p?.county;
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>450||banned.test(t.replace(/不是商業(?:同業)?公會/g,''))||/(?:不是|並非)商業(?:同業)?公會/.test(t))return null;
 const fresh=/^(?:換題|換新問題|另問)/.test(t);
 const s=t.replace(/^(?:換題|換新問題|另問)[：:，,]?/,'');
 const correction=!fresh&&/^(?:只更正|更正)/.test(s)&&prior?.scope==='commercial-rep-change-seats'&&/還沒正式改派|尚未正式改派|未正式改派|已正式改派|已正式派定/.test(s)&&!/更正.{0,7}(?:乙公司|另一家公司|只更正B(?:方|案)?[：:，,])/.test(s);
 const changedManager=/(?:更換|換了|改了|換掉|變更|換新)(?:公司)?負責人|負責人(?:已|有|也)?(?:更換|換了|變更|換人|換掉|換成)/;
 const g=guild.test(s)&&company.test(s)&&(repChange.test(s)||(changedManager.test(s)&&/原代表|舊代表|會員代表/.test(s)))&&officer.test(s);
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
 const steps=[...(includeGuild?[['商業同業公會：公司、代表與理監事席次',sayGuild(state,changedManager.test(gClause))]]:[]),...(includeCounty?[['縣（市）商業會：代表名額',countyGroup?clubQuota:companyQuota]]:[])];
 const refs=[...(includeGuild?[ref(16,'公司改派代表'),ref(18,'代表權利'),ref(20,'理監事互選'),ref(25,'解任及候補遞補')]:[]),...(includeCounty?[ref(55,'縣（市）商業會會員種類'),ref(60,'團體與公司代表名額')]:[])];
 return {direct:true,guarded:true,title:'商業同業公會換代表，與縣商業會派人分開',category:'商業團體｜會員代表與理監事',summary:steps.map(x=>x.join('：')).join(' '),steps,refs,commercialRepChangeSeatsContext:{scope:'commercial-rep-change-seats',guild:includeGuild,county:includeCounty},questionState:{focus:'commercial-rep-change-and-seats'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialRepChangeAndChamberSeats=route;
})(typeof window==='undefined'?globalThis:window);
