const assert=require('node:assert/strict');
const {route}=require('./meeting-objection-path');
const cases=[
 '另換普通合作社，社員代表是現場選舉，我當天沒有出席，公布結果後有異議要向誰、幾天內、郵寄怎麼算？',
 '我們普通合作社社員代表現場選舉，我那天沒去，知道結果以後有異議，三天要寄給誰？',
 '普通合作社現場選社員代表，我本人當日未到場，那幾天內向誰反映選舉結果異議？'
];
for(const q of cases){
 const r=route(q);
 assert.match(r?.summary??'',/您說當天未出席.*3 日內書面向主管機關.*郵戳/);
 assert(r.refs.some(x=>x.source.endsWith('flno=37')));
}
const r=route('更正，同樣那一場，我當天有到場，不是沒出席，選舉結果異議還有三天郵寄嗎？',route(cases[0]).meetingObjectionContext);
assert.match(r?.summary??'',/您已出席.*當場向主席/);
assert.doesNotMatch(r.summary,/要在會議後 3 日/);
assert.match(route('普通合作社現場選社員代表，有異議要向誰說，沒說我本人出席狀態。').summary,/現場選舉/);

assert.match(route('普通合作社現場選社員代表，我當天有到場但那天沒去找主席，對選舉結果有異議。').summary,/您已出席/);
