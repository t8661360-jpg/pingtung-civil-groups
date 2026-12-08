const test=require('node:test'),a=require('node:assert/strict'),r=require('./commercial-chamber-join').route;
test('公會那塊招牌想進縣商業會，否定店家不當成入會主詞',()=>{const x=r('我們組的同業公會，那塊招牌本身想進屏東縣商業會，不是店家要再辦入會，該誰加入？');a.match(x.summary,/若這是本縣依法成立/);a.match(x.summary,/公會本身加入/);});
test('具正式類型且明示不是旗下店家',()=>{const x=r('屏東縣已立案的商業同業公會當縣商業會會員，不是店家要再辦入會，該誰加入？');a.match(x.summary,/由公會本身加入/);a.doesNotMatch(x.summary,/若這是/);});
test('真的混有公司當申請人不截走',()=>{const x=r('屏東縣商業同業公會與另一家公司各自要加入屏東縣商業會嗎？');a.doesNotMatch(x?.title||'',/公會本身加入縣商業會/);});
