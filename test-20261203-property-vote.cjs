const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./property-security-triage.js');
const bad='一般協會想出售會所，應到74人、實到38人、25人同意，表決有過嗎？理事長可以先簽約嗎？';
const guild='我們是商業同業公會，90個會員代表來了60個，有40票贊成把公會自己的房子賣掉，這樣出席跟票數都夠嗎，理事長能不能直接簽，最後要不要送縣府？';
test('ordinary association case and oral paraphrase keep attendance and votes distinct',()=>{
 const r=route(bad);
 a.match(r.summary,/至少38人出席；實到38人，至少要26票同意.*25票，本案未通過/);
 const good=route('一般協會要把自己的房子賣掉，總共74人有38人到場，贊成26票，能簽嗎？');
 a.match(good.summary,/實到38人.*26票.*均達法定門檻/);
});
test('commercial guild at exact two-thirds on both sides; one fewer vote fails',()=>{
 a.match(route(guild).summary,/至少60人出席.*至少要40票.*均達法定門檻/);
 a.match(route(guild.replace('40票','39票')).summary,/本案未通過/);
 a.match(route(guild.replace('60個','59個')).summary,/本案未通過/);
 a.match(route(guild).steps.flat().join(' '),/報團體主管機關備查/);
});
test('correction keeps association only, not sale votes, and industrial collateral requires prior assembly',()=>{
 const q='不是賣房，是把同一間協會自己的會所拿去給銀行抵押，剛才票數沒變，可以照舊簽嗎，還要走哪個會議程序，紀錄怎麼寫？';
 const r=route(q,route(bad).propertySecurityContext);
 a.match(r.summary,/不能照舊簽.*不能當作已同意設定抵押/);
 const industry=route('再換一題，我們是工業同業公會，不賣房，也不是借人家的會議室，是拿自己的廠房設定抵押，理事和監事說好就行嗎、能先設再補大會嗎、是不是還要報主管機關、會議紀錄怎麼留，還有這和單純借場地是不是兩回事？',r.propertySecurityContext);
 a.match(industry.summary,/不能先設定再補大會/);
 a.match(industry.steps.flat().join(' '),/特殊購置例外不適用於抵押/);
});
test('uncertain transaction yields distinct branches, ordinary borrowing with no mortgage stays outside this route',()=>{
 const r=route('我們一般協會不確定這筆要怎麼處理，是場地的事；理事會要先開嗎？');
 a.equal(r.choices.length,2);
 a.match(route(r.choices[0].question).title,/短期借用場地/);
 a.match(route(r.choices[1].question).summary,/大會有效決議/);
 a.equal(route('換題，我是一般協會，向銀行借款但不抵押，理事長可不可以自己簽？'),null);
 const unresolved=route(bad+'，有幾票是代理還未確定。');
 a.doesNotMatch(unresolved?.summary??'',/現在25票/);
});

test('spoken sale recount plus correction to collateral never carries earlier votes',()=>{
 const q='不是借場地，是要賣協會本來持有的會館，名冊七十，親到三十五、另有兩張同一人受託且一張確認有效、同意二十三票；這樣可辦嗎？';
 const first=route(q);a.match(first?.summary,/共36人.*至少需要24票.*還差1票/);
 const other=route('一般協會要賣本會所有的會所，應到70，35人親到，有2份由同一位會員代理，但只確認1份有效，23票贊成，有過嗎？');
 a.match(other?.summary,/共36人.*24票.*還差1票/);
 const follow=route('更正不是賣，是先拿會館向銀行設定抵押，縣府補助買的，還能沿用前案那批票嗎？',first.propertySecurityContext);
 a.match(follow.summary,/原來表決出售的票不能當作已同意設定抵押/);
 a.match(follow.steps.flat().join(' '),/原補助機關/);
 a.equal(route('不是賣，是把會館抵押，前案那批票還能用嗎？'),null);
});
