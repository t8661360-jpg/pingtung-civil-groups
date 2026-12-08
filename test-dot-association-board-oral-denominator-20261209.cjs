const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./board-vacancy-seats').associationDirectorSeats;
const q='我是一般協會理事，章程本屆理事應到七位，五位都是本人到場，普通案有三票同意。先告訴我到場夠嗎、普通案夠嗎？';
test('一般協會理事會七席五人三票，會議層級及人數不混',()=>{
 const k=r(q);a.match(k.summary,/應出席 7 位.*至少 4 位.*本次 5 位.*至少要 3 票.*3 票達到/);
 const less=r('更正，只改成三位本人出席和一張委託，普通案有三票同意。',k.boardSeatContext);
 a.match(less?.summary??'',/本次 3 位本人出席。未達成會/);
 const equal=r('更正，四位本人出席，普通案兩票同意，夠嗎？',k.boardSeatContext);
 a.match(equal?.summary??'',/本次 4 位.*至少要 3 票.*2 票未達/);
});
test('不是剩五席，只來五席；不把它當出缺',()=>{
 const z=r('我們一般協會理事九個實際到任九個，那天只來五個，決議案過半是幾票？不是只剩五席。');
 a.match(z?.summary??'',/應出席 9 位.*本次 5 位.*至少要 3 票/);
});
test('不搶非一般協會、會員大會、改選或不明的代理人數',()=>{
 for(const other of ['一般協會會員大會應到七位，五位本人出席，普通案三票同意嗎？','普通合作社理事會應到七位，五位本人出席，普通案三票同意嗎？','一般協會理事應到七位，五位到場含一張委託，表決夠嗎？','一般協會理事應到七位，五位本人出席，下屆改選三票夠嗎？'])
 {a.doesNotMatch(r(other)?.title??'',/本人出席與同意票/,other);}
});
