const assert=require('node:assert/strict');
const {route}=require('./industrial-representative-change');
const a=route('工業同業公會不是商業公會，工廠正式改派後，原來那位還握著理事職位，又替別人拿委託書來大會。這三種身分能算嗎？');
assert.match(a.summary,/同一代表席次經有效改派後，只算新代表一人/);
assert.match(a.steps.flat().join(' '),/應即解任.*原代表已失資格就不能再以該資格取得或委託票/);
assert.ok(route('是工業同業公會，工廠昨天換人了，舊的那個還想去大會投票、當監事。要怎麼算？'));
assert.match(route('工業同業公會不換代表，只改派監票員；工廠原來那位也是理事，可以投票嗎？').summary,/不會因此取消原會員代表資格/);
assert.equal(route('商業同業公會不是工業公會，工廠正式改派後，原來那位還握著理事職位，又替別人拿委託書。'),null);
assert.equal(route('換個問題，東港鎮有哪些文化團體？',a.industrialRepresentativeContext),null);
