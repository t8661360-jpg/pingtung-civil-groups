const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-chamber-join');
const read=q=>route(q)?.summary??'';
test('licensed pharmacy professional activity including medicine retail does not create trade guild obligation',()=>{
 for(const q of ['藥局有藥局執照，只依藥師專業調劑和零售藥品，沒有另外做非藥品商業，是否因此就一定要加入西藥商業同業公會？','就是藥師開的藥局，沒有賣別的，只抓藥跟賣藥而已，也要加西藥公會喔？','不是便利店兼賣成藥，也沒有另外賣非藥品；有藥局執照只做藥師業務。開了就要加商業公會嗎？'])a.match(read(q),/不因這部分業務就必須加入/);
});
test('retail registration and the existing guild are separate; ask targeted questions if premises are unclear',()=>{
 a.match(read('單改一件，這個持照藥局也以同一營業主體營利銷售非藥品，而且辦好商業登記；要不要加入所在地的西藥商業同業公會？'),/應加入所在地西藥商業/);
 a.match(read('屏東的跨縣連鎖分店招牌寫藥局，不知道哪個人或公司持照，也不確定是否另營利賣非藥品或已有在地會籍。可以直接要求一個月入會、未加入直接罰嗎？'),/不能只憑/);
 a.match(read('持照藥局只調劑但另賣非藥品，還沒辦商業登記，是否要加入西藥公會？'),/目前不能/);
 const both=route('縣內一個持照藥局另外營利銷售非藥品且已辦商業登記，另一個已成立西藥同業公會未加入縣商業會。兩個各加誰、實際開業怎麼算、各由誰通知、可否直接罰、商業會代表怎樣派？');
 a.match(both?.summary??'',/應加入所在地西藥商業.*另須加入所在地縣/);
 a.match(read('更正，只有藥局改為純調劑和依法零售藥品，不賣非藥品，已成立的西藥商業同業公會那題照舊。'),/不因.*另須加入/);
 a.equal(route('執業藥師個人要加入藥師公會嗎？'),null);
 a.match(read('依法成立的西藥商業同業公會本身要不要加入所在地縣商業會？'),/^要/);
});
