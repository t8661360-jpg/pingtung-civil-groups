const {test}=require('node:test'),a=require('node:assert/strict');
const live=require('./association-live-quorum-recount.js').liveAssemblyMotion;
const base='一般協會會員大會有60個應出席，紙本簽到34人，但有人說只剩29人在場。清點要不要先表決、誰處理？若清完剩29人，要休會還是散會？';
const oral='我們普通協會開大會，名單60個，34個有簽到，現場聽說剩29個，有人喊要點一次，主席能直接用簽到數繼續投票嗎、點人要怎麼過、點完不足要怎麼辦？';
test('34 簽到不是 60 分母，傳聞不算結果，條件式答 29 應散會',()=>{for(const q of [base,oral]){const r=live(q);a.equal(r.associationQuorumRecount.total,60);a.doesNotMatch(r.summary,/立即宣布散會/);a.match(r.steps.map(x=>x[1]).join(' '),/至少31人/);a.match(r.steps.map(x=>x[1]).join(' '),/29.*散會/);}});
test('已表決並正式清點可重算，並保存前句 60；31 達標 29 散會',()=>{const p=live(oral).associationQuorumRecount;for(const n of [29,31]){const r=live('更正，經同意清點後不是30個，是'+n+'個人在場，60個應出席沒改。那有沒有過半？可以繼續嗎？',p);a.equal(r.associationQuorumRecount.current,n);a.match(r.summary,n===31?/已達.*31/ :/未達.*31.*散會/);}});
test('沒有正式清點就不採用數字；跨類型重置',()=>{const p=live(oral).associationQuorumRecount;for(const q of ['更正，聽說剩31人，還沒正式清點，可以繼續嗎？','更正，如果經同意清點後是31個人在場，可以繼續嗎？','新題，合作社經同意清點後是31個人在場，可以繼續嗎？']){const r=live(q,p);a.notEqual(r?.associationQuorumRecount?.state,'confirmed');a.doesNotMatch(r?.summary??'',/已達31|宣布散會/);}});
