const t=require('node:test'), a=require('node:assert/strict'), f=require('./commercial-cash-limits').route;
t('plain and oral commercial float cap separated from per-payment ceiling',()=>{
const r=f('商業同業公會的現金週轉金理事會想核十一萬，另外一筆日常開支一萬零一元可以付現嗎？');a.match(r.summary,/110,000元超過.*10萬元/);a.match(r.summary,/10,001元超過.*不可付現/);
const c=f('縣商業會想留十一萬零用款，會長自己點頭就好嗎？平常一筆超過一萬能直接拿現鈔給廠商嗎？');a.match(c.summary,/110,000元超過.*10萬元/);a.match(c.summary,/不能用會長個人同意/);
});
t('two organizations, cap thresholds and withdrawals',()=>{
const r=f('請分開回答這個縣商業會跟會員商業同業公會：兩邊都要設週轉金，縣商業會10萬、公會10萬零1元，哪邊超額？會長能否替代理事會？由誰保管？普通收入可以存個人嗎？一般支出超1萬元該怎麼付？提用存款要誰共同蓋章？');
a.match(r.summary,/縣（市）商業會的週轉金 100,000元未超過/);a.match(r.summary,/商業同業公會的週轉金 100,001元超過/);a.match(r.steps.flat().join(' '),/三方共同蓋章|財務人員須於領款憑證共同蓋章/);
const c=f('更正，公會只留10萬元了，理事會通過、財務人員保管，但同一筆付款從1萬零1元改為剛好1萬元。只問公會這兩個數字符不符合？',r.commercialCashState);a.match(c.summary,/同業公會的週轉金 100,000元未超過/);a.match(c.summary,/10,000元.*可由週轉金付現/);
});
t('does not take association, restricted grant or a new unrelated question',()=>{
for(const q of ['一般協會週轉金十一萬、單筆日常開支一萬可以嗎？','商業同業公會補助款的週轉金如何核銷？','我們商業公會想問決算可以何時送？'])a.equal(f(q),null);
});
