const assert=require('node:assert/strict');
const {test}=require('node:test');
const route=require('./charitable-fundraising-closeout');
const text=a=>JSON.stringify(a);
test('公益勸募現金與第一份報告分開，期滿前情不必重問',()=>{
 for(const q of [
 '不是整個計畫結束，只有可以募錢的時間到了。現在想付同一案的材料費剛好一萬元，可不可以拿現金付？要先公告什麼、什麼時點要報？',
 '我們辦過公益勸募許可，期滿那筆善款要付剛好一萬元的同意用途，又要報第一次收支，是不是用現金、報表等整案做完一起交？',
 '先問收支要公告什麼，勸募許可期滿了；支出剛好一萬塊可不可以付現？'
 ]){const a=route(q); assert.match(a.summary,/不能付現/);assert.match(text(a),/期滿翌日起30日內.*執行完竣後30日內/);}
});
test('不足一萬不假設禁付現；不能把此規則套到另一款源',()=>{
 const a=route('另問，有公益勸募許可，仍是從那筆募款支出，但這次確實只付九千九百九十九元，沒有刻意拆單，可以用現金嗎？');
 assert.match(a.summary,/9,999元.*不禁止.*核准用途/);
 for(const q of ['另問，沒有許可，一般社區協會用會費買材料一萬元可付現嗎？','另問，沒有公益勸募許可，支出剛好一萬元能付現嗎？','另問，合作社用會費付一萬元可用現金嗎？','另問，公益勸募許可期滿後又公開募到新錢找不到捐款人怎麼辦？'])assert.equal(route(q),null,q);
});
