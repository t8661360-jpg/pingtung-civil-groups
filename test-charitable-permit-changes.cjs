const {route,follow}=require('./charitable-permit-changes.js');
const assert=require('node:assert/strict');
const q=[
 "我們受核准公開募款是做社區送餐，要延長收款再把原本送餐改成買設備，捐款人不同意怎麼辦？",
 "屏東某協會本來核准公開募款做偏鄉課輔，建議延長募款期間、把一部分改買車，捐款人指定買教材，活動剩款想留三年，紙本帳上少一筆一萬元以上的現金付款，還要把過去公告改成公開姓名；同月收到沒有邀募的企業捐物，想跟核准募款一起報，企業要捐物收據。先辦什麼、哪些可做、哪些要報准？",
 "更正，不是要改公開姓名，捐款人反而明確要求不公開名字；大筆款仍沒付，其他都一樣。",
 {
  "q": "公益勸募原本核准做社區送餐，想延長募款期間，這樣要先報准嗎？",
  "choose": "還在原核准期間"
 },
 {
  "q": "公益勸募原來核准做課輔，要延長募款期間。主管機關怎麼辦？",
  "choose": "原許可已期滿"
 },
 "換一題：會員大會是否可以委託其他會員代為出席",
 "公益勸募結案成果報告要延期怎麼辦？"
];
const a=route(q[0]);
assert.equal(a.choices.length,2);
const text=x=>x.steps.map(z=>z.join('：')).join('\n');
for(const x of ['七日前','最長一年','重新申請','後七日內','一個月異議期','應返還'])assert.ok(text(a).includes(x),x);
const before=route(a.choices[0].question), after=route(a.choices[1].question);
assert.match(before.summary,/還在原期內/);
assert.match(text(before),/於預定變更事實發生七日前/);
assert.doesNotMatch(text(before),/逾期已募集/);
assert.doesNotMatch(text(after),/於預定變更事實發生七日前/);
assert.match(text(after),/逾期已募集的財物依法返還/);
assert.equal(before.choices,undefined);assert.equal(after.choices,undefined);
const long=route(q[1]);
for(const x of ['賸餘','三個月內','三年','一萬元','時','完整姓名','企業','五個月'])assert.ok(text(long).includes(x),x);
assert.ok(follow(q[2]));
const updated=route(q[1]+'；更新資料：'+q[2]);
assert.match(text(updated),/你已說尚未付/);
assert.doesNotMatch(text(updated),/若已付現/);
assert.match(text(updated),/完整姓名/);
assert.match(text(updated),/企業/);
for(const x of q.slice(5))assert.equal(route(x),null);
assert.equal(follow('換一題，合作社怎麼辦？'),false);
assert.equal(route('縣府補助活動要延長使用期限嗎？'),null);
assert.equal(route('公開募款買設備，不是選舉募款；單純想問收據'),null);
assert.equal(route('勸募期間可以延長嗎').choices.length,2);
assert.match(route('公益勸募原許可已經期滿了，又收企業兩筆現金，還能展延公益勸募期限嗎？').summary,/原許可已期滿/);
console.log('charitable permit changes cases passed');

const permitCases=["公益募款已經獲准，我們原本只在屏東用現金和郵局劃撥，現在要對高雄人宣傳並改讓大家掃碼，不改用途。這個還能拿原許可開始收嗎？","補充，我剛講错，沒有要增加募款的地區或方式。是原本募到的捐款本來發食物，現在想改供到宅接送。理事會先同意後要怎麼報，捐贈人有人反對怎麼辦？","另問：我在一般社會團體，廠商沒有看我們貼文，是自己匯款指定給長輩送餐。我可以用這筆付辦公室電費，隔月再補回去嗎？正式收據要不要開？","不是要辦勸募，我們收到一箱自己送來的口罩和乾糧，目前要免費發給有需要的人，已經送出一部分。年度所得稅申報跟留存發放記錄怎麼辦？","我們是一般協會，沒貼文向外募款。店家自己送一筆款，寫明供獨居長輩餐費，理事長想改買會務電腦，要先問誰、收據照開嗎？","補充，不是個人主動捐，是已核准的公開公益勸募。原本是發餐費，已收款後突然想改成交通券，需要先開會、報誰、通知哪些人？","換個問題，這是有許可的社團法人，原許可只在屏東面交捐款，現在想在公開貼文放匯款連結、對外縣市找捐款還加物資，不改受益人。可以先試收一週、還是原許可可以連用？","更正，不是企業主動捐贈，是協會已拿到在屏東辦勸募的許可。辦了半個月後我們想線上向外縣市一起募、加一個不同的受益對象，而且原本只收現金現在想收物資；可以先改貼文、再補申請嗎？","協會公益勸募期間可以延長嗎，沒有改區域或方式？"];
assert.match(route(permitCases[0]).title,/改地區/);
assert.match(text(route(permitCases[0])),/變更發生7日前/);
const corrected=route(permitCases[0]+'；更新資料：'+permitCases[1]);
assert.match(corrected.summary,/先不要改用/);
assert.doesNotMatch(text(corrected),/改活動地區/);
assert.equal(corrected.choices.length,2);
assert.match(route(corrected.choices[0].question).title,/改許可書目的/);
assert.match(route(corrected.choices[1].question).summary,/同意後7日內/);
for(const i of [2,4])assert.match(route(permitCases[i]).summary,/不要先用這筆指定捐款/);
assert.equal(route(permitCases[3]),null);
assert.match(route(permitCases[5]).title,/先分清改用途/);
assert.match(route(permitCases[6]).summary,/不能先試收/);
assert.match(route(permitCases[7]).summary,/不能先試收/);
assert.doesNotMatch(route(permitCases[8]).title,/改地區/);
