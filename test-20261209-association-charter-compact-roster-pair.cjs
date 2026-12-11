const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./association-charter-tally-order.js');
const run=s=>route('一般協會只有主管機關立案，'+s+'，代理10份還沒核過，46票修章，主席宣布先休會同場明天再開。能先答是否過半和期限嗎？');
test('spoken roster-dash-attendance parses both different roles and never conflates numbers',()=>{for(const s of ['正式會員100人到60人','正式會員100人，其中來60人','全體一百有六十到','全體100人，只有60人出席']){const r=run(s);a.match(r?.summary||'',/60 人親自出席.*全體 100 人.*休會.*30日還沒起算/,s);a.doesNotMatch(r.summary,/100 人親自出席/);}});
test('verified distinct proxies still add to second compact quantity only',()=>{const q='一般協會只有主管機關立案，正式會員100人到60人，另外10份已核實有效書面委託各給不同合格在場會員，修章46票。';const r=route(q);a.match(r?.summary||'',/100 人.*60 人親自出席.*共 70 人.*47 票.*46 票未達/);});
test('literal personal count without compact form still applies',()=>{const r=run('總共有100人，昨日60人親自出席');a.match(r?.summary||'',/60 人親自出席/);});
