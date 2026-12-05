const t=require('node:test'),a=require('node:assert/strict'),{duesAssemblyChange:f}=require('./association-dues-vote');
const examples=[
 '一般協會說要改會員費，會員大會有90人到45人，說有30票同意，可以從本月立刻加收嗎？',
 '協會一共有九十個會員，來剛好一半，那三十個人舉手說會費調漲，這樣有效嗎？',
 '先說只有30個說好，我們普通協會全體90人，實到45人不是46人，想把會費調高，能直接照新金額收嗎？',
 '我們是普通協會，有九十個人、開會剛好一半的人到了，常年會費想拉高，三十個都說好，今天就算有通過嗎？',
 '不是說46人，明確只有45個有效出席，這是全體90個會員的協會大會；要調高會員費，30票算過嗎？',
 '普通協會大會90個只來45個，30票說要漲常年會費，還要不要按新錢收、先送縣府可以嗎、之前欠的錢照舊嗎？'
];
t('known dues attendance wordings agree that 45/90 does not reach quorum',()=>{
 for(const q of examples){
  const r=f(q);a.ok(r,q);a.match(r.summary,/全體 90 人.*46 人有效出席.*45 人.*沒有過半.*不能.*收費/);
  a.ok(r.refs.some(x=>x.source.endsWith('flno=33')));
 }
 a.match(JSON.stringify(f(examples.at(-1)).steps),/適用日期.*補收/);
});
t('explicit same-case correction uses new facts and fixed-charter threshold separately',()=>{
 const p=f(examples.at(-1)).associationDuesVoteContext;
 const q='更正：同樣普通協會全體90名，這次46人有效出席，章程固定金額要修正，30人同意。出席與修章兩個門檻都達到了嗎？';
 a.match(f(q,p).summary,/46 人，已達出席門檻.*31 票.*30 票不夠/);
 a.equal(f(q),null);
});
t('outside the rule: other organization, known charter review not supplied, invalid vote counts or a new topic',()=>{
 const p=f(examples[0]).associationDuesVoteContext;
 for(const q of [
  '商業同業公會會員大會90人只有45出席，30票同意漲會費，能不能過？',
  '已在法院登記的社團法人全體90人，會員大會46人出席，章程會費修正30票，可否通過？',
  '一般協會會員大會全體90人，只有45個有效出席、46票同意，會費要調漲，可以成會嗎？',
  '一般協會修改固定會費，開會30個人舉手贊成，沒有說全體人數。',
  '另問新題：同樣一般協會大會全體90人到45人，想討論預算，30票同意嗎？'
 ])a.equal(f(q,p),null,q);
});
