const {test}=require('node:test'), a=require('node:assert/strict'), {route}=require('./commercial-chamber-join.js');
test('discarded shop clause is not the legal applicant',()=>{
 for(const q of ['另問，同業大家組的公會，不是問會員店家，要加入縣商會嗎？','另問，不是問底下的店家啦，公會自己要進縣裡那個商會嗎？','屏東縣商業同業公會自己要加入縣商會嗎，不是問店家。'])a.match(route(q)?.summary||'',/團體會員/);
});
test('confirmed absence versus search miss, and not affirmative do not merge actors',()=>{
 a.match(route('另問，屏東已實際營業的公司，主管機關確認這一行沒有同業公會，直接加屏東縣商業會可以嗎？')?.summary||'',/公司、行號會員/);
 for(const q of ['屏東已實際營業的公司，網路上沒查到同業公會，直接加屏東縣商業會可以嗎？','屏東已實際營業的公司，主管機關確認這一行有同業公會，直接加屏東縣商業會可以嗎？'])a.notEqual(route(q)?.category,'商業團體｜無對口的公司入會');
 a.equal(route('不是問底下店家，公會自己要進外商商會嗎？'),null);
 a.notEqual(route('不是問底下店家，公會自己要進縣裡那個商會嗎？另外一家公司有對口要加誰？')?.title,'先看是公會自己要入會，不是問店家');
});
