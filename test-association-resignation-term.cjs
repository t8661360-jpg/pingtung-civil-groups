'use strict';
const assert=require('node:assert/strict');const route=require('./association-resignation-term.js');
const q=["理事、監事總辭，是否可以改選下一屆？","我們一般協會說所有理監事都不幹了，但只有理事會准了書面的理事辭呈，監事會還沒開，這算總辭嗎、要候補還是可以直接改選新一屆？","重講，只有一位理事已經書面交件准辭，六席裡遞補後還剩四位；這時候是補選還是同屆、能不能換掉仍在任的監事、三分之二是看實到人數嗎、要另外報新的名冊嗎？","其實理事監事是真的全數離任，候補書面放棄，主管機關還沒正式限期整理。是不是可以會員自己發通知、任務誰接、章程如何處理、無法召集找誰、能不能直接下一屆、移交舊檔能不能丟？","另案，改成已正式限期整理的普通協會，不是合作社也不是普通補選：整理小組已確認會籍、已用書面通知，會員大會將選理事監事，算新一屆嗎、誰接印信、幾天交接、整理小組何時解散、銀行要不要核對印鑑、以前的會議紀錄誰收、若沒人願意參選能不能延、沒完成是不是自動重選、還有會員地址要不要一起公開？","一般協會兩位理事已經書面請辭、理事會也准了，還有候補，讓他們遞補算新一屆嗎？","另案，普通合作社解散後清算完要多久向主管機關報告？","一般協會理事長書面辭職已經准辭，剩下六個月請問如何補選？"];
const status=(r)=>r?.resignationTermContext?.kind;
const body=(r)=>[r.title,r.summary,...r.steps.flat()].join(' ');
const a=route(q[0]),b=route(q[1]),c=route(q[2],b.resignationTermContext),d=route(q[3],c.resignationTermContext),e=route(q[4],d.resignationTermContext),f=route(q[5]);
assert.equal(status(a),'verify');assert.equal(status(b),'verify');assert.match(body(b),/理事會的准辭不能代替監事會/);
assert.equal(status(c),'ordinary');assert.match(body(c),/章程6席、遞補後4位在任，門檻至少4位.*已達門檻.*不是看某場會議的實到人數.*原本在任的監事不因此換掉.*30日/);
assert.equal(status(d),'blocked');assert.match(body(d),/沒有正式限期整理.*不要自行召集/);
assert.equal(status(e),'formal');assert.match(body(e),/算新一屆.*10日內.*最多三個月.*不會自動變成再選一次.*不因此要公開/);
assert.equal(status(f),'ordinary');assert.match(body(f),/本屆缺額，不另起一屆/);
assert.equal(route(q[6],e.resignationTermContext),null);
assert.equal(route(q[7],e.resignationTermContext),null);
assert.equal(route('商業同業公會的理事監事總辭算新一屆嗎'),null);
assert.equal(route('換題，一般協會要募集公益款，之前說的限期整理而已'),null);
assert.equal(status(route('更正，還沒正式限期整理，候補全放棄，無理事和監事能接，怎麼召集？',e.resignationTermContext)),'blocked');

assert.equal(status(route('我們一般協會全體理事和監事都已合法離任，候補也都書面放棄，不是已正式限期整理，還可以自行召集新一屆嗎？')),'blocked');
assert.equal(route('一般協會會不會被正式限期整理？會員大會要怎麼開？'),null);
