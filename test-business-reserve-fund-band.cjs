const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./organization-reserve-fund');
test('明確與白話使用預算收入兩端，不用決算結餘',()=>{
 for(const q of ['縣商業同業公會的會務發展準備基金，是按預算收入還是按決算結餘？預算收入200萬而決算未短絀，最低最高各多少？','咱同業公會預算進來兩百萬，去年這次決算沒虧，會務發展那一包至少要放八萬嗎、最多是不是二十萬？'])assert.match(route(q).summary,/80,000至200,000/);
});
test('甲少一元、乙已短絀可不提，不互套',()=>{
 const a=route('甲商業同業公會預算收入200萬、決算沒短絀；乙縣商業會預算收入200萬、決算確定短絀。甲可以只提七萬九千九百九十九元嗎？乙今年可以不提嗎？兩家分開答。');
 assert.match(a.steps[0][1],/79,999元低於一般提列下限1元/);
 assert.match(a.steps[1][1],/短絀，可不提列/);
});
test('縣商業會上下限更正與公會短絀條件獨立',()=>{
 const a=route('屏東縣商業會不是一般協會，預算收入200萬、決算沒短絀，會務發展準備基金提20萬零1元能不能？已有基金與利息，能否混在普通帳戶？理事會通過但主管機關未核准可否動支利息？隔壁商業同業公會如果決算短絀是不是可以不提，已存基金仍要核准嗎？');
 assert.match(a.steps[0][1],/200,001元超出上限1元/);
 assert.match(a.steps[1][1],/不能因此跳過/);
 const b=route('更正，屏東縣商業會不是提20萬零1元，是提剛好20萬，預算收入仍200萬，沒有短絀，單就上限合不合？',a.reserveFundContext);
 assert.match(b.summary,/200,000元剛好到上限/);
});
test('否定公會後保留社會團體二成，職業工會不劫持',()=>{
 const a=route('換題，我是一般社會團體協會，不是商業同業公會。年度總收入200萬，提準備基金40萬，理事會尚未通過動支。上限合理嗎、利息能先轉帳嗎？');
 assert.match(a.summary,/400,000元剛好達上限/);
 assert.equal(a.reserveFundContext.org,'social');
 assert.equal(route('職業工會的準備基金提列最多多少？'),null);
});

test('以整元辨認千分位數字，拒絕猜測小數金額',()=>{
 const a=route('縣商業會預算收入2,000,000元、決算沒短絀，會務發展準備基金提200,001元能不能？');
 assert.match(a.summary,/200,001元超出上限1元/);
 const b=route('縣商業會預算收入200.5萬，決算沒短絀，會務發展準備基金提列二十萬可以嗎？');
 assert.doesNotMatch(b.summary,/預算收入200元|範圍為8至20元/);
});

test('不把有沒有虧損當成已確定短絀',()=>{
 const a=route('本縣商業同業公會的會務發展準備基金想提九萬元，但不知道本年預算收入總額，也不知道決算有沒有短絀；理事會已通過動用存下的利息，但還沒主管機關核准。先講能確定的。');
 assert.match(a.summary,/請確認年度預算收入總額及決算是否短絀/);
 assert.doesNotMatch(a.summary,/決算已短絀/);
});
