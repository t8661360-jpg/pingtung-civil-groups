(function(root){
'use strict';
const sources=[
 {title:'建築法第73、76、77、77-2條｜用途、公安與室內裝修',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0070109'},
 {title:'消防法第2、6、9、13條｜管理權人及消防檢修',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0120001'},
 {title:'身心障礙者權益保障法第57條｜公共場所無障礙',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050046'},
 {title:'內政部消防署｜屏東縣大型群聚活動規定及適用範圍',source:'https://www.nfa.gov.tw/cht/index.php?article_id=5357&code=list&flag=detail&ids=909'},
 {title:'屏東縣政府｜建築公共安全檢查申報',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114001130'}
];
const labels={exit:'出入口、避難動線或現場危險',use:'建築用途、公安或室內裝修',fire:'消防設備或檢修紀錄',borrow:'租借契約、保險或補助'};
const headings={exit:'出入口與避難動線先確認',use:'先核對核准用途和建築公共安全',fire:'消防設備檢修和建築公安分開查',borrow:'借場和投保都不能代替安全檢查'};
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,。:;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,。:;!?、])[,。:;!?、]*/,'');
 if(!t||t.length>490)return null;
 const sel=t.match(/^櫃檯場地確認:([a-z]+)$/)?.[1];
 if(sel&&(!p||!labels[sel]))return null;
 const place=/租|借|場地|教室|住所|住家|地下室|活動中心|活動室|室內|共餐/.test(t);
 const e=/消防|滅火器|逃生門|逃生出口|後門|避難|出入口|出口|緊急通道/.test(t);
 const u=/使用執照|核准用途|原本用途|使用用途|建築公安|建築公共安全|裝修|隔間/.test(t);
 const b=/保單|保險|投保|承保/.test(t);
 const clarify=/先選|給我選|不確定.{0,15}(?:哪類|該問)|不知道是.{0,35}還是/.test(t);
 const follow=p&&/^(?:更正|補充|其實|那|所以)/.test(t)&&(e||u||b);
 const nowDanger=/已(?:起火|冒煙)|目前.{0,8}(?:冒煙|有瓦斯味|聞到瓦斯)|現場.{0,10}(?:正在冒煙|聞到瓦斯|有火災)/.test(t)&&!/沒有|如果|萬一/.test(t);
 if(!sel&&/路跑|道路封閉|煙火|戶外舞台|戶外市集/.test(t)&&!/教室|地下室|室內|使用執照|建築公安|建築公共安全|出口.{0,10}(?:被擋|堆物|堵住)/.test(t))return null;
 if(!sel&&!follow&&!(place&&(u||(e&&(b||/消防|避難|堆|擋|堵|塞|漏水|動線/.test(t)))||nowDanger)))return null;
 const clear=/(?:出入口|逃生門|出口|通道|障礙|雜物|桌子).{0,18}(?:已(?:經)?(?:移開|清除|搬走|恢復暢通|解除)|沒有(?:被)?(?:阻塞|堵住|堆物)|不(?:會|再)擋住)|已(?:經)?(?:搬走|移開|清除).{0,8}(?:桌子|雜物|障礙物)/.test(t)&&!/(?:但|仍|又|還有).{0,18}(?:擋住|堆物|被堵|上鎖)/.test(t);
 const unnegated=t.replace(/(?:未|沒有|並未|並沒有|不曾)(?:被)?(?:上鎖|鎖住|堵住|阻塞)/g,"");
 const blocked=!clear&&(/(?:出入口|出口|通道|逃生門|門).{0,12}(?:堆物|堆東西|被堵|被.{0,8}擋|堵住|(?:用|拿).{0,10}(?:擋住|擋起來|堵住)|上鎖|鎖住|阻塞|漏水)|(?:桌子|雜物|布景).{0,11}(?:門擋|擋(?:住)?(?:逃生門|門|出口|通道)|堵(?:住)?(?:逃生門|門|出口))/.test(unnegated)||!!(sel&&p.blocked));
 const noWork=/沒有要更動隔間|不(?:會|做|用|打算)(?:施工|更動隔間)|沒有施工/.test(t);
 const noHeat=/不會(?:煮食|烹飪|用火)|不用(?:瓦斯|火源)|沒有(?:煮食|烹飪|明火)/.test(t);
 const hazards=(!noWork&&/隔間|搭建|布景/.test(t))||(!noHeat&&/瓦斯|用火|煮食|烹飪/.test(t))||/延長線|臨時用電/.test(t);
 const stairs=/身障|輪椅|孩童|幼兒|小孩|長者|老人|無障礙/.test(t);
 const grant=/補助|核銷|核定函/.test(t);
 const ordered={
 exit:['現場安全要先確認','請場方確認疏散路線、出入口可正常開啟、動線沒有堆物，並核對容留人數與引導安排。若出入口堵塞、漏水靠近用電或避難路線不安全，先停用該空間，請場方改善並確認後再開；換小班也不能代替。'+(stairs?' 同時確認孩童、長者及輪椅使用者能通行與疏散。':'')],
 use:['核准用途與建築公安｜問場方及縣府建管','請查場地使用執照、核准用途及樓層、建築公安申報是否適用及最近紀錄。所有權人和使用人有維護安全的責任。租約、借用同意或公安已申報，不等於新用途、隔間或消防都獲准；涉及改用途或室內裝修，先問縣府城鄉發展處建管，不自行開工。'],
 fire:['消防設備｜問場地管理人與消防局','由依法令或契約對該處有實際支配管理權者，依場所規定維護消防設備，按規定檢修和申報；主辦應確認當日布置不妨礙疏散，廠商應遵守場方和安全條件。可要求場方提供適用的有效紀錄，核對標示、照明及疏散安排；不是看到一具滅火器或建築公安文件就算完成。'+(hazards?' 臨時用電、攤位用火、布景、隔間，各請場方與廠商揭露，依規定由合格人員確認後才使用。':'')],
 borrow:['借場及保險｜問場方和保險承辦','即使只借一晚，也查場方同意的用途、人數及布置限制。請看保單的被保險人、活動地點與日期、承保項目及除外；另查活動類別、場地規則或核定條件是否要求投保。不是所有協會活動都一律須投保，也不是口頭說有就代表已承保。'+(grant?' 如需換場或延期，先按核定函請補助承辦確認，不能為了核銷期限冒險開辦。':'')]
 };
 const order=sel?[...(blocked&&sel!=='exit'?['exit']:[]),sel]:['exit','use','fire','borrow'];
 const title=nowDanger?'有立即危險：先撤離並打119':blocked?'出口被擋或避難不安全，先停用場地':sel?headings[sel]:clarify?'場地安全分四件事確認':'租借場地：分開查用途、消防與保險';
 const summary=nowDanger?'先撤離到安全處再打119，不留在現場處理或等待承辦回覆。':blocked?'先不要在這個場地開課或辦活動。請場方處理出口或更換安全場所，不能因人少、租約或補助期限就照辦。':noWork&&noHeat?'已確認沒有施工與烹飪，不必重問。先和場方確認出入口、疏散路線、可借用途及保險涵蓋這一晚。':'租約或借用同意不等於可以用於新的活動。先確認現場安全，再分開核對核准用途、消防檢修、借用限制與保險。';
 return {direct:true,category:'協會活動｜室內場地與避難安全',title,summary,steps:order.map(k=>ordered[k]),refs:sources,questionState:{focus:'cross-venue-use-safety'},venueSafetyContext:{blocked},...(!sel&&clarify?{choiceHeading:'要先查哪一項？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯場地確認:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedVenueUseSafety=route;
})(typeof window==='object'?window:globalThis);
