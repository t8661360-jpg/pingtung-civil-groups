const {test}=require('node:test'),a=require('node:assert/strict'),{socialPlainProxy:f}=require('./representative-proxy-cap');
test('理事代理口語、更正、獨立新題不混會議',()=>{
 const first=f('我們是一般協會，理事沒來，可以叫別的理事代簽到跟投票嗎？');
 a.match(first.summary,/如果是以理事.*不能代簽到、代投/);
 const second=f('我是說理事會有人請假，不是會員大會，讓他的同事替他開會跟替他投可以嗎？',first.boardAttendanceContext);
 a.match(second.summary,/一般協會的理事會.*不能請別人代簽到、代投/);
 a.match(f('一般協會董事，啊是理事，要開會本人來不了，把票寄給其他理事代投，也算有出席嗎？').summary,/不能代簽到、代投/);
 a.equal(f('那如果不是理事會，是一般協會會員大會，別的會員拿我一份書面委託書能幫我嗎？',second.boardAttendanceContext),null);
 a.equal(f('新題，普通合作社的理事會有人請假，能請另一位代理投票嗎？',second.boardAttendanceContext),null);
 a.equal(f('更正，我是說理事會有人請假，讓他的同事代投嗎？'),null);
});
