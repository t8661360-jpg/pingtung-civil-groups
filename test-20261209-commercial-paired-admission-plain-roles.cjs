const {test}=require('node:test'),a=require('node:assert/strict');
const route=require('./commercial-paired-admission.js');
const guild='另問，屏東這個商業同業公會本身要加入縣商業會嗎？';
const q='另外一家屏東新開的公司，';
test('plain applicant sentences keep both and the company deadline',()=>{
 const yes=route(guild+q+'確認有對口公會，公司又要加哪一個？');
 a.match(yes.summary,/團體會員/);a.match(yes.summary,/加入屏東當地相符/);a.match(yes.steps[2][1],/實際開業後一個月/);
 const no=route(guild+q+'確定沒有對口的公會，公司要加哪一個、領登記證起算還是開業起算、誰是縣商業會直接會員？');
 a.match(no.summary,/團體會員.*直接加入屏東縣商業會/);
 const fix=route('更正是另外那家公司查到有對口公會，不是沒有；公司現在要加誰？屏東這個同業公會原來要加入的地方有變嗎？',no.localGuildContext);
 a.match(fix.summary,/公會本身要加入屏東縣商業會.*加入屏東當地相符/);
});
test('unconfirmed internet search is a narrow clarification; use scope-specific choices',()=>{
 const unknown=route(guild+q+'暫時只是在網路查不到有沒有對口公會，公司現在要加哪一個？');
 a.match(unknown.summary,/網路查不到不等於確定沒有/);a.equal(unknown.choices.length,2);
 for(const [i,re] of [/加入屏東當地相符/,/直接加入屏東縣商業會/].entries())a.match(route(unknown.choices[i].question,unknown.localGuildContext).summary,re);
 a.equal(route('更正公司查到有對口公會。'),null);
 a.equal(route(guild+q+'確認有對口公會，公司又要加哪一個？還要問理監事改選。'),null);
});
