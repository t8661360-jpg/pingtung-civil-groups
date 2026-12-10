const {test}=require('node:test');const assert=require('node:assert/strict');
const {associationDirectorSeats:f}=require('./board-vacancy-seats.js');
const target=[
 '一般協會章程訂理事9席，辭職已准，候補理事按順序都遞補完，目前剩5席。應補選到幾席？',
 '我們這個一般協會理事本來要有九個，備取都叫完了只剩五咖，還得補滿嗎？',
 '理事不是還有六席，我更正一下，九席裡候補全遞補後只剩五席，是一般協會，要另外改選下一屆嗎？'
];
test('Arabic, colloquial and corrected vacancy all fill to full quota',()=>{
 for(const q of target){const r=f(q);assert.match(r.summary,/5／9.*補選 4 席足額.*大會.*本屆/);assert.match(r.refs[0].source,/flno=17$/);}
});
test('individual roles, exact boundary and context correction',()=>{
 const d=f('一般協會理事9席、候補補完剩5位，監事3席剩2位。兩邊要不要補選、理事補到幾位、補上的人是不是從頭算一屆？');
 assert.match(d.summary,/理事.*補選 4 席.*監事.*2／3.*不因這條強制/);
 const a=f(target[0]), b=f('更正，遞補完現在只剩6席，還要補選嗎？',a.boardSeatContext);
 assert.match(b.summary,/6／9.*已達.*不因這條強制/);
 assert.equal(f('更正，監事遞補完只剩6席，要補選嗎？',a.boardSeatContext),null);
});
test('known quota with unknown or unconfirmed replacements does not invent a count',()=>{
 const r=f('一般協會理事9席，候補都用完，忘了剩幾位，是否補選？');assert.match(r.summary,/章程定 9 席，只需確認/);
 const x=f('一般協會理事9席候補補完剩6位，監事9席剩5位，兩邊要不要補選？');
 assert.match(x.summary,/監事章程定 9 席.*先確認同職候補.*如果.*補選 4 席/);
});
test('not a vacancy for these interpretations',()=>{
 for(const q of ['普通合作社理事9席，候補用完剩5位，要補選嗎？','一般協會理事9席但沒人辭職，這場候補補完後出席5位，要補選嗎？','一般協會理事9席，目前還沒遞補，剩5位，要補選嗎？'])assert.doesNotMatch(f(q)?.summary??'',/補選 4 席足額/);
});
