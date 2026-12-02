const assert=require('node:assert/strict');
const {route}=require('./office-resignation-scope');
const r=route('我們理事長還沒辭職，是兩個普通理事說不做；能先請候補表決會費、再把名單一起送嗎？');
assert.match(r.summary,/理事長沒辭.*口頭.*候補還不能/);
assert.match(JSON.stringify(r.steps),/確實出缺.*依序.*會員大會通過.*30日/);
const c=route('其實是已辭二十天而且依法通過的是理事長本人，剩五個月，候補可以代理嗎？',r.officeResignationContext);
assert.match(c.summary,/正式出缺.*候補理事不能.*自動代理/);
assert.match(JSON.stringify(c.steps),/一個月內.*常務理事互推.*30天/);
for(const q of ['普通合作社理事會主席正式辭職，剩五個月，候補可以代理嗎？','協會理事長尚未依法通過辭職，剩五個月，候補能代理嗎？','協會理事會已依法准辭理事長，但任期剛好六個月，候補可代理嗎？','協會監事口頭辭，候補能先投票？','商業同業公會已辭理事長，候補可以代理嗎？'])assert.notEqual(route(q)?.questionState.focus,'cross-candid-vacancy');
