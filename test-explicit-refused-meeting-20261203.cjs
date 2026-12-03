const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./requested-extraordinary-meeting.js');
test('refused board is named even if the speaker uses a negative verb',()=>{
 for(const q of ['一般協會的理事長一直不肯開理事會，我們過半數理事要連署，書面交給誰、有期限嗎、不開可否自己召集、證明留什麼？','協會理事連署，理事長還是拒絕召開理事會，雙掛號送達後多久開？']){
  const r=route(q);a.match(r.summary,/理事長.*15日內開完/);a.equal(r.choices,undefined);a.match(JSON.stringify(r.steps),/雙掛號寄給理事長.*回執.*實際收到.*不是從投郵日/);
 }
});
test('keep supervisor, cooperative board, and underspecified types separated',()=>{
 const r=route('一般協會監事會召集人不願意開監事會，我們已書面連署，可以自己召集嗎？');a.match(r.summary,/監事會召集人.*15日/);a.equal(r.choices,undefined);
 const c=route('普通合作社的理事會主席不肯開理事會，過半數已書面連署，可不可以自己召集？');a.match(c.summary,/共同署名召集/);
 a.ok(route('協會不肯召集的是哪一個會議我還不知道，想連署，需要找誰？').choices.length>=2);
});
