'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-liquidation-residue');
test('明確不是解散、只減每股：十五日不是一個月',()=>{const x=route('換題，現在還沒有解散也不是清算，只是有限責任合作社要減少每股金額。通知債權人給十五天提出異議可以嗎？');a.match(x.summary,/社員大會.*通知或公告.*至少一個月.*十五天不夠/);a.match(JSON.stringify(x.steps),/清償.*相當擔保.*通知或公告結果.*財產目錄及資產負債表/);});
test('保證責任口語，先擔保或清債才可減額',()=>{const q='保證責任合作社沒有合併，保證金額要往下調，債主期限內有異議，能先減嗎？';a.match(route(q).steps[0][1],/先清償.*相當擔保.*才能/);});
test('缺責任類型或只減個人認股不硬套，清算對照維持十五日',()=>{a.equal(route('我們普通合作社沒有解散，想調低每股金額，債權人怎麼通知？'),null);a.equal(route('有限責任合作社員工只要減少自己認購的股數，沒有清算，會影響債權人嗎？'),null);a.equal(route('有限責任合作社討論降低保證金額，債權人能提異議嗎？'),null);const l=route('一般合作社依法解散，清算人就任後公告要多久，債權人申報至少多少天？');a.match(JSON.stringify(l),/申報期間不得少於15日/);});
