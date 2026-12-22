'use strict';
/* 用自己的話查團體、問自己團體的資料（group-service.js） */
const assert = require('node:assert/strict'), G = require('./group-service.js'), fs = require('fs');
const T = (q, x, town) => assert.equal(G.topicOf(q, town || ''), x, q);
T('有沒有做長照的協會', '長照'); T('客家相關的協會有哪些', '客家'); T('原住民的協會有幾個', '原住民'); T('有沒有釣魚的協會', '釣魚'); T('想找照顧老人的團體', '老人'); T('有沒有跟動物有關的協會', '動物'); T('我想參加登山的社團', '登山'); T('有沒有教跳舞的社團', '跳舞'); T('哪些協會是做環保的', '環保'); T('東港有做海洋保育的團體嗎', '海洋保育', '東港鎮'); T('潮州有沒有登山的社團', '登山', '潮州鎮'); T('有沒有身心障礙的團體', '身心障礙'); T('哪裡有教書法的社團', '書法');
/* 一般問題不能被當成在找團體 */
for (const q of ['一個人可以加入幾個合作社', '護理師公會一定要加入全國聯合會嗎', '想組一個登山協會要幾個人', '開一個協會要準備哪些東西', '籌組協會要找幾個人才行？', '組社團要幾個人', '志工一定要加入協會才能當嗎', '社區居民一定要加入社區發展協會嗎', '我們是一般消費合作社，有2500名社員，能選幾個社員代表？', '有沒有一部所有職業公會都適用的「職業團體法」？', '地政士一定要加入公會才能執業嗎？', '自由職業團體是哪些', '協會有哪些會要開', '公會有哪些種類', '商業公會的會計要找保證人嗎', '我在屏東上班，協會總部在高雄，被開除不服要找哪裡調解？', '協會可以有幾個帳戶', '哪些團體可以申請補助', '協會有會計嗎', '有沒有規定協會要設監事']) T(q, '');
const S = (q, x) => assert.equal(G.statsOf(q), x, q);
S('全縣總共有幾個人民團體', '全部'); S('屏東縣有多少協會', '社會團體'); S('有幾個合作社', '合作社'); S('社區發展協會有幾個', '社區發展協會'); S('屏東有幾間公會', '職業團體'); S('協會可以有幾個理事', ''); S('一個協會要幾個人', ''); S('慈善團體有幾個', '');
const M = (q, x) => assert.equal(G.mineOf(q), x, q);
M('我們協會什麼時候要改選', 'term'); M('我想查我們協會什麼時候要改選', 'term'); M('我們的任期到什麼時候', 'term'); M('我們的承辦人是誰', 'staff'); M('我們協會的承辦人電話幾號', 'staff'); M('我們協會的立案字號', 'info');
for (const q of ['我家隔壁很吵要找誰檢舉', '我們協會要怎麼改選', '我們協會可以延後改選嗎', '我們理事長任期到了要準備什麼', '我想知道改選要準備什麼', '我們今年還沒開大會怎麼辦', '協會什麼時候要改選']) M(q, '');
/* 主題字真的找得到團體 */
const rows = JSON.parse(fs.readFileSync(__dirname + '/data/directory.json', 'utf8')).rows.filter(r => r.s !== '已解散'), miss = G.TOPIC.filter(([, w]) => !rows.some(r => w.some(x => r.n.includes(x)))).map(x => String(x[0])); assert.ok(miss.length <= 3, '名冊裡找不到的主題：' + miss.join('、'));
console.log('group-service: topics, totals and own-group questions are told apart;', G.TOPIC.length - miss.length, 'topics found in the directory');
