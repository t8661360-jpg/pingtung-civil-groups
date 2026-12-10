const t=require('node:test'),a=require('node:assert/strict'),f=require('./fundraising-cash-boundary').route;
t('charity payment exactly NT$10,000 is noncash including colloquial language',()=>{
for(const q of ['合法公益勸募的所得支應一筆已核准用途的支出，剛好新臺幣一萬元，可以用現金嗎？','協會做公益募款拿募到的錢付一筆一萬整，廠商說收現鈔就好，依法可以嗎？','不是工商團體週轉金，是有許可的公益勸募活動所得。支出正好一萬，能付現嗎？可用銀行匯款或支票嗎？'])a.match(f(q).summary,/剛好 1 萬元也算在內，不可以付現.*支票.*匯款/);
});
t('correction under threshold and separate filing clock',()=>{
const r=f('公益勸募活動到期了，申報時間是從期滿隔天算三十天嗎？一筆使用勸募款的核准支出正好一萬元，可付現嗎？晚幾天才支付要不要改起算點？');
a.match(r.steps[0][1],/期滿翌日起30日內.*晚幾天付款不改/);
a.match(f('只改付款金額：是9,999元，仍是公益勸募活動所得，其他條件不變。第18條是不是仍強制不得用現金？',true).summary,/9,999 元未達.*不因這一項而禁止/);
});
t('commercial fund and force/unlicensed/donation-receipt rules remain separate',()=>{
for(const q of ['換題：縣商業會日常開支剛好一萬元，已合法設週轉金，不是公益勸募款，可以用週轉金付現嗎？','未經許可公益勸募款付款一萬元可以付現嗎？','收到公益勸募的現金一萬元要開收據嗎？','替朋友借公益勸募的錢付款一萬現金好嗎？'])a.equal(f(q,true),null);
});
