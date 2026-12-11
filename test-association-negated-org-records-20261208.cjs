const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-closed-records-and-notice');
const q='我們是一般協會，不是公會。12月1日會員大家開完會都回去了，這場會員大會的紀錄幾天內要送？從什麼時候算？';
test('否定公會不覆寫明確一般協會身分，實際閉會起算',()=>assert.match(route(q).summary,/閉會起算.*30 日/));
test('否定會員大會改口前的誤稱理事會',()=>assert.match(route('12月1日開完會了，補充一下：剛講成理事會不對，我問的是一般社團的會員大會紀錄。幾天內送和從哪天算？').summary,/30 日/));
test('不屬公會的決算確實未表決，分開處理',()=>{const r=route('我們是一般協會、不屬公會。會員大會12月1日閉會，決算有排議程但沒表決；開完會幾天內交紀錄？可以寫成決算通過嗎？');assert.match(r.summary,/30 日/);assert.match(r.summary,/據實記載尚未表決/);});
test('更正這場仍休會而非閉會',()=>assert.match(route('更正：這場會員大會其實只是休會，還沒正式閉會。',route(q).closedRecordNoticeContext).summary,/還沒開始算/));
test('未識別或明確公會不適用一般協會特例',()=>{for(const s of ['會員大會開完但不知道團體類型，幾天內送會議紀錄？','我們是商業同業公會。會員大會12月1日已散會，會員大會會議紀錄要從哪一天起算、幾天內送主管機關？','我們不是一般協會，是合作社。會員大會已散會，會議紀錄幾天內送？'])assert.equal(route(s),null);});
