const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-chamber-join');
test('formed guild slang refers to itself, not its shops',()=>{
 const x=route('我們這個公會組好了，縣商業會是不是還得再加？不是問各家店。');
 a.match(x?.summary??'',/若你說的是.*公會本身加入/);
 a.equal(route('我們這個工會組好了，縣商業會是不是還得再加？不是問各家店。'),null);
});
test('company counterpart correction does not erase the other trade guild',()=>{
 for(const [q,re] of [
 ['一間新開的公司有相符同業公會、同一縣已有依法成立的同業公會，分別要加入誰、兩邊的入會義務算同一件事嗎？',/開業後一個月內.*相符的同業公會/],
 ['同一縣的公司沒有相符同業公會，而另一業有成立的公會沒加入縣商業會，分別要加誰、公司開業期限、誰通報未入會、兩種是否都開罰鍰、縣商業會代表怎麼分？',/確無相符公會.*公司、行號會員/],
 ['只更正，公司那一業其實有相符公會，另一業既存公會仍未入縣商業會。剩下怎麼辦？',/有相符公會.*相符的同業公會/]
 ]){const x=route(q);a.match(x?.summary??'',re);a.match(x.summary,/另一個依法成立.*商業會/);a.match(JSON.stringify(x.steps),/不(?:能|由)直接|不能直接套/);}
});
