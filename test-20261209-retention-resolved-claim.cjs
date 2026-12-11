const test=require('node:test'),a=require('node:assert/strict'),route=require('./association-finance-record-retention');
const condition='這筆支出相關訴訟已確定結案，沒有其他未了債權債務或需永久保存事項，現在可以銷毀嗎？';
const q='一般社會團體的普通會計憑證，該會計年度決算程序終了';
test('confirmed closed eleven years is different from a live claim; five-plus does not establish ten',()=>{
 a.match(route(q+'已超過11年，'+condition)?.summary??'',/案件已結.*監事會點驗後依法銷毀/);
 a.match(route(q+'已超過5年，'+condition)?.summary??'',/是否已足十年.*監事會點驗/);
 a.match(route(q+'已超過11年，但是這筆支出相關訴訟仍未結案。現在可以銷毀該憑證嗎？')?.summary??'',/未結案相關文件先不要刪掉/);
});
test('closing one case does not certify unrelated unresolved disputes or other organization rules',()=>{
 a.match(route(q+'已超過11年，'+condition.replace('沒有其他未了債權債務或需永久保存事項','但另一筆核銷尚未結案'))?.summary??'',/未結案相關文件先不要刪掉/);
 a.doesNotMatch(route(q.replace('一般社會團體','商業同業公會')+'已超過11年，'+condition)?.summary??'',/案件已結.*依法銷毀/);
 a.doesNotMatch(route(q+'已超過11年，'+condition.replace('沒有其他未了債權債務或需永久保存事項','不清楚是否有其他未了債權債務或需永久保存事項'))?.summary??'',/案件已結.*依法銷毀/);
});
