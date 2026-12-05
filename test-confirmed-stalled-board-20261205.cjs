const test=require('node:test'),a=require('node:assert/strict');
const {confirmedFailures:f}=require('./stalled-board-meeting');
test('勸告三次都通知沒成會，不等於理事長無故不召集',()=>{
 for(const q of [
  '一般協會理事會通知都合法發了，三次均未達出席門檻，理事長有無故不召集嗎？',
  '一般協會每次都有叫理事來，三次都湊不出過半，這也要把理事長撤掉喔？',
  '不是理事長不發通知，是一般協會理事會連著三次都通知了、可是沒成會，能請縣府指定理事召集嗎？',
  '我們是一般協會，不是合作社，理事會沒過半連三次流會。原本理事長都有發通知，這算他無故不開嗎，縣府可以指定人嗎？'
 ]){
  const r=f(q);a.ok(r,q);a.match(r.summary,/不等於理事長無正當理由沒開會/);a.match(r.summary,/指定一位理事/);
 }
});
test('明確更正無故不召集；混題不把簽名貼群組',()=>{
 const q='我更正一般協會，不是三次出席不足，現在是理事長無正當理由完全沒有召集理事會，已超過兩個會次。這兩種處理一樣嗎？';
 a.match(f(q).summary,/屬第30條/);
 const first=f('一般協會的理事會連著三次都通知了、可是沒成會，能請縣府指定理事召集嗎？');
 const follow='我更正，不是三次出席不足，是理事長無正當理由完全沒有召集，已超過兩個會次。';
 a.match(f(follow,first.stalledBoardContext).summary,/屬第30條/);
 a.equal(f(follow),null);
 const q2='一般協會理事會3次出席不足而流會，能請理事長改用委託書把票補足嗎，還要把出席名冊公開到群組證明嗎？';
 const r=f(q2);a.match(r.summary,/不能用委託補出席/);a.match(JSON.stringify(r.steps),/不貼整冊/);
});
test('只有一次、監事會、一般合作社或改選對照不覆蓋原答',()=>{
 for(const q of [
  '一般協會理事會合法通知但一次未成會，怎麼辦？',
  '一般協會監事會連著三次都通知了可是沒成會，該指定誰？',
  '普通合作社理事會連三次都流會，能請主管機關指定理事嗎？',
  '一般協會理事會9人來5人，臨時有1人離場後還剩4位本人，現在能繼續表決嗎？'
 ])a.equal(f(q),null,q);
});
