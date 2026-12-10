const {test}=require('node:test'),a=require('node:assert/strict'),{route:f}=require('./association-contact-and-notice-split.js');
const [A,B,C,D,E,F] = ["一般協會把我的電話寫錯，我要更正本人個資，核准駁回得在多久，查證期間會暫停使用嗎？", "協會名冊自己的電話有誤，當事人申請改，我要不要先證明、多久准駁、能延期多久、延期要不要書面告訴我、已經傳給承辦的可不可以只改自己檔案？", "一般協會更新我的本人資料，不是要整份名冊：電話正確性有爭議時是否先停止使用、有何例外、資料對了要更正、別人已取得是否通知、准駁多久、延期多久與書面理由、與申請看自己資料期限一不一樣？", "一般協會把我的聯絡電話抄錯還傳給受託印刷方，我本人要求更正，請分開說：誰處理、資料爭議能否繼續用、有什麼例外、多久准駁、必要可延多久、要不要書面理由、更正後要通知哪一方、如再要看自己的資料及副本是多久、能否順便拿全體會員的電話？", "更正：不是我要更正，也沒有錯誤，只有要查我自己的資料和要副本。", "換一題，不是個資申請，是一般協會會議紀錄啥時備查？"];
const s=r=>r.steps.flat().join(' ');
test('爭議先停、三十日及註記例外',()=>{for(const q of [A,C,D]){a.match(s(f(q)),/停止處理或利用/);a.match(s(f(q)),/30 日內作成准駁/);a.match(s(f(q)),/書面同意.*註明爭議/);}});
test('可歸責才通知原接收方，複本期限及第三人分離',()=>{for(const q of [B,D])a.match(s(f(q)),/可歸責.*通知曾提供利用/);a.match(s(f(D)),/15 日內作成准駁/);a.match(s(f(D)),/不包含全體會員/);});
test('更正只查副本、換題與資料範圍不劫持',()=>{const p=f(D).associationContactNoticeSplitContext;a.match(s(f(E,p)),/15 日/);a.doesNotMatch(s(f(E,p)),/30 日|停用/);a.equal(f(E),null);a.equal(f(F,p),null);a.equal(f(A.replace('協會','合作社')),null);});
