const assert=require('node:assert/strict');
const {route}=require('./cooperative-heir-shares');
const j=JSON.stringify;
const qs=["我們一般協會有一位會員過世，他的小孩想用同一個資格接著當會員，還想替家人投票並把已繳會費退回。小屏能不能分開答？","更正，那位不是一般會員，他是協會的個人會員兼理事，而且孩子本來有自己的會員證。兩份會籍能不能合併，孩子能代投理事會嗎，理事缺額怎麼補，並要不要把家屬資料貼公告？","另一個案例是一般合作社社員過世，不是協會也不是信用合作社。兩個繼承人一個現在是社員、一個不是，社股想先拿回、未清的交易欠款又有爭議，合作社說必須先當社員才看得到股金帳。要分清股金承受、入社資格、查帳範圍、何時結清及社員大會投票嗎？","倒過來問，是一般合作社社員生前就簽好股權轉讓，但沒經合作社同意，還沒有款項結清，死亡前有委託他人開一次社員大會。現在繼承人有未成年人、其中一人原本是社員，另一位不是。要核對生前轉讓、死亡的退社、能否承受社股、未成年人可否當準社員、查帳、票權、委託可否延用、股金計算、債務、退社當日能否立刻領，怎麼分順序？","那我補充，不再主張生前轉股，已確認沒有轉讓契約，只問非社員的未成年繼承人有沒有當正式社員才能領股金的問題。","換一題，屏東縣新園鄉文化類團體有幾個？","爸爸生前是有限責任合作社社員。我不是社員，只想辦他死亡後留下的股金，不想入社。合作社叫我先加入才能拿回股金，對嗎？","那我是他七歲的繼承人，監護人會辦，我可否自己領股金或自己參加社員大會？","換一題，我們一般協會會員過世，去年多繳了兩次會費，家屬只想查溢繳款，不要承接會籍。要先確認哪些證明？","另問，信用合作社的社員身故，家屬想知道退股期限可以用一般合作社的營業年度嗎？","合作社社員沒有身故，只是想把社股轉讓給朋友，要不要同意？","關於協會更正本人郵寄地址，不是家屬股金；我想看資料和停止推銷。","我們一般協會是團體會員指派代表去世，公司已改派，新會員代表可不可以接理事席？"];
const assoc=route(qs[0]);
assert.match(j(assoc),/已繳會費、溢繳和會籍分開.*不因死亡自動退.*原繳費單據/);
assert.match(j(route(qs[1],assoc.heirSharesContext)),/家屬不能代票.*不合併加票.*第31條.*三分之二.*不張貼可識別/);
const coop=route(qs[2]);
assert.match(j(coop),/繼承股金不用先入社.*第26條.*第37條.*營業年度終了.*第18條/);
assert.match(j(route(qs[3])),/第20條原則需合作社同意.*準社員無表決.*不能延用死亡前的委託.*不保證死亡當日/);
const only=route(qs[4],coop.heirSharesContext);
assert.match(j(only),/不用先入社.*法定代理人.*先申請準社員為條件/);
assert.doesNotMatch(j(only.steps),/生前有簽字/);
assert.equal(route(qs[5],coop.heirSharesContext),null);
assert.match(j(route(qs[6])),/非社員不用為領股金先入社/);
assert.match(j(route(qs[7],coop.heirSharesContext)),/未成年人可領遺產權利.*法定代理人.*一人最多代理一位/);
assert.match(j(route(qs[8])),/是否同一筆重複.*合法繼承或授權證明/);
assert.match(j(route(qs[9])),/信用合作社法第12條之1.*社員代表大會決議通過後三個月內/);
for(const i of [10,11,12])assert.equal(route(qs[i],coop.heirSharesContext),null);
console.log('Membership, succession, refunds, and credit cooperative deadlines separated');

{
 const assert=require('node:assert/strict');
 const {route}=require('./cooperative-heir-shares.js');
 for(const q of [
  '合作社的社員過世，家人說他生前有簽今年的委託書，家人能照用投票嗎？出資跟投票要分開算嗎？',
  '更正不是本人退出，是社員死亡，家屬想拿舊委託書代替來投票',
  '今年生前簽的委託單能投嗎？一般合作社這位社員往生了，家人要去。',
  '我媽是一般合作社社員，上週過世，她簽過今年股東會的委託單，我是其他社員，還能用來幫她投嗎？她的股金怎麼辦？'
 ]) {
   const answer=route(q);
   assert.equal(answer?.heirSharesPriority,true,q);
   assert.match(answer.summary,/不能.*(?:代投|投票|表決)/,q);
   assert.ok(answer.refs.some(x=>x.title==='合作社法第26條'));
   assert.ok(answer.refs.some(x=>x.title==='合作社法第50條'));
 }
 const past=route('合作社社員身故了，家屬可領股金嗎？').heirSharesContext;
 assert.match(route('那家屬拿他簽的委託書，還能代投嗎？',past)?.summary||'',/不能/);
 for(const q of ['合作社社員沒有過世，今年不克出席，要書面委託別人代投，可以嗎？','換個問題，一般協會會員死亡，家屬能代投嗎？','信用合作社社員過世了，舊委託書還能代投嗎？','佳冬鄉有多少學術文化團體？']) {
   assert.equal(route(q,past),null,q);
 }
}
