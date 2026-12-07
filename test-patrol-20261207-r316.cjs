/* 第316輪巡檢（解散與清算）：沒人想當理事問解散、清算人不辦、解散公告張貼天數 */
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const N=require('./liquidation-creditor-notice.js');
const B=q=>N.creditorNotice(q);
let bad=0;
const T=a=>a?(a.title+'\n'+a.summary+'\n'+(a.statutes||[]).map(x=>x.title).join('、')):'';
const yes=[
 ['協會沒有人想當理事了可以解散嗎','決議解散'],['沒人願意當理事協會可以解散嗎','決議解散'],['沒有人要當理事長了協會能不能解散','決議解散'],['沒人肯接理事長可以直接解散嗎','決議解散'],['協會沒人想擔任理事可不可以解散','決議解散'],['理監事沒人想做了可以收掉協會嗎','決議解散'],
 ['清算人不辦怎麼辦','第27條'],['清算人拖著不處理清算怎麼辦','主管機關選任'],['協會清算人不配合辦清算怎麼辦','沒有寫催辦'],['清算人都不處理可以怎麼辦','第27條'],
 ['清算人要什麼資格','沒有另外訂'],['清算人有沒有資格限制','沒有另外訂'],['誰可以當清算人','沒有另外訂'],
];
const keep=[
 ['協會沒錢了可以解散嗎',null],['協會沒人了可以解散嗎','人數沒有下限'],['解散要登報嗎','債權人公告'],['清算人可以領錢嗎','沒有明文'],['清算人要報備縣府嗎','沒有訂清算人'],['清算要多久','期限'],
 ['合作社解散要報縣府嗎','聲請解散登記'],['基金會清算人不辦怎麼辦',null],
];
for(const [q,want] of yes){const a=A(q);const t=T(a);if(!a||!t.includes(want)){bad++;console.log('✗',q,'=>',a&&a.title,'期望',want)}}
for(const [q,want] of [['解散公告要貼多久','沒有訂'],['協會解散要公告幾天','沒有訂'],['解散公告張貼期間是多久','沒有訂'],['協會解散要貼公告嗎貼幾天','沒有訂'],['社團解散公告貼幾日','沒有訂']]){const a=B(q);const t=T(a);if(!a||!t.includes(want)){bad++;console.log('✗ 模組',q,'=>',a&&a.title)}}
for(const [q,want] of [['解散要登報嗎','債權人'],['解散後債權人怎麼申報債權','申報'],['債權人申報期限是多久','債權']]){const a=B(q);const t=T(a);if(!a||!t.includes(want)||/張貼天數/.test(a.title)){bad++;console.log('✗ 模組保留',q,'=>',a&&a.title)}}
for(const [q,want] of keep){const a=A(q);const t=T(a);
 if(want===null){if(a&&/patrol-316/.test((a.questionState||{}).focus||'')){bad++;console.log('✗ 誤觸',q)}}
 else if(!t.includes(want)){bad++;console.log('✗ 保留',q,'=>',a&&a.title,'期望',want)}}
if(bad)throw new Error('r316 失敗 '+bad);
console.log('r316 ok');
