const assert=require('node:assert/strict');
const {route}=require('./record-access-triage.js');
const s=q=>JSON.stringify(route(q));
assert.match(s('我是協會會員，能查理事會紀錄，要求一份副本，可以貼到群組嗎？'),/第12條.*不把含個資的原件貼到社群/);
assert.match(s('我是社團法人會員，想看原始會議紀錄與財務憑證，向縣府或法院？'),/第22條.*政府資訊公開法/);
assert.match(s('我不是會員，想看縣府持有的協會補助結案報告'),/不是這條途徑的前提.*應提供不受限制的部分/);
assert.match(s('更正：不是協會，是合作社社員，想依合作社法看社務與財務文件，應向誰提出？'),/第37條.*第35、36條/);
const x=route('我是協會會員，想查閱一些文件，不確定該查哪些文件。');
assert.equal(x.choices.length,3);
assert.equal(new Set(x.choices.map(y=>route(y.question).title)).size,3);
for(const q of ['協會會員大會不能出席要怎麼委託投票','協會會員問何時報到','另問：佳冬鄉文化團體有幾個','信用合作社社員要查閱會計書類'])assert.equal(route(q),null,q);
console.log('團體會議紀錄、政資與帳目閱覽分流通過');

const readGrant=route('倒過來問，我不是那個協會的會員，只想向縣府看用公帑補助的金額、核定項目和有沒有結案。可不可以直接要整份報銷單據？如果有個資能不能只提供去識別後的部分？');
assert.match(readGrant.title,/查公帑補助/);
assert.match(JSON.stringify(readGrant),/第7條.*第9點.*整卷均可提供.*應提供不受限制的部分/);
const explicit='補充，不是要公開貼網，是要向縣府申請他們已收到的簽到簿、私人電話、章程和理監事會議紀錄，對方說全都不能給。哪些要分開看、多久應回覆、說不給要不要寫理由？';
const files=route(explicit,readGrant.govRecordsContext);
assert.match(files.title,/縣府已持有的資料/);
assert.match(s(explicit),/縣府已持有的資料.*15日內決定准駁.*最多再延15日.*第16條.*以書面記明理由.*第20條/);
assert.match(JSON.stringify(route('那如果只口頭說不給、沒有給書面理由，多久之內他們要正式回覆？',files.govRecordsContext)),/正式申請有准駁期間/);
assert.equal(route('我們協會要向屏東縣政府申請補助，要準備哪些附件？',files.govRecordsContext),null);
assert.match(s('換個題目，我是一般合作社社員，不是協會，要查合作社自己放在社址的章程、社員大會紀錄和上一年財務報表，可否直接請縣府全交我、現場抄會員資料、監事也拒絕要先問誰？'),/向合作社查法定書類.*遭拒先留紀錄/);
const correction='我要向縣府申請更正已公布資料，補助名單把我們協會的名字寫錯，多久要回覆？';
const corrections=route(correction);
assert.match(JSON.stringify(corrections),/受理起30日內准駁.*最多再延30日.*7日內補正.*書面說明理由/);
assert.doesNotMatch(JSON.stringify(corrections.steps),/15日內准駁/);
assert.match(JSON.stringify(route('那如果只是承辦通知要補件呢？',corrections.govRecordsContext)),/30日內准駁.*7日內補正/);
assert.match(s('換個題目，我是協會不是市府，別人說公開補助資料把他的團名寫錯；我想用我們協會名義替他更正，另外想要取資料，機關叫我補件，聽說延長三十天，拒絕是不是還得書面？'),/不要用自己團體名義.*15日內准駁/);
assert.match(s('我想向縣府申請它在核備時已經取得的合作社上一年度財務報表。'),/縣府已持有的資料.*15日內決定准駁/);
assert.match(s('我是協會會員，要向協會查大會會議紀錄，也想向縣府申請它已持有的補助核銷單據。'),/協會大會紀錄與縣府持有的資料.*第12條.*15日內決定准駁/);
assert.match(JSON.stringify(route('那縣府說資料是公所作成的，知道是哪個公所，應該要轉給誰嗎？',files.govRecordsContext)),/第17條.*應函轉該公所並通知申請人.*不因原本由公所製作就一概推給公所/);
assert.match(s('換一題，我是合作社的債權人，沒有社員資格，可以向合作社查上一年社員大會的簿冊嗎？'),/向合作社查法定書類.*第37條/);
assert.match(s('我是屏東的協會，要跟縣府辦現任理事名單變更核備，不是向縣府查資料，政府網站上有名單也要先改嗎？'),/先辦核備.*30日內報原主管機關/);
assert.equal(route('只是要改給縣府的這份補助申請表，不是更正已公開資料。補助附件怎麼準備？',corrections.govRecordsContext),null);
assert.equal(route('換一題，屏東縣佳冬鄉有哪些文化類團體？',corrections.govRecordsContext),null);

assert.match(s('更正，現在是我本人的名字和會費金額在縣府留存的紀錄上寫錯，另外也想拿一份大會決議。我可以更正嗎、機關多久決定、有必要延多久、跟申請閱覽的期限是不是一樣？'),/受理起30日內准駁.*最多再延30日.*另外要一份資料時.*受理起15日內.*最多再延15日/);
assert.match(s('我本人要更正屏東縣政府持有的團體會議紀錄中的本人姓名，不是單純請求提供資訊，機關有多久能裁決？'),/受理起30日內准駁.*附記註明更正內容/);
assert.doesNotMatch(s('我本人要更正屏東縣政府持有的團體會議紀錄中的本人姓名，不是單純請求提供資訊，機關有多久能裁決？'),/受理起15日內/);
assert.match(s('同一份大會紀錄縣府早就收到，我送政府資訊申請後想知道機關多久要決定、什麼情況能延長、它說整份有電話所以不給，要不要寫理由？'),/15日內決定准駁.*最多再延15日.*書面記明理由/);
assert.match(JSON.stringify(route('另外問新的：不是協會，我是合作社社員，只想在合作社查社員大會紀錄，不是向政府申請。',files.govRecordsContext)),/向合作社查法定書類/);
assert.doesNotMatch(s('另外問新的：不是協會，我是合作社社員，只想在合作社查社員大會紀錄，不是向政府申請。'),/15日內決定准駁/);
assert.match(s('我是合作社社員，不是只向合作社看。我也要向縣府申請它已收到的合作社年度財務報表。'),/縣府已持有的資料.*15日內決定准駁/);
assert.equal(route('我們協會更正普通會員自己的聯絡地址，只要辦會員資料，不向縣府申請。'),null);

const auditCases=["我是一般合作社監事，不是承租人。理事會把招租押金存在哪沒說，能請他們帶帳冊、租約、入帳水單來說明嗎，還是一定要先等監事會同意？","更正，上一題不是我在當監事，我是普通社員。只想看社員大會紀錄和已承認的資產負債表，不是要留存房客租約。我可以看嗎？","換個問題，我們是一般社會團體，監事會都有開，不是合作社；房租與押金有混在一筆，監事會能請會計出示原始收據嗎，會員群組也要貼完整嗎？","合作社的會計憑證要給我看，但我沒說我是監事還是社員，這兩種人都能拿副本嗎？","另問：一般合作社監事查社有店面租金和押金，說要從明細查到原始憑證，但理事會只給公告的資產負債表，監事能都看嗎，要不要把房客身分資料也公布？","不是查帳，我是一般協會活動的承租人，想問借用場地時押金要給誰、付款如何記帳？","信用合作社的監事可以把內部財務憑證複製給社員嗎？"];
for(const i of [0,2,3,4]) assert.ok(route(auditCases[i])?.questionState?.explicitCoopRecords,auditCases[i]);
assert.match(route(auditCases[0]).title,/監事可以查必要帳證/);
assert.match(route(auditCases[0]).steps.flat().join(' '),/不必等監事會先表決才能查/);
assert.match(route(auditCases[1]).title,/社員或債權人/);
assert.match(route(auditCases[2]).title,/社會團體由監事會/);
assert.match(route(auditCases[4]).steps.flat().join(' '),/保密義務/);
assert.ok(!route(auditCases[5])?.questionState?.explicitCoopRecords);
assert.match(route(auditCases[6]).category,/信用合作社/);
const roleChoices=route(auditCases[3]).choices;assert.equal(roleChoices.length,2);
assert.match(route(roleChoices[0].question).title,/監事可以查必要帳證/);
assert.match(route(roleChoices[1].question).title,/社員可以查法定書類/);

const creditCases=["我在信用合作社當監事，普通社員問我能不能把內部查核的存放款憑證影印給他。這跟年報一樣是可以公開的資料嗎？","更正，上一題是一般合作社，不是信用合作社。我是社員，不是監事，只想查社員大會承認的年度財務報表，不要顧客資料。可以直接問合作社嗎？","換個問題，我在信用合作社，只要那家社已經公開的年報或資產負債表，不是要其他人的存款明細。一般社員要到哪找？","信用合作社監事對已公開財報或含客戶存放款憑證，兩種都想提供給社員代表。我還不知道他是為了辦內部查核還是自己想看，有什麼分別？","信用合作社的監事可以把內部財務憑證複製給社員嗎？","我們是信用合作社，理事主席出缺，任期只剩半年怎麼補選？","信用合作社的社員想調閱自己的放款往來，該先向哪裡確認？"];
for(const i of [0,2,3,4,6])assert.match(route(creditCases[i]).category,/信用合作社/);
assert.match(route(creditCases[0]).summary,/不能只因.*社員/);
assert.match(route(creditCases[1]).title,/社員或債權人/);
assert.match(route(creditCases[2]).title,/已公告財報/);
assert.match(route(creditCases[2]).steps.flat().join(' '),/營業處所/);
assert.equal(route(creditCases[5]),null);
const creditChoices=route(creditCases[3]).choices;
assert.equal(creditChoices.length,2);
assert.match(route(creditChoices[0].question).title,/已公告財報/);
assert.match(route(creditChoices[1].question).title,/監事依職務查核/);
const mixPrivate = route('現在不是會計師，是協會監事要依法先看會費及租金憑證；查完後可以把整本帳傳給上次落選的人嗎？');
assert.match(mixPrivate.summary,/^監事會可以依法查帳；未確認收件人有權取得及必要範圍前，不要把整本帳冊或原始憑證傳出去/);
assert.match(route('協會監事想查核協會的租金及押金和收據，能要求看帳嗎？').summary,/監事會可以依法查帳/);

const newTransferCases=["我向縣府甲處申請協會的核銷紀錄，甲處不持有，但確知縣府乙處所屬的另一個政府機關依法取得。甲處應函轉並通知我，還是只叫我自己重填？", "我把申請給錯機關了，他們手上沒有協會核銷資料，但明明知道是哪個政府機關有。能叫我自己重送嗎，還是要幫我轉並通知我？", "更正，不是要縣府去協會拿新資料，是我申請政府資訊的機關沒收存，但確定另一政府機關手上有既有的協會核銷紀錄。該說明、轉給誰，要不要跟我說？", "向不持有的甲機關申請已收存的協會核銷資料，但甲機關知道乙機關持有。要不要函轉、通知我？資料含可分離的私人電話，我只要其餘部分，可以直接整份拒絕嗎？"];
for(const q of newTransferCases) {
 const a=route(q);
 assert.equal(a?.questionState.focus,'cross-government-records-time-transfer',q);
 assert.match(a.summary,/應函轉該機關並通知申請人/);
}
assert.match(JSON.stringify(route(newTransferCases[3]).steps),/提供可分離且不受限制的部分/);
const newClockCases=["我不是協會會員，向屏東縣政府申請提供它已收存的某協會會員大會會議紀錄，不含私人資料，請問縣府受理後幾天內要決定准駁？必要時最多延長幾天？", "縣府手上有那個協會開大會的紀錄，我不是要找協會要，已經跟縣府申請了。一般多久要說給不給？要延的話又能多幾天？", "想看協會開會紀錄；更正，不是叫協會把資料給我，是向縣政府申請它收存的那份。縣府受理之後應該多久決定，最長可延幾天？", "我向縣府申請縣府持有的協會會議紀錄，申請書有地方漏填但能補正，有幾天可以補？如果資料涉及某會員權益且他還沒同意，縣府應給他幾天表示意見？一般受理後多久決定給不給？"];
for(const q of newClockCases) {
 const a=route(q);
 assert.equal(a?.questionState.focus,'cross-government-records-time-transfer',q);
 assert.match(a.summary,/15 日內決定准駁.*最多再延 15 日/);
}
assert.match(JSON.stringify(route(newClockCases[3]).steps),/7 日內補正.*10 日內表示意見/);
assert.match(route("更正：縣府既未在職權範圍內取得協會的內部核銷資料，也不知道任何其他政府機關有。可以要求縣府依政府資訊公開法去協會另外取得再給我嗎？").summary,/不要求它另向協會取得/);
for(const q of ["更正：沒有要跟縣府申請，是我是一般協會會員，直接跟協會要我自己的個人資料副本。適用政府資訊公開法嗎？協會多久要決定，可以收什麼費用？", "換題：一般人民團體會員大會會議紀錄，閉會後要多久報備，不是問政府資訊申請。", "我們縣府補助核銷要填哪張表？"]) assert.notEqual(route(q)?.questionState?.focus,'cross-government-records-time-transfer',q);
