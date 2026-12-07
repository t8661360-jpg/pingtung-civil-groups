const test=require('node:test'),a=require('node:assert/strict');
const {route}=require('./commercial-member-business-stages');
test('同區同業換址的多種口語保持會籍，明確改為跨區只改該次分支',()=>{
 const qs=[
 '屏東一間公司本來就是商業同業公會會員，已變更公司的登記地址，還在原公會章程組織區域之內，營業業別沒有改。需要退會再入會嗎？',
 '我們原本就有加屏東這個同業公會，店搬去縣內隔壁鄉，沒搬出公會管的範圍，做的生意也一樣。地址已改登記，要再繳一筆入會費嗎？',
 '不是退會，也沒有換業別。這家公司仍在原來同業公會的區域，只有登記地址換過，會籍跟名冊要怎麼弄？',
 '一個問題兩件事：公司只在原同業公會管的地方搬一下，登記地址改了，業別沒變。公會名冊要通知誰、原會員代表還是同一個人要不要重派、要不要重繳入會費？'
 ];
 for(const q of qs)a.match(route(q)?.summary??'',/單純換址不必退會或重新入會/);
 const v=route(qs[3]);a.match(JSON.stringify(v.steps),/通知原公會更新會員會籍.*不需要重派.*不因地址異動再繳一次入會費/);
 const e='更正，只改成公司已遷出原公會章程所定的組織區域，業別不變。現在還能只改地址不退會嗎？新的地區有同業公會的話怎麼辦？';
 a.match(route(e,v.commercialMemberBusinessContext)?.summary??'',/向原公會辦退會/);
 a.equal(route(e),null);
 for(const q of [
 '我們普通協會在同區改地址，會員不換，需重新入會嗎？',
 '商業同業公會本身在公會組織區域內搬會址，會籍要怎麼處理？',
 '屏東公司有另一家分公司，在原同業公會區域內遷址，名冊要怎麼辦？',
 '屏東公司想搬門市，還不確定是不是原同業公會區域，會籍怎麼辦？'
 ])a.equal(route(q,v.commercialMemberBusinessContext),null,q);
});
