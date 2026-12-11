'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./cooperative-registry-and-accounts');
test('普通合作社成立沒開張：非協會籌組，六個月內營業',()=>{for(const q of ['一般消費合作社設立後還沒開始經營業務，依法最遲要在幾個月內開始？','我們普通合作社登記成立後一直沒開張，最晚可以拖到哪個時間點才開始做生意？','不是協會籌組，是普通合作社早就設立了但尚未開始營業，還有多久的法定上限、可以自己延嗎？'])a.match(r(q).summary,/設立後六個月內/);});
test('風災理由非自動展延、分社另算，改成淡季不能套同一理由',()=>{const x=r('一般合作社已設立五個月，風災造成場所無法進去；是否能向主管機關申請展延？如果後來另外設分社，分社設好後多久要報備、是同一個期限嗎？');a.match(x.summary,/風災.*申請展延.*不是自動/);a.match(JSON.stringify(x.steps),/分社設立後一個月內/);a.match(r('更正不是風災，普通合作社只是想等待淡季過去，這項原因可不可以當合作社法第10條之1的展延理由？分社才剛成立不是原本合作社才剛設立。',x.cooperativeRegistryAccountsContext).summary,/等待淡季.*不能據此/);});
test('信合、計程車、單問分社與新題不挪用',()=>{const x=r('一般合作社設立後還沒開始營業，多久要開始？');for(const q of ['信用合作社設立後還沒開始營業，多久要開始？','計程車合作社設立後還沒營業，多久要開始？','一般合作社剛設分社，設分社多久內備查？','另問協會成立好沒開張怎辦？'])a.equal(r(q,x.cooperativeRegistryAccountsContext),null);});
test('逾期問處罰同時保留正確處罰主體及金額',()=>{const x=r('普通合作社設立後一直沒開張，逾期會罰多少？');a.match(JSON.stringify(x.steps),/處合作社新臺幣2,000元以上1萬元以下.*限期改善.*按次處罰/);});
