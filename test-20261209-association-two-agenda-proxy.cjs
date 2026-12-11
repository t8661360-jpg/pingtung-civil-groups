const {test}=require('node:test'),a=require('node:assert/strict'),{ordinaryAgenda}=require('./association-charter-tally-order.js');
const q='另問，我們普通協會只有縣府立案，一百名正式會員，到會有六十人，另十份有效書面委託。大會一案修章有47票同意，日常活動案只有35票，昨天已實閉。兩案出席及通過票數、紀錄跟章程報送？';
test('simultaneous separate thresholds: uncertain proxies get scenarios, not guessed total',()=>{
 const r=ordinaryAgenda(q);a.match(r?.summary||'',/先確認.*70 人.*36 票，35 票未達.*47 票，47 票達/);
 a.match(r.summary,/全部不能計入.*60 人.*31 票，35 票達/);
 a.match(r.steps[1][1],/已實際閉會.*30日/);
});
test('verified separate eligible proxies enable the known 70 denominator',()=>{
 const r=ordinaryAgenda(q.replace('有效書面委託','有效書面委託各給不同合格在場會員'));
 a.match(r?.summary||'',/已核有效代理.*70 人.*36 票，35 票未達.*47 票，47 票達/);
 a.doesNotMatch(r.summary,/全部不能計入/);
});
test('does not apply ordinary filed-association path to court-registered or group-crossing questions',()=>{
 a.notEqual(ordinaryAgenda(q.replace('只有縣府立案','已在法院登記'))?.title,'兩案共用有效出席，分開算同意票');
 a.notEqual(ordinaryAgenda(q.replace('普通協會','商業同業公會'))?.title,'兩案共用有效出席，分開算同意票');
});
test('reject denied amendment and conflicting meeting identities',()=>{
 a.notEqual(ordinaryAgenda(q.replace('一案修章','不是修章'))?.title,'兩案共用有效出席，分開算同意票');
});
