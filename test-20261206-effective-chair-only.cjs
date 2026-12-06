const {test}=require('node:test'),a=require('node:assert/strict');
const {effectiveChairOnly:f,route}=require('./association-chair-resignation-deadlock.js');
const text=x=>[x.title,x.summary,...x.steps.flat()].join('\n');
test('formal chair vacancy with retained seat is neither recall nor alternate replacement',()=>{
 const x=f('一般協會理事長已書面辭去理事長職務，依法已解任但理事仍在任，應由誰選新理事長、從何日起算補選期限？');
 a.equal(x.explicitEffectiveChairOnly,true);
 a.match(text(x),/理事會依法在出缺日起一個月內補選[\s\S]*決議准辭之日[\s\S]*不能把仍在任者當成理事已出缺/);
});
test('spoken and negated statement keep the actual role and stage',()=>{
 for(const q of [
  '我們是一般協會，會長不當頭了，信已收、辭職也生效了，可是他還是理事。誰選新的，要在多久內選好？',
  '不是辭理事，是我們一般協會的理事長只辭會長、已經正式解任。要從卸下這個職務哪天開始算，哪個會議負責選？'
 ])a.match(text(route(q)),/只辭理事長[\s\S]*准辭/);
});
test('below six months is an exception, exactly six months is not',()=>{
 const q='一般協會理事長書面請辭且已正式解任，還留理事，多久內補選？任期';
 a.match(f(q+'還剩五個月。').summary,/可以|可在/);
 a.match(f(q+'還剩六個月。').summary,/原則.*一個月內補選/);
 a.doesNotMatch(f(q+'還剩六個月。').summary,/得.*代理/);
});
test('no effective resignation inferred from verbal intent, uncertain approval, recall or another group',()=>{
 for(const q of [
  '一般協會會長只是在會議上口頭說不做，沒有書面辭職、也沒有解任，現在理事會可以直接補選會長、開始算一個月嗎？',
  '一般協會理事長寫辭呈，還是理事，但不知道有沒有生效，誰選新理事長？',
  '一般協會理事長依法被罷免，但仍是理事，誰補選？',
  '商業同業公會理事長書面辭去理事長職務、已正式解任但還是理事，多久補選？',
  '一般協會理事長已書面請辭且已解任，同時辭理事，理事會多久補選？'
 ])a.equal(f(q),null,q);
});
