const t=require('node:test'),a=require('node:assert/strict'),{explicitCharterMultiTally:f}=require('./association-charter-counted-consent');
const q='另問，已在法院登記的社團法人有80社員，42人有效出席，大會修章拿到31票，夠出席嗎、要幾票、可把缺的票用群組補嗎、如果改走全體書面要多少、副知誰、紀錄要不要另送、要不要向法院確認變更登記？';
t('the vote from this specific amendment is read alongside meeting and written routes',()=>{const r=f(q),s=JSON.stringify(r.steps);a.equal(r.charterVoteContext.status,'member');a.match(s,/至少 41 人有效出席；42 人已達出席門檻.*至少 32 票同意；31 票未達同意票門檻，差 1 票.*至少需 54 份.*30日內.*法院/s);a.match(r.summary,/不要把會後LINE/);});
t('same phrasing with 32 passes the numeric threshold and 40 attending fails regardless of votes',()=>{
 a.match(f(q.replace('大會修章拿到31票','修章案最後得到32票')).summary,/達門檻/);
 a.match(JSON.stringify(f(q.replace('42人有效出席','40人有效出席')).steps),/40 人未達出席門檻/);
 const c=f(q.replace('已在法院登記的社團法人','一般協會，只有縣府立案'));a.equal(c.charterVoteContext.status,'filed');a.match(c.summary,/28 人/);
});
t('no guessing eligibility, abstentions, unrelated motions or other entities',()=>{
 for(const s of [q.replace('大會修章拿到31票','大會修章有棄權31票'),q.replace('大會修章拿到31票','大會修章另有別的議案拿到31票'),q.replace('已在法院登記的社團法人','普通合作社'),q.replace('已在法院登記的社團法人','法院登記的社團法人會員代表大會')])a.equal(f(s),null);
});
