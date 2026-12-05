const assert=require('node:assert/strict'),{route}=require('./ineligible-association-director');
let r=route('一般協會的在任理事已依程序正式喪失會員資格，沒有爭議。還要先開會員大會罷免嗎？何時解除理事職務，缺額誰接？');
assert.match(r.summary,/立即解任.*候補依序遞補.*不必先開大會/);
assert.deepEqual(r.refs.map(x=>x.title),['人民團體法第15條','人民團體法第23條','人民團體選舉罷免辦法第17條']);
assert.match(route('我們一般社會團體有個理事，依法確定他早就不是會員了。他還會一直當到下次換屆嗎，還是本屆現在就要退下來、候補依序補上？').summary,/立即解任/);
assert.match(route('九席的一般協會有合格候補。以前選出的一名在任理事，現在已依法確定喪失會員會籍，並不是自願辭理事。應該先補人、還是依規定解任，還得投票罷免才生效嗎？').summary,/立即解任/);
assert.match(route('更正，剛才那名一般協會理事其實仍然有會員資格，只是意見跟理事長不合。理事長能不能直接認定他失去資格，自己拔掉他的理事職務？',r.associationDirectorContext).summary,/不能.*直接解除/);
assert.match(route('另問，一般協會的九位在任理事中，一位確定失掉會員資格且有合格候補；另有一位只是不合群但還有會籍。請分別說兩人能不能繼續任職、要不要先罷免，候補只接哪一席？').summary,/兩人分開.*候補只接這一席/);
assert.match(route('一般協會當屆監事已確認喪失會員資格。要不要先罷免？候補怎麼補？').steps[0][1],/該|這位監事/);
for(const q of ['換新題：普通合作社的社員代表不是一般協會理事，出缺有合格候補時，是否依候補名次遞補？','一般協會理事還沒確認失去會員資格，理事長要立即解任嗎？','一般協會理事不是確定失去會員資格，現在要立即解任嗎？','新題，還是拿候補直接補嗎？','一般協會理事長本人已喪失會員資格，怎麼解任與補選理事長？','一般協會理事請辭，任期還有一年，可是他還是會員。候補怎麼補？']){
 const a=route(q,r.associationDirectorContext);if(q.includes('請辭'))assert.ok(!a||!a.summary.includes('立即解任'));else if(q.includes('還沒確認')||q.includes('不是確定'))assert.match(a.summary,/目前不能/);else assert.equal(a,null,q);
}

assert.match(route('一般協會確認在任理事並未喪失會員資格，理事長能先解任他嗎？').summary,/不能.*直接解除/);
assert.match(route('一般協會已確定在任理事沒有失去會籍，理事長要不要直接解任？').summary,/不能.*直接解除/);
assert.equal(route('普通合作社社員代表已確認喪失會籍，候補能不能依原名次遞補？'),null);

assert.match(route('一般協會在任理事可能已依法喪失會員資格，直接解任嗎？').summary,/目前不能/);
