/* 第303輪（志工）：志工法與人民團體法的適用、志工出席會員大會、服務證與紀錄冊費用、志工隊開帳戶、績優志工團隊獎、親友幫忙算不算志工、禮券、保什麼險、成立志工隊要做什麼 */
const r=require('./round-fixes.js'); const assert=require('assert');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
must(['志工法跟人民團體法衝突怎麼辦','志願服務法跟人團法哪個優先','協會運用志工要依照哪個法','志工要適用什麼法','志工是哪個法管','志工法跟人團法有沒有衝突','志願服務法和人民團體法的關係','人民團體法跟志工法不一樣怎麼辦'],'志工的事依志願服務法');
not(['人民團體法第1條是什麼','協會要依哪個法成立'],'志工的事依志願服務法');
must(['志工可以參加會員大會嗎','志工能不能去開會員大會','志工可以去參加大會嗎','志工可以出席大會嗎','志工可以列席會員大會嗎'],'同時是會員的志工可以出席');
must(['志工可以在大會投票嗎'],'志工身分本身沒有表決權');
must(['志工服務證要錢嗎','志工紀錄冊要錢嗎','志工證多少錢','志工紀錄冊要自費嗎','志工紀錄冊遺失要錢嗎'],'法規沒有寫收費');
not(['志工服務要收費嗎','志工可以向老人收費嗎','志工可以收費嗎'],'法規沒有寫收費');
must(['志工隊可以自己開帳戶嗎','志工隊可以開存摺嗎','志工隊要不要開銀行帳戶'],'志願服務法沒有規定志工隊可以單獨開帳戶');
must(['績優志工團隊要幾個人','績優志工團隊獎要多少人才能申請','績優志工團隊要成立多久'],'志工二十人以上');
must(['志工隊要多少人','志工隊要有幾個人'],'沒有訂人數下限');
must(['協會辦活動找朋友幫忙算志工嗎','親戚來幫忙算義工嗎','鄰居來協會幫忙是不是志工','會員的家屬來支援活動算志工嗎','家人來幫忙算志工嗎','臨時請朋友來幫忙算不算志工'],'單純、偶發');
must(['志工可以拿禮券嗎','志工可以收商品卡嗎','志工可以收紅包嗎'],'拒絕收取報酬');
must(['志工要保什麼險','志工保哪些險','志工要保哪種險'],'應為志工辦理意外事故保險');
{const x=ans('協會要成立志工隊要做什麼');assert(/^協會成立志工隊，主要要做四件事/.test(x.summary),x.summary.slice(0,20));}
{const x=ans('協會怎麼成立志工隊');assert(/^協會成立志工隊，主要要做四件事/.test(x.summary),x.summary.slice(0,20));}
{const x=ans('協會可以找志工嗎');assert(/^可以。/.test(x.summary),x.summary.slice(0,20));}
{const x=ans('志工犯錯協會要負責嗎');assert(x.summary.includes('依第22條由運用單位負責')&&!x.summary.includes('建議運用單位依第16條'),x.summary);}
/* 保險模組：只問要不要保，不回補助核銷說明 */
const vi=require('./association-volunteer-insurance.js').volunteerInsurance;
assert.strictEqual(vi('協會志工要不要保險'),null);
assert.strictEqual(vi('協會志工一定要保險嗎'),null);
assert(vi('志工保險要協會自己出錢嗎'));
assert(vi('協會志工保險費可以用縣府補助嗎'));
/* 志工隊財務模組不搶開帳戶與祥和計畫申請 */
const vt=require('./volunteer-team-governance.js');
const route=vt.route||vt.volunteerTeamGovernance||Object.values(vt).find(f=>typeof f==='function');
if(route){assert.strictEqual(route('志工隊可以自己開帳戶嗎'),null);assert.strictEqual(route('祥和計畫志願服務隊要怎麼申請'),null);}
console.log('r303 OK');
