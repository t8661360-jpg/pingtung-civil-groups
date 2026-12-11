const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./stalled-board-meeting').confirmedFailures;
test('否定會員大會仍識別理事、兩場無故及遞補順序',()=>{const x=r('不是會員大會，是一般協會的理事會；同一理事連著兩場無故沒來，現在要補人嗎？');a.match(x.summary,/依法視同辭職/);a.match(x.summary,/理事會決議通過後解任/);});
test('同一位理事第二場有正當理由，撤回兩次無故的判斷',()=>{const x=r('不是會員大會，是一般協會的理事會；同一理事連著兩場無故沒來，現在要補人嗎？');const y=r('更正，第二場有正當理由而且准假，不算無故缺席。那是不是仍要由候補遞補？',x.stalledBoardContext);a.match(y.summary,/不得據此視同辭職/);a.match(y.summary,/候補不能/);});
test('正式團體類型未知或是合作社，不套一般協會程序',()=>{a.equal(r('我們理事連兩場無故沒來，候補要補嗎？'),null);a.equal(r('我們普通合作社理事連兩場無故沒來，候補要補嗎？'),null);});
