const {test}=require('node:test'),a=require('node:assert/strict'),{commercialAssemblyAndCountyRepresentative:r,commercialProxyHeadcount:p}=require('./chair-candid-questions.js');
test('同業大會數字與商業會代表都答，且分條',()=>{
 const crossed='甲屏東縣商業同業公會大會25位親到，13份各不同合格代表的委託，問認列及總出席；乙屏東縣商業會公會團體會員代表名額看什麼，直接公司派幾位及資格？';
 const mixed=r(crossed);a.match(mixed?.summary??'',/37 人.*縣市商業會.*經費比例及章程/);a.match(mixed.steps.at(-1)[1],/負責人或經理人/);
 const reverse=r('甲屏東縣商業會直接會員的代表名額怎麼定？；乙屏東縣商業同業公會會員代表大會25人親自出席、13份有效書面委託，合計多少？');a.match(reverse?.summary??'',/37 人/);
 const oral=r('我們這個同業公會要去縣商業會開會，派幾個人是各會一樣，還是看我們分攤的經費，有規定嗎？');a.match(oral?.summary??'',/經費分攤比例和該商業會章程/);
 const changed=r('更正，這題不是商業會，問的是加入屏東縣商業同業公會的公司派代表，換代表由誰決定、以什麼文件確認？');a.match(changed?.summary??'',/由原派代表的會員公司或行號決定改派/);a.match(changed.steps[0][1],/書面聲明/);
 const short=p('換題：商業同業公會大會本人親自出席25人，13張書面委託都由不同合格代表持有，總出席最多多少？');a.match(short?.summary??'',/37 人/);
 for(const q of ['商業同業公會理事會委託出席怎麼算？','屏東縣商業會的自有會館可以設定抵押嗎？','一般協會會員大會、屏東縣商業會代表派幾個？','商業會名額資格被法院撤銷，替代代表是誰？'])a.equal(r(q),null,q);
});
