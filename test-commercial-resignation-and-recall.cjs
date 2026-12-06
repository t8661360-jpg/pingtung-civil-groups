const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-resignation-and-recall');
const one='屏東縣商業同業公會理事長以外的一名理事自己書面請辭理事，理事總共9人、出席5人、3人同意；不是會員大會要罷免。這次理事會有成會嗎？三票足以通過他的請辭嗎？';
const paired='屏東縣商業會一位理事自請辭職，理事總數9實到5且4同意，這可通過嗎？同場一件普通案3票也過嗎？另一團體是縣商業同業公會，執行職務違法的理事要罷免，代表60名中6名提案，出席40、同意27。提案、出席和同意三項各達門檻嗎？';
test('negative recall is not a member-assembly threshold',()=>{
 const oral=route('縣商業同業公會，一個理事本人說要辭掉理事，理事總共九位、來了五位，三個人點頭同意，不是會員大會罷免。這樣理事會有開成、可以准辭嗎？');a.match(oral.summary,/實際 3 票不足/);
 const r=route(one);a.match(r.summary,/至少 5 名出席；實到 5 名，出席達標.*4 票；實際 3 票不足/);a.doesNotMatch(r.summary,/六名|罷免（會員/);
 const mix=route('普通縣級商業同業公會：一名理事自己請辭，9名理事到5名，只有3票同意；同一場普通會務採購案3票同意。這兩案是否各通過，請辭是理事會還是先送會員大會表決？');
 a.match(mix.summary,/實際 3 票不足.*普通案按有效同意票算，須至少 3 票，3 票達到普通案門檻/);
});
test('separate bodies and only proposed recall votes remain pending',()=>{
 const r=route(paired);a.match(r.summary,/商業會.*4 票達到准辭.*普通案.*3 票達到.*商業同業公會.*實際 6 名達標.*實到 40 名達標.*實際 27 票達同意門檻/s);
 const m=route(paired.replace('同意27','同意26'));a.match(m.steps[1][1],/實際 26 票未達/);
 const change=route('更正前面只改縣商業同業公會：27票其實只是預估，會員大會還沒就罷免案投票，不是已經通過。縣商業會理事辭職4票是真的，還能按各自原本的結論嗎？',r.commercialResignationRecallContext);
 a.match(change.steps[0][1],/實際 4 票達到/);a.match(change.steps[1][1],/沒表決，預估票不是有效同意票/);
});
test('separate older control branches and unverified or proxy attendance',()=>{
 for(const q of [one.replace('理事長以外的一名理事','理事長').replace('請辭理事','請辭理事長'),one.replace('出席5人','出席5人含代理1'),one.replace('3人同意','3人只預估同意，還沒投票'),one.replace('3人同意','不同意3票'),paired.split('另一團體是')[1],'換新題，普通合作社何時要報備決算？'])a.equal(route(q),null,q)
});
