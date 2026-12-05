'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./cooperative-assembly-calendar.js').failedOrdinaryCoopAssembly;
const initial='我們是普通合作社，120位社員只到60位，年度社員大會第一次就沒成會。決算能不能記通過、現場紀錄怎麼寫、可不可以明天就發通訊表決、不夠還要再通知幾天？';
test('初次流會：名冊分母、實到、決算及另行召集分開',()=>{
 const r=f(initial);
 a.match(r.summary,/120 名社員.*61 人.*60 人.*沒成會/);a.match(r.summary,/第一次流會不能直接/);
 a.match(r.steps.flat().join(' '),/7 日前.*書面/);a.match(r.steps.flat().join(' '),/未成會不能從當天起算/);
 const plain=f('我們普通合作社，社員一百二十個，第一次開大會只來一半，就散了。帳還能當通過嗎、要不要照實寫流會、現在可拿書面請全體投嗎？');
 a.equal(plain.failedCoopContext.total,120);a.equal(plain.failedCoopContext.present,60);a.match(plain.summary,/第一次流會不能直接/);
});
test('第二次書面另走十日；真正更正人數不能沿用未成會',()=>{
 const last=f(initial).failedCoopContext,r=f('更正，上一次也沒有成會，所以這是同一個普通合作社第二次流會，社員還是120人到60人。可以書面通信表決嗎？',last);
 a.match(r.summary,/120 名社員.*61 人.*60 人.*通信表決，期限至少 10 日/);
 a.match(r.steps.flat().join(' '),/不是只找沒來的人/);
 const change=f('更正，同一場社員大會實到61人，其他不變，真的成會嗎？',last);
 a.equal(change,null); // A bare quorum correction without failure/communication terms is handled by the ordinary quorum route.
 const positive=f('更正，同一場社員大會實到61人，社員總數一樣，這次不是流會，算有成會嗎？',last);
 a.match(positive.summary,/已達出席門檻/);a.doesNotMatch(positive.summary,/期限至少 10 日/);
});
test('真正解散及特殊合作社不改；一般協會不同',()=>{
 a.equal(f(initial.replace('普通合作社','信用合作社')),null);
 a.equal(f('普通合作社社員大會有112人到場，如何決議解散？'),null);
 a.equal(f(initial+'，另要辦理選舉'),null);
 const r=f('另問一般協會，會員大會120人只到60人，第一次流會。理事會能用合作社流會兩次後通信表決的方法嗎？');
 a.match(r.summary,/一般協會.*不能依合作社法第51條/);
});

test('Paper and mail describe voting on proposals, not elections; do not treat postponements as failed quorum',()=>{
 for(const q of [
 '普通合作社社員大會先後兩次都不足法定人數、確認流會。理事會能寄紙本載明議題讓全體社員表決嗎？給九天可以嗎？',
 '我們是普通合作社，大會兩回人都湊不齊，理事會能不能改寄紙本讓社員勾同不同意？只給一個禮拜可以嗎？',
 '合作社的社員大會開了兩回都沒成，理事會要用寄回來投票的方式，到底要給幾天和寄給哪些人？',
 '把結果先講：社員大會不是兩次改期，而是兩次都流會，我們是普通合作社。能改成通信表決嗎？'
 ])a.match(f(q)?.summary??'',/全體社員通信表決，期限至少 10 日/,q);
 const h=f('普通合作社有64名社員，社員大會兩次都只有32人到，所以開不成。理事會改用書面通信表決是否可行、需不需要把議案寫給全體、九天夠嗎？');
 a.match(h?.summary??'',/64 名社員，至少 33 人.*32 人.*少|64 名社員.*33 人.*32 人.*不到 10 日/);
 const i=f('更正，前一場只是事先延期，只有這次開不成。即使大家都肯回寄，現在就能代替社員大會嗎？',h.failedCoopContext);
 a.match(i?.summary??'',/第一次流會不能直接/);
 a.equal(f('普通合作社社員代表大會要用紙本投票選理事，流會二次可照做嗎？'),null);
});

test('A genuine uncertain earlier failure yields two focused choices; no prior state cannot select',()=>{
 const r=f('普通合作社這場社員大會因人少沒成會，之前是不是也有一次流會我還不確定。理事會現在就能改紙本寄給社員投票嗎？');
 a.equal(r?.choices?.length,2);
 const one=f(r.choices[0].question,r.failedCoopContext);
 const two=f(r.choices[1].question,r.failedCoopContext);
 a.match(one?.summary??'',/第一次流會不能直接/);
 a.match(two?.summary??'',/全體社員通信表決，期限至少 10 日/);
 a.equal(f(r.choices[1].question),null);
});

test('do not count a negated once, or a cancellation as a failed quorum',()=>{
 const two='更正：我們確實已先後流會兩次，不是只有一次。現在理事會要用紙本給全體社員，在十天內回寄表決，可改用這個方式嗎？';
 for(const q of [
 '普通合作社社員大會確實流會兩次，不是只有一次。給全體社員紙本列議案，十日可行嗎？',
 '合作社社員大會其實先後都因人不夠流會兩回，不是單單一次。理事會可否寄紙本、要寄誰、至少幾天？'
 ])assertTwo(q);
 const ac=f(two,{scope:'failed-ordinary-coop',communication:true});
 require('node:assert/strict').match(ac.summary,/全體社員通信表決，期限至少 10 日/);
 function assertTwo(q){require('node:assert/strict').match(f(q)?.summary??'',/全體社員通信表決，期限至少 10 日/,q);}
 for(const q of [
 '合作社大會已兩次流會，但其中一次其實是事先取消並沒有開始開；這算一次還是兩次、能不能寄票、能不能記當天年度決算已過、另召由誰做、幾日前通知、書面寫哪些、可否事後補簽當作現場票？',
 '普通合作社社員大會才流會一次，不是二次，已經準備十日讓大家回寄，這樣能改紙本通信表決了嗎？',
 '十天有給，提案也都寫好；但不是兩次未成會，我們普通合作社社員大會只流會了一次，可以直接紙本表決嗎？'
 ])require('node:assert/strict').match(f(q)?.summary??'',/第一次流會不能直接/,q);
});

test('separate earlier cancellation does not erase two distinct failures',()=>{
 const r=f('普通合作社社員大會前一場事先取消，後來又兩次都確實流會。理事會可以紙本通知全體社員通信表決嗎？');
 a.match(r?.summary??'',/全體社員通信表決，期限至少 10 日/);
 a.doesNotMatch(r?.summary??'',/第一次流會不能/);
});

test('a cancelled previous booking and an uncertain previous meeting stay distinct',()=>{
 const g=f('不是已流會兩次，我們普通合作社社員大會之前有一場只是事先取消，真正開不成的只有最近一次。理事會能用九日紙本通信嗎？');
 a.match(g?.summary??'',/第一次流會不能直接/);
 const unknown=f('普通合作社社員大會剛有一次流會，前次是取消還是到場不足我還不確定。理事會現在能改用通信嗎？');
 a.equal(unknown?.choices?.length,2);
});
