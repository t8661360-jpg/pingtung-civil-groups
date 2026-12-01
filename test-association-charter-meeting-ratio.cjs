const assert=require('node:assert/strict');
const {charterMeetingRatio:f}=require('./association-charter-counted-consent');
const a=f('屏東縣立案的協會沒有法院法人登記，原本章程寫過半就行、現場投票六成、還想把微信群後面按同意補到修章票、縣府是否可以先收？');
assert.match(a.summary,/60%.*未達三分之二/);
assert.match(a.steps.flat().join(' '),/這場沒投的票不能會後補入/);
const b=f('更正，不是六成，是同意75%而且已在法院登記；不過會議中有人一個人代兩個，沒保留簽到。縣府和法院先交哪份？',a.charterConsentContext);
assert.match(b.summary,/不能先認定.*75%/);
assert.match(b.steps.flat().join(' '),/主管機關許可，再依法向原登記法院/);
assert.match(f('我們協會還未向法院登記，會員大會現場更改章程，只有60%同意、後來有人請我再簽名，可以補成通過嗎？').summary,/未達三分之二/);
assert.equal(f('我們一般協會會員大會視訊修章，已法院登記，有70%同意。'),null);
assert.equal(f('普通合作社社員大會現場修章只有60%同意。'),null);
assert.equal(f('一般協會年度報稅，公益目的的六成支出怎麼算？'),null);
assert.equal(f('換一題，協會理事會怎麼送紀錄？',b.charterConsentContext),null);
assert.match(f('已完成法院法人登記的協會，會員大會現場修章，出席過半但只七成同意，主席說要送備查能照辦嗎？').summary,/70%.*未達四分之三/);

const dues=require('./association-charter-counted-consent').charterMeetingRatio;
const filedDate=dues('我們這個協會沒有法人登記，章程原本寫會員年費要三月繳。想改成四月，會員大會六成同意，這次能改嗎？會費金額還是一樣。');
assert.match(filedDate.summary,/60%.*未達三分之二/);
assert.match(JSON.stringify(filedDate),/改月份也是修章.*社會團體財務處理辦法第14條/);
assert.match(dues('協會只有縣府立案，章程訂每年六月交常年會費，大會六成贊成改到九月。沒有加錢，還是不行嗎？').summary,/60%.*未達三分之二/);
assert.match(dues('那如果要改成七月，表決有70%同意呢？',filedDate.charterConsentContext).summary,/70%.*數值上達門檻/);
assert.match(dues('我們協會已辦法院法人登記，章程是年費三月繳，想改成四月，會員大會七成同意，會費沒漲，可以改嗎？').summary,/70%.*未達四分之三/);
for(const q of ['商業同業公會章程寫每年三月收會費，大會六成同意改四月，可以嗎？','不是要改章程，協會只有縣府立案，只是晚寄四月的繳費通知，會員大會六成同意。','換一題，協會監事請辭，未依法通過。','協會章程沒有寫三月交會費，想改到四月，大會六成同意。','我們一般協會章程寫三月繳。改到四月，當天會員大會六成同意可以嗎？'])assert.equal(dues(q,filedDate.charterConsentContext),null,q);
const colloquialDues=dues('只有縣府立案的協會不是商業公會，章程訂三月交會費，現場會員大會六成同意改到九月；主持人說先照新月份收、讓會員會後在群組補簽、送縣府備查、新舊紀錄都只留一份。可以怎麼做才對？');
assert.match(colloquialDues.summary,/60%.*未達三分之二/);
assert.match(dues('更正，會員這次大會是七成同意，不是六成，沒有再補簽。',colloquialDues.charterConsentContext).summary,/70%.*數值上達門檻/);
assert.match(dues('協會只在縣府立案，章程說六月繳會費，要改九月，會員大會只有六成同意。沒漲費能改嗎？').summary,/60%.*未達三分之二/);
assert.match(dues('我們協會只有縣府立案，章程寫年費五月收，想改六月。會員大會出席者六成同意，沒漲費，能先公告嗎？').summary,/60%.*未達三分之二/);
assert.equal(dues('我們是商業同業公會，不是一般協會；章程寫常年會費六月，想改九月，大會六成同意。'),null);

{
  const check = require('node:assert/strict');
  const route = require('./association-charter-counted-consent.js').charterMeetingRatio;
  const qs=[
  "一般協會沒有要改會費金額，章程規定七月繳，想挪到八月，會員開會只有六成贊成，還在找是不是有法院登記，這樣需要重談、要送公文嗎？",
  "一般協會這次會員大會只想改章程的會費繳交月份，不調整金額。我不確定有沒有辦法院登記，六成同意可以嗎？",
  "更正，是已辦法院法人登記，同意比例改成百分之七十。",
  "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
  {
    "q": "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
    "choose": "只有主管機關立案"
  },
  "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
  {
    "q": "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
    "choose": "法院已登記，採全體會員大會"
  },
  "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
  {
    "q": "一般協會會員大會只改章程規定的繳會費月份，沒有提高金額。有效出席者七成贊成，不確定有沒有完成法院法人登記。",
    "choose": "法院已登記，採會員代表制"
  },
  "換個問題，合作社社員想看財務報表，不要其他人的資料。",
  "一般協會只有縣府立案，章程說會費六月交，會員大會想改九月，60%同意。",
  "已辦法院登記的一般協會，大會修正章程會費繳納方式，出席者70%贊成。",
  "我們一般協會章程沒有寫繳交月份，只延後寄催繳通知，不確定法院有沒有登記，大會六成同意。",
  "我們是商業同業公會，會員代表大會改章程中的繳費月份，只有六成贊成，我不確定有沒有登記。",
  "協會公益團體申報所得稅，創設目的支出六成，會費是否算收入？"
];
  const uncertainA=route(qs[0]), uncertainB=route(qs[1]);
  for(const result of [uncertainA,uncertainB]){
    check.match(result.summary,/60%.*低於一般協會三分之二和法人全體會員大會四分之三/);
    check.equal(result.choices,undefined);
    check.equal(result.charterConsentContext.uncertainFee,true);
  }
  const corrected=route(qs[2],uncertainB.charterConsentContext);
  check.match(corrected.summary,/70%.*未達四分之三/);
  check.match(corrected.steps[0][0],/改月份也是修章/);
  const split=route(qs[3]);
  check.equal(split.choices.length,3);
  check.match(route(split.choices[0].question).summary,/70%.*達門檻/);
  check.match(route(split.choices[1].question).summary,/70%.*未達四分之三/);
  check.match(route(split.choices[2].question).summary,/不能直接.*代表席次/);
  check.equal(route(qs[9],split.charterConsentContext),null);
  for(const q of qs.slice(12))check.equal(route(q,null),null);
}
