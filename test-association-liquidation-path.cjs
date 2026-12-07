const a=require('node:assert/strict');
const {route}=require('./association-liquidation-path');
const advanced=["我們協會只有縣府立案，沒有法院登記，想結束。要不要先解散表決、清算人找誰、存款現在能不能先結清？","我們有法院的社團法人證書，不是財團法人，章程只說由會員大會決議解散。108位、到65位、44票贊成，這樣法院會認嗎？如果有書面同意可以直接代替開會嗎？","我們的社區協會沒有法院登記，已經決議解散。區公所借的電腦、縣府補助買的冷氣、指定長者的捐物和銀行裡的一般會費先怎麼盤點？還有兩筆欠款和押金，新協會可拿哪一類，是否要先問縣府？","我們法院登記的社團法人準備解散，章程沒指定清算人。會員已同意，但之前對廠商還有應收、積欠員工薪水和資遣費、場地租金，有縣府補助設備、指定公益捐款，以及會費和銀行定存。要怎麼找清算人，幾天內向法院報、還要縣府什麼資料、能否先把錢轉進新協會再關戶？","更正，縣府有立案但從來沒去法院辦法人登記，沒有破產，其餘情況如前。","新題：竹田鄉有哪些學術文化團體？","團體要解散，票和手上的錢怎麼辦？"];
const complex=["協會要結束，但還沒辦法院法人登記，下一步找縣府還是法院？開完會就能關帳戶嗎？","我們已辦法院的社團法人登記，總共90位會員這次來了50位，34位投票解散，這樣就過了嗎？如果還沒辦法人登記又怎麼算？","我們沒辦法人登記，正在清算，公所借的桌椅、縣府補助買的投影機、私人捐的指定清寒物資和一般會費，能一起贈與新成立的社區協會嗎？","我們已辦社團法人登記，想解散，聽說有人欠協會款項、員工和房東在等付款、帳上又有指定捐款和現金。誰當清算人、先付什麼、哪種款能移給新團體、何時要跟縣府和法院送件？","更正，沒有去法院辦法人登記、沒有破產，其他一樣。","新題：萬丹鄉有哪些文化團體？"];
const quality=["我們協會已經去法院辦社團法人登記，現在想解散，要多少人同意？","還沒辦法人登記的協會，想解散，另外有政府補助買的投影機和會費結餘，可以捐給另一個社區嗎？","協會解散要多少會員同意？","補充：已經向法院完成社團法人登記，不是財團法人，也沒有破產。","如果是一般勞動合作社，董事和社員的表決要多少才算合法解散？","新題：麟洛鄉有哪些學術文化團體？"];
const all=r=>[r.summary,...r.steps.flat()].join(' ');
const only=route(advanced[0]);a.match(all(only),/過應出席者半數.*三分之二.*由理事長或章程所定代理人.*不套董事向法院報告的15日.*開完大會不代表能立刻結清/);
const reg=route(advanced[1]);a.match(all(reg),/全體108位.*出席65位.*贊成44票.*要72票.*尚未達.*實務見解並不一致/);
const marks=route(advanced[2]);a.match(all(marks),/查.*補助機關|原補助機關/);for(const x of ['向原出借單位辦歸還','不能因解散自行改變','押金可能是應收，也可能是應付','沒有自動移轉給新協會'])a.ok(all(marks).includes(x),x);
const big=route(advanced[3]);a.match(all(big),/董事為清算人.*15日內報告法院.*第88條.*第91條.*第28條.*第8點之一.*不要先把帳戶、存款或定存轉給新協會/);
const corrected=route(advanced[4],big.liquidationPathContext);a.match(corrected.title,/未辦法院/);a.match(all(corrected),/不套董事向法院報告的15日.*第28條.*第8點之一.*不要先把帳戶/);a.doesNotMatch(all(corrected),/第88條|依民法第44條/);
a.equal(route(advanced[5],corrected.liquidationPathContext),null);
const amb=route(advanced[6]);a.equal(amb.choices.length,3);for(const o of amb.choices.slice(0,2))a.ok(route(o.question,amb.liquidationPathContext),o.label);
a.equal(route(amb.choices[2].question,amb.liquidationPathContext),null);
a.match(all(route(complex[2])),/原出借單位辦歸還.*原補助機關.*指定用途.*沒有自動移轉/);
const twice=route(complex[1]);a.match(all(twice),/要60票.*34票尚未達.*至少46位出席.*須34票贊成.*達到這組人數門檻/);
a.match(all(route(complex[0])),/不照搬.*法院登記.*開完大會不代表能立刻結清/);
const fromUnknown=route(quality[2]);a.equal(fromUnknown.choices.length,2);
const known=route(quality[3],fromUnknown.liquidationPathContext);a.match(all(known),/全體合格社員.*三分之二/);
for(const s of [quality[4],'一般協會尚在經營，欠錢還不起，理事要賠嗎？','協會退會可以領回往年會費嗎？','我們不是協會，是清算中的信用合作社，有多少社員可表決？','協會遭主管機關命令解散，能再開會嗎？','新題：滿州鄉有哪些老人福利團體？'])a.equal(route(s),null,s);
console.log('association liquidation path: registered/unregistered filing, numerical comparisons, asset class separation, no premature closure and safe continuations passed');
const natural = ["我們是立案的社區發展協會，不確定有沒有辦法院登記。現在想停掉不做，是理事會拍板、還是要開會員大會？剩下的會費可以退給大家嗎？","先說不是合作社，是有去法院登記的協會。出席30個、全體50個，贊成20個，這樣能解散嗎？會後是先找誰、誰來清算，欠廠商的錢要不要先付，最後還有錢能按當初捐多少分回嗎？","我們不是協會，我更正，是一般合作社要散，不是跟別社合併。全部40個社員，來了30個、贊成20個，能過嗎？解散跟清算是一起辦嗎、債權人怎麼通知、多久要辦登記、有社員還欠股款要怎樣、最後的財產能依各人股數發回嗎？","我把情況說完整：屏東的社區發展協會，打算在下個月收掉，不是停辦一場活動；立案了但手邊找不到法院資料，現在一半人說理事會過就好，另一半想靠委託書把票湊足。以前賣課程的錢跟會費都在戶頭，縣府的補助還沒核銷，也有補助買的冰箱，場地押金還沒拿回來、廠商也還沒付。會議要怎樣才算通過，找誰、先做哪一件、誰能關戶、補助和冰箱能不能一起分給會員？","我找到了，確定有法院法人登記。先別談補助，光解散要走哪兩邊、理事要幹嘛？","換個題目，想查佳冬鄉有幾個文化類團體。"];
const uncertain = route(natural[0]);
a.equal(uncertain.choices.length, 2);
a.match(uncertain.summary, /不能只靠理事會.*不要先分會費/);
a.match(route(uncertain.choices[1].question, uncertain.liquidationPathContext).title, /僅立案/);
const fullyStated = route(natural[1]);
a.equal(fullyStated.choices, undefined);
a.match(all(fullyStated), /全體50位.*出席30位.*贊成20票.*要34票.*尚未達.*若按人民團體法第27條的算法，這組數字達到.*15日內報告法院.*清理各類債務.*公益法人不得歸自然人/);
a.equal(route(natural[2], fullyStated.liquidationPathContext), null);
const tenTopics = route(natural[3]);
a.equal(tenTopics.questionState.focus, 'cross-association-liquidation');
a.equal(tenTopics.choices.length, 2);
const selected = route(tenTopics.choices[0].question, tenTopics.liquidationPathContext);
a.match(all(selected), /先核對委託與有效票數.*第8點之一.*押金可能是應收.*銀行及承辦/);
const found = route(natural[4], selected.liquidationPathContext);
a.match(all(found), /15日內報告法院.*閉會後30日內/);
a.doesNotMatch(all(found), /第8點之一/);
a.equal(route(natural[5], found.liquidationPathContext), null);
a.equal(route('我們協會只是活動停辦，不是要解散，課程報名費能退嗎？'), null);
const reordered=route('廠商還沒付、押金還沒收；我們有去法院登記，全體50個，30個出席、20個贊成，協會這樣可以解散嗎？');
a.match(all(reordered), /要34票.*這組數字達到.*押金可能是應收/);
const index=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
a.ok(index.indexOf("focus==='cross-association-liquidation'") < index.indexOf('const permitStatus='));
const shortClosureCases=["協會不做了，剩下的會費能退嗎？","剩下的會費想退給會員，我們協會打算收掉，只有縣府立案、沒有法院登記。","我找到了，確定有法院法人登記。","協會還在運作，只停一堂課，不是要解散，報名費能不能退？","我是協會會員，沒有解散，我退會了，已繳的會費能退嗎？","一般合作社要解散，社員股金拿不拿得回？","我們不是要解散協會，是要停辦一堂課，場地押金和報名費怎麼退？","地震後活動停辦，剩下的會費怎麼處理？","協會沒有要解散，剩下的會費可下年使用嗎？"];
const shortClose=route(shortClosureCases[0]);
a.match(shortClose.summary,/會員（代表）大會決議.*不要先分會費/);
a.deepEqual(shortClose.choices.map(x=>x.label),['已辦法院法人登記','只有立案，未辦法院法人登記']);
a.match(all(route(shortClose.choices[0].question,shortClose.liquidationPathContext)),/公益法人不得歸自然人/);
const reversed=route(shortClosureCases[1]);
a.match(reversed.title,/僅立案、未辦法院登記/);
a.match(all(reversed),/由理事長或章程所定代理人.*不直接套用法人歸屬規則/);
const recorrected=route(shortClosureCases[2],reversed.liquidationPathContext);
a.match(recorrected.title,/已辦社團法人登記/);
for(const x of shortClosureCases.slice(3)) a.equal(route(x,recorrected.liquidationPathContext),null,x);

{
 const {route:calc}=require('./association-liquidation-path');
 const asText=x=>[x.title,x.summary,...x.steps.flat()].join(' ');
 const account=calc('我們協會有法院法人登記，會員大會決議解散了，會籍散了但還積欠場租、有人還欠協會費用。理事長現在能不能用原帳戶收錢和清償、先把帳戶關掉嗎？');
 a.equal(account.questionState.focus,'cross-association-liquidation');
 a.match(asText(account),/15日內報告法院.*民法第40條只在清算所需範圍內視為存續/);
 const residual=calc('我剛講錯，我們其實是有法院登記的公益社團法人，不是一般營利公司。原本的章程寫剩下的錢可以按會費比例分給會員，縣府又說會址在屏東，還有指定用途的捐款、銀行借款沒結清，跟解散後財產有什麼差別？');
 a.match(asText(residual),/指定用途.*個人會員，也不能照分/);
 a.match(asText(calc('一般社團法人協會大會已決議解散。我們仍有欠租，現在能銷戶嗎？')),/有權清算人/);
 a.match(calc('我們有法院法人登記，這次取消一場活動不是解散，會員報名費要怎麼處理？').title,/只取消活動/);
}

const scoped=require('./association-liquidation-path.js').route;
const x0='我們協會不解散，只是這月底不做那個縣府補助的服務點。剩下的補助要退給誰，會員繳的會費也要一起結掉嗎？';
const x1='承上，不是整個團體收掉，是把服務點關了。縣府還沒核銷，場地租金押金下月才退，原本的員工會調到別的點。這三件要怎麼分開處理？';
const x2='協會據點的補助月底停，員工這個月已經做完還沒拿到薪水，場地押金是自籌。不是要解散，該由誰做結算？';
const x3='我們縣府補助服務點停了，協會繼續辦，手上是借的器材還是用補助買的不確定，剩下的錢有沒有分開看？';
const assertScoped=require('node:assert/strict');
const scopedFocus=(r)=>r?.questionState?.domain==='funded-site-closeout';
const firstScoped=scoped(x0);assertScoped(scopedFocus(firstScoped));assertScoped(!firstScoped.choices);
assertScoped.match(JSON.stringify(firstScoped.steps),/尚未動用的補助.*會費及自籌款另列/);
for(const [q,ctx] of [[x1,firstScoped.liquidationPathContext],[x2,null]]){const ans=scoped(q,ctx);assertScoped(scopedFocus(ans),q);assertScoped.match(JSON.stringify(ans.steps),/押金另立帳.*已到期的工資/);assertScoped(!ans.choices);}
const branchScoped=scoped(x3);assertScoped.equal(branchScoped.choices?.length,2);
for(const [i,pat] of [[0,/不自作主張移交/],[1,/留歸還證明/]]){const ans=scoped(branchScoped.choices[i].question,branchScoped.liquidationPathContext);assertScoped(scopedFocus(ans));assertScoped.match(JSON.stringify(ans.steps),pat);assertScoped(!ans.choices);}
for(const q of ['另問，本次協會真的解散，有法院法人登記，補助和工資怎麼清算？','換一題，協會的補助計畫不是結束，是搬到別的點、房租改報器材','一般合作社的縣府補助據點停辦，租金押金和借用器材怎麼辦？','現在改問去年年度預算報告','協會不會停止據點，原補助的器材如何核銷'])assertScoped(!scopedFocus(scoped(q,firstScoped.liquidationPathContext)),q);

{
 const assert=require('node:assert/strict'), f=require('./association-liquidation-path.js').route;
 const first=f('一般協會已在法院登記社團法人，已依法解散，章程和大會沒有另選人，原任理事都能辦。清算由誰、要先清什麼、剩餘財產能先發給會員嗎？');
 assert.match(first.summary,/理事為清算人.+法院選任/);
 const carried=f('同一團體不是要重新成立，已解散但廠商請款和帳戶裡的錢都還在。可先分錢嗎、誰依法處理、原任理事完全不能擔任時由誰選、清算沒完法人是否對這些事還視為存在、是否由縣府任命？',first.liquidationPathContext);
 assert.equal(carried.liquidationPathContext.reg,'registered');
 assert.match(carried.steps[0][1],/必要範圍內視為存續/);
 const fixed=f('更正，這不是有法人登記的協會，只有一般縣府立案；章程沒有定清算、大會開不了，現有理事長確能處理。先由誰、是否要法院直接選、債務誰處、可否先分、清算人完全產生不了要找誰？',carried.liquidationPathContext);
 assert.equal(fixed.liquidationPathContext.reg,'unregistered');
 assert.match(fixed.steps[0][1],/原主管機關選任/);
 assert.match(fixed.steps[1][1],/不先分錢/);
 const paired=f('換題：甲只有縣府立案的協會已依法解散，乙法院登記的公益社團法人也已依法解散。各自誰擔任清算人？不要引用合作社程序。',fixed.liquidationPathContext);
 assert.match(paired.steps[0][1],/法院依法選任/);
 assert.match(paired.steps[1][1],/主管機關選任/);
 assert.match(paired.steps[3][1],/不得歸自然人/);
 assert.equal(f('換題：普通合作社已解散，清算人由誰選任？',fixed.liquidationPathContext),null);
}

{
 const a=require('node:assert/strict'),v=require('node:vm'),fs=require('node:fs');
 const context=v.createContext({});
 for(const file of ['association-formation-stage.js','association-liquidation-cash.js','association-liquidation-path.js']){
  v.runInContext(fs.readFileSync(require('node:path').join(__dirname,file),'utf8'),context);
 }
 const corrected='更正，這不是有法人登記的協會，只有一般縣府立案；章程沒有定清算、大會開不了，現有理事長確能處理。先由誰、是否要法院直接選、債務誰處、可否先分、清算人完全產生不了要找誰？';
 a.equal(context.verifiedAssociationCourtPrerequisite(corrected),null);
 const result=context.verifiedAssociationLiquidationCash(corrected);
 a.match(result.summary,/如果已依法解散.+由理事長或章程所定代理人/);
 a.equal(result.associationLiquidationCashContext.actors.reg,'unregistered');
}

{
 const check=require('node:assert/strict'),f=require('./association-liquidation-path.js').route;
 for(const q of [
  '一般協會只取消本週一堂課，協會仍正常運作，沒有會員大會解散決議、也沒有主管機關解散處分。需要選清算人嗎？',
  '不是把協會關掉，是這一場課收掉而已。協會照常運作，預收的課程費先找誰核對，會計帳簿需要交清算人嗎？',
  '更正，停課不是解散；即使原來有收到課程報名費，也沒有自行或被命令解散。需要拿著立案證書、圖記去法院辦清算嗎？'
 ])check.match(f(q).summary,/不用選清算人.+不用.+法院/);
 const mix=f('只有一般協會一堂課取消，不是整個協會解散，這期課費、一般會費、核定補助還沒核銷。分別先找誰核對、要不要啟動清算、補助能不能當作可退課費？');
 check.match(mix.steps[1][1],/退款/);
 check.match(mix.steps[2][0],/會費/);
 check.match(mix.steps[3][1],/不把補助餘款當作/);
 const positive=f('更正，不是只停課。法院已登記的協會已依法解散，章程與總會都沒有指定清算人，理事都可以辦。需要清算嗎，誰先處理？',mix.liquidationPathContext);
 check.match(positive.summary,/理事為清算人/);
}
{
 const a=require('node:assert/strict'),f=require('./association-liquidation-path.js').route;
 const v=f('換題：一般協會只是交通中斷取消一堂課、沒有自行或被命令解散，還有一期會費、預收課程費、補助和欠款。是否須選清算人、可否因為這一堂取消把團體當已解散、報名費如何核對、補助要去哪確認、縣府是否要安排法院清算？');
 a.match(v.title,/不辦清算/);
 a.match(v.steps.at(-1)[1],/原補助機關/);
}
