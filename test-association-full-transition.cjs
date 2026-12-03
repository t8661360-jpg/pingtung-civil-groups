const t=require('node:test'),a=require('node:assert/strict'),r=require('./association-handover-refusal.js').fullTransition;
const raw='不是理事長自己辭，是整批理事監事換屆，交接期限到底幾天、舊人不肯交先找誰核對？';
t('assert correct handover while asking unknown organization only',()=>{const x=r(raw);a.match(x.summary,/^如果是一般協會.*15日/);a.equal(x.choices.length,2);a.match(r(x.choices[0].question).summary,/^整屆改選.*15日/);a.doesNotMatch(r(x.choices[1].question).summary,/就任起15日/);});
t('before inauguration and refusal after sixteen days',()=>{a.match(r('一般協會剛換屆，原監事說可以自己簽收前任帳簿和團體章，新理事長還未就任，可以嗎、誰監交、期限從哪時算？').summary,/還沒開始算/);const x=r('普通協會全屆換人，就任後十六日還沒交團體圖記和立案證書，能繼續用舊章嗎、先找誰、如何寫交接紀錄？');a.match(x.summary,/不要繼續使用原備查圖記/);a.match(JSON.stringify(x.steps),/註銷並重新發給/);});
t('does not consume midterm, cooperative, or unrelated issues',()=>{for(const q of ['更正，不是整屆換人，是理事長這次任內出缺，只剩四個月，監交誰、要不要整批改選、15日適用嗎？','普通合作社不是協會，換屆後尚未交接，套15日嗎？','協會換屆的股金和提款還有帳冊交接？','我們換屆，會議紀錄怎麼寫？'])a.equal(r(q),null,q);});
