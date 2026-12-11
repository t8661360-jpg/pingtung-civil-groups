const test=require('node:test'),assert=require('node:assert/strict');
const route=require('./commercial-paired-admission');
const q='甲是屏東縣商業同業公會；乙是已在屏東實際開業、確定沒有相符同業公會的公司。甲乙分別要加入哪個會？';
test('同對話更正「不是沒有對口」並有明確正向證據，保留公會方',()=>{const a=route(q);assert.ok(a?.localGuildContext?.guildCompanyPair);const r=route('更正：原先說沒對口不正確，已查到有。兩方各加哪裡？',a.localGuildContext);assert.match(r.summary,/甲公會本身要加入屏東縣商業會.*乙公司加入屏東同一業別/);});
test('有明確主詞的否定修正，也不會讓沒有優先覆蓋正向事實',()=>{const a=route(q);const r=route('更正：不是沒有對口公會，乙已查到有相符公會；甲仍不變。',a.localGuildContext);assert.match(r.summary,/乙公司加入屏東同一業別/);});
test('無事實結論的問法不可誤當已有對口',()=>{const a=route(q);const r=route('更正：乙還沒查到有沒有對口公會；甲仍不變。',a.localGuildContext);assert.match(r.summary,/若有對口/);assert.equal(route('更正：原先說沒對口不正確，還要再查。',a.localGuildContext),null);});
test('無前情、換題或換營業據點不沿用公會與公司',()=>{const a=route(q);assert.equal(route('更正：原先說沒對口不正確，已查到有。',null),null);assert.equal(route('換題：分公司已查到有對口公會。',a.localGuildContext),null);});
