const assert=require("node:assert/strict");const {route}=require("./association-guild-join-location.js");const q=["總公司項下分公司在屏東縣開店，是否需要加入商業同業公會？","公司總部在外縣市，屏東只有一間賣東西的分店，總公司那邊已入會，屏東這間還需要辦嗎？","更正，不是分公司，是同一家公司在同一縣市多開了第二間直營店，兩間做同一種生意，還要各加入一次嗎？","屏東店只是租場地賣東西，不確定有沒有辦商業或分公司登記，而且不知道縣內有沒有這個公會，怎麼查？","我們是職業工會，不是商業同業公會。會員自己換工作地點，之前在別縣市加入過，規則也相同嗎？","總公司和分公司都在屏東，做同樣的生意，總公司已入商會，第二家門市還要另外加入嗎？","屏東的加盟店不是總公司分店，而是自己登記的行號，實際做零售，當地沒有該業同業公會要入哪一個？","屏東的分公司在商工登記查得到，也已經對外營業，總公司在高雄入公會了，屏東還要再加入哪一個公會？","不是要重新入會，請問屏東分公司的理事長任期到了怎麼改選？","一般協會戶籍不在屏東，跟商業同業公會的入會資格有什麼不一樣？","佳冬有多少文化類團體？"];
for(const i of [0,1,2,3,5,6,7])assert.match(route(q[i])?.category??"",/分公司/);
for(const i of [4,8,10])assert.equal(route(q[i]),null);
assert.match(route(q[0]).summary,/開業後一個月/);assert.match(route(q[2]).summary,/不因多開/);assert.match(route(q[5]).summary,/不因多開/);assert.match(JSON.stringify(route(q[6]).steps),/屏東縣商業會/);
console.log("branch-company conditions and boundary controls verified");
