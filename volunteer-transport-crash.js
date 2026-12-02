(function(root){
'use strict';
const rescue={title:'政府入口網：交通事故處理、119 和 110',source:'https://www.gov.tw/News_Content_26_849758'};
const road={title:'警政署：道路交通事故處理辦法第3條',source:'https://ou3.npa.gov.tw/law/Law/FlaDetail/F1000261?no=000003'};
const fire={title:'臺北市消防局：事故現場安全與避免任意移動傷者',source:'https://www.119.gov.taipei/News_Content.aspx?n=6EEFD6ACA51B8E33&s=BF739CEA16BBDEA6&sms=87415A8B9CE81B16'};
const volunteers={title:'志願服務法第10、16、22條：安全、意外保險、賠償責任',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050131'};
const vehicle={title:'強制汽車責任保險法：汽車事故傷亡保障',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0390060'};
const claim={title:'強制汽車責任保險承保及理賠作業處理辦法：駕駛與乘客',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0390062'};
const config={direct:true,category:'志工服務｜接送安全及交通事故',questionState:{focus:'cross-volunteer-transport-crash'}};
const live=[
 ['先救人、從安全處聯絡119和110','說明道路位置、方向或明顯地標，有幾人受傷、是否被困及能看到的狀況。請旁人協助打110報警；不要等保險公司、團體主管或拍好照片才叫救護車。'],
 ['不要自行把傷者扶上另一輛車','可能頭頸受傷、流血或頭暈，不自行移動傷者或用事故車送醫。若有火災、追撞等立即危險，先告知119，照接線員指示做。不要為了救援走進仍有車流的危險處。'],
 ['人員安全和移車是兩件事','只在安全可行時示警，避免二次事故。有人受傷時，不任意移動車輛或現場痕跡，依警方指示；當事人均同意移車時，也要先標繪位置與痕跡、再移到不妨礙交通處。不要為了留證據站上車道。'],
 ['等人員安全後再通知保險與運用單位','保存警方案件資料、行車記錄和安全處拍得的現場資料；請團體用既有電話通知承辦與保險公司，醫療／事故資料不要貼到公開網站。']
];
const damage=[
 ['沒有傷者時打110，仍注意現場安全','若有任何人不舒服、流血或頭暈，就不再當成單純車損，改先從安全處打119。安全可行才示警。'],
 ['車能行駛，無人傷亡才依規則處理移車','先在安全可行的前提下標繪車輛位置及現場痕跡，再移到不妨礙交通的安全處；如車不能行駛或不確定安全，不要冒險，依警方指示。'],
 ['車損找對保險，不用強制險申請修車','警方處理後通知承保業者和志工運用單位。強制汽車責任保險處理傷亡，不賠車損；車損依車體險、對方責任險和事故責任核對，不保證給付。']
];
const insurance=[
 ['乘客與駕駛分開看','長輩乘客的傷亡可先向事故車的強制險保險人確認。若只有一輛車撞牆等單車事故，駕駛本人的傷害不靠該車的強制險，應另查駕駛人傷害險、個人或志工意外險。若是多車事故，駕駛可先向對方車輛承保公司核對，未投保或肇逃等情況另諮詢特別補償基金。'],
 ['車損和志工意外險不是同一件事','車損不在強制險的給付範圍；查車體險與對方約定或責任。志工受傷的服務身分與保障另向運用單位的志工意外險核對；不要把乘客的權益或車損全部拿去報志工險。各保險人按保單、事故及法規審查。'],
 ['同時通知運用單位與相關保險人','保留受理交通事故資料、事故時間及地點、出勤或派車紀錄、醫療診斷與費用收據、照片或行車紀錄；向各保險人的正式理賠窗口確認清單與期限。未經同意不要把身分、病歷、車牌貼在網路。'],
 ['交通補助和意外理賠各自核對','依志願服務法第16條，必要時得補交通費；原計畫是否准報油料或車資、事故所生費用能不能列支，須核對核定項目、實際行程與憑證，不能拿事故或醫療單據直接當原交通費。']
];
const planning=[
 ['出車前查駕照、車況和保單','確認有效駕照、車輛可合法行駛、安全帶等設備及強制險效期，再向保險人確認接送用途、志工駕駛資格、乘客與駕駛保障及是否另有車體／責任險。強制險不賠車損，單車事故本車駕駛不能只靠自己這張強制險。'],
 ['志工的保障和乘客的保障分開','志願服務運用單位應辦志工意外事故保險；確認服務期間與接送行程有無承保。它不能取代汽車強制險，也不能假定一併包乘客。另核對志工是在誰指示下工作和事故通報流程。'],
 ['交通券、油錢先看預算與補助條件','必要時得補志工交通等費用，不表示可以隨意按里程或發油錢。先確認計畫及核定費目、團體核准和所需紀錄，再依實際車資或合法憑證請領。'],
 ['不適合私車接送，就先暫停並問合規替代','先向服務計畫原主管機關、據點或目的事業主管機關詢問適用的接送方式、對象資格及車輛條件；不要因志工無收費就假設適用一切長照或特定接送。'],
 ['若途中真的出事，通報先後分開','人身安全第一：疑似有人受傷先在安全處打119，再請旁人打110。確認人員安全後才通知團體和各保險人；保留事故、排班與後續紀錄。']
];
function patrolCoverage(q){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>335||/社區場地.{0,8}監視|巡守隊章程|勤務部署|拒絕攔查|武器/.test(s))return null;
 const pick=s.match(/;確認巡守隊:(警方編組|協會自辦)$/)?.[1];
 const t=s.replace(/;確認巡守隊:(警方編組|協會自辦)$/,'');
 if(!/(巡守隊|巡守|守望相助|民防團隊|協會.{0,6}自辦志工隊)/.test(t)||!/(受傷|跌傷|摔傷|跌倒|意外|保險|保單|理賠|出了事|出事|給付|車禍|送醫)/.test(t))return null;
 const noPolice=/(?:不是|並非|沒有)(?:由)?(?:警方|警察|派出所|分局)(?:的|來)?(?:編組|排班|安排|派勤)/.test(t);
 const organized=pick==='警方編組'||!noPolice&&/(?:警察|警方|派出所|分局).{0,9}(?:編組|排班|派勤|排的)|已.{0,8}(?:在|參加)民防團隊編組/.test(t);
 const association=pick==='協會自辦'||!organized&&/(?:協會|社區協會).{0,8}(?:自辦|自組|運用).{0,8}(?:志工隊|志工|巡守)/.test(t);
 const active=/(?:剛剛|現在|還在現場|剛摔|剛撞).{0,20}(?:受傷|車禍|跌倒|血|昏迷|叫不醒)|現場有人受傷/.test(t)&&!/已就醫|已送醫/.test(t)||/血流不止|叫不醒|呼吸困難/.test(t);
 const civil={title:'民防法第9條：民防編組人員因訓練、演習或服勤的給付',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0080118&flno=9'};
 const safety='若人還在現場受傷、有危險或尚未就醫，先打119、交通事故請協助打110，不要等保險確認。';
 const common=['用實際身分與事故記錄核對','先留服勤或服務排班、受傷時間地點、事故或就醫證明。由承辦確認行程、保單有效期間與是否列名，從正式管道交資料，不在網路貼完整名冊或病歷。不能只靠隊名判定一定有保或會賠。'];
 const police=['警方編組：先找隊長與轄區警察分局','請協助查編組與勤務單。若確屬民防編組且因正式訓練、演習或服勤受傷，依民防法第9條先核本職身分可請領的相關給付；依法不能請領時，再詢主管機關法定給付。有沒有另買的團體意外險、個人列名和申請方式，按事故日保單另查。'];
 const own=['協會自辦：找志工運用單位的承辦','如屬志願服務法上的志工，運用單位依第16條應辦意外事故保險。請承辦核志工身分、事故是服務中或行程、投保名冊、保單日期與範圍；事前單純到場或還沒開始服務，也以保單與事實核對，不先保證。'];
 const summary=organized?'依您說是警方安排巡守，先找隊長或轄區警察分局核對編組與當次勤務。是否另有團體保單，和民防法給付是兩回事。':association?'先找協會這支志工隊的運用承辦核對投保名冊和事故情形。自行組隊不等於民防編組，不先套民防法。':'先確認是警方編組派勤，還是協會自行運用的志工隊。兩種身分的查證窗口和保障依據不同，不能只憑「社區巡守」就保證有保。';
 const choices=!organized&&!association&&raw.length<270?[['警方編組','是警方編組或分局派勤'],['協會自辦','是協會自行辦的志工隊']].map(([key,label])=>({label,question:raw+'；確認巡守隊:'+key})):[];
 return {direct:true,category:'巡守與志工｜事故保險及給付',title:active?'先處理人身安全，再查巡守身分與保障':organized?'警方編組巡守受傷：先經隊長、分局查勤務':association?'協會自辦巡守或志工隊：先核運用單位和保單':'巡守隊受傷：按編組或志工運用單位查保障',summary:(active?safety+' ':'')+summary,steps:[...(organized?[police]:association?[own]:[police,own]),common],refs:[...(association?[]:[civil]),...(organized?[]:[volunteers]),...(active?[rescue]:[])],questionState:{focus:'cross-patrol-coverage'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(choices.length?{choiceHeading:'您的巡守隊是哪一種？',choices}:{})};
}
function route(q){
 const patrol=patrolCoverage(q);if(patrol)return patrol;
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>850)return null;
 const pick=s.match(/;櫃檯接送事故確認:(injury|damage|plan)$/)?.[1];
 const t=s.replace(/[「『].{0,100}?[」』]/g,'');
 const transport=/私車|私家車|自己的車|載.{0,9}(?:長輩|老人|乘客|會員)|(?:開|駕)車(?:去|來)?接(?:長輩|老人|乘客|會員)|接送|出車|派車|駕駛人|乘客/.test(s);
 const scope=/志工|志願服務|協會|社區據點|社區團體/.test(s);
 const collision=/車禍|交通事故|事故車|擦撞|撞牆|追撞|撞車|撞了|撞到|被撞|車損|肇事/.test(t);
 const asks=/先打|第一步|要先|先做|怎麼辦|怎麼處理|報警|保險|強制險|保單|駕照|油錢|合規|過失|理賠|受傷|車損|通報|給選項|可以.{0,7}(?:扶|搬)|扶上/.test(s);
 if(!pick&&!(transport&&scope&&asks&&(collision||/接送|出車|派車|私車|私家車/.test(t))))return null;
 const unknown=/不確定.{0,12}(?:是否|有沒有).{0,5}(?:受傷|傷亡)|不確定.{0,5}(?:有沒有人受傷|有沒有傷者)|還沒確認.{0,8}(?:受傷|傷亡)|可以.{0,6}(?:給|讓我)選/.test(t);
 const done=/已(?:經)?報完案|看完醫生|已(?:經)?就醫|事故已處理|車禍已處理|上(?:週|月).{0,12}(?:車禍|事故)|(?:不是|並非)(?:現在|現場)(?:的)?車禍|已經送醫/.test(t);
 const pre=/還沒(?:出車|開始|載|接送)|尚未(?:出車|出發|開始)|打算|事前|計畫要|想先查|演練|如果|萬一/.test(t);
 const denial=t.replace(/(?:不是|沒有|確定沒|確定無|沒有人|無人)(?:有人|人員|人|現在|現場|任何人){0,3}(?:受傷|傷亡|流血|頭暈)/g,'');
 const signs=/流血|出血|頭暈|昏迷|叫不醒|沒反應|不能動|受困|有人(?:受傷|傷亡)|傷者|有人重傷/.test(denial);
 const noInjury=/只有車損|都是車損|無人(?:受傷|傷亡)|沒人(?:受傷|傷亡|不舒服)|人(?:都)?沒事|沒有人員受傷/.test(t);
 const liveNow=/現在|剛剛|剛車禍|剛撞|現場|還在|還坐|第一步/.test(t);
 const urgentNew=/現在.{0,12}(?:又叫不醒|又昏倒|又流血|昏迷|呼吸困難|沒反應)|剛剛.{0,10}(?:又倒下|又昏倒|又流血)/.test(denial);
 const strongSigns=/流血|出血|頭暈|昏迷|叫不醒|沒反應|受困/.test(denial);
 const answeredInjury=pick==='injury'||!pick&&collision&&(signs||urgentNew)&&(!done||urgentNew)&&(!unknown||strongSigns)&&(!pre||liveNow&&!/如果|萬一|演練/.test(t.replace(/不是(?:在)?演練/g,'')));
 if(answeredInjury)return {...config,title:'車禍有人流血、頭暈或受傷：先從安全處打119',summary:'先從安全處打119叫救護車，請旁人打110報警。不要先拍照、等保險，也不要自行把傷者扶上另一輛車；依119指示並避開車流。',steps:live,refs:[rescue,road,fire]};
 if(pick==='damage'||!pick&&collision&&noInjury&&!signs&&!done&&!pre&&!unknown)return {...config,title:'確定無人受傷、只是車損：先打110',summary:'在安全處報警並避免二次事故；有人頭暈、受傷或不能確認安全，就先打119。不要為了取證進入車道。',steps:damage,refs:[road,rescue,vehicle]};
 if(!pick&&done)return {...config,title:'已報案或就醫：乘客、駕駛和車損分開查理賠',summary:'先拿事故紀錄通知運用單位和各相關保險人，核對是否單車事故、誰是駕駛與乘客，車損不向強制險請領。若出現新傷勢或情況惡化，優先就醫。',steps:insurance,refs:[volunteers,vehicle,claim,rescue]};
 if(pick==='plan'||!pick&&!unknown&&(pre||!collision))return {...config,title:'還沒出車：先核對志工、車輛和乘客的保障',summary:'先確認志願服務計畫和合規的接送方式，再核駕照、車況、志工與車輛保單。油錢或交通券要依原計畫、預算和核定費目，不是必然能報。',steps:planning,refs:[volunteers,vehicle,claim,rescue]};
 const clean=raw.replace(/[；;]櫃檯接送事故確認:[a-z]+$/i,'');
 return {...config,title:'先確認是否有人受傷，不必等選完才求救',summary:'若現場疑似有人受傷、流血、頭暈或有迫切危險，先從安全處打119、請旁人打110，不要先搬傷者或等保險。確定只有車損再選第二個。',steps:[],refs:[rescue,road],choiceHeading:'目前是哪種情況？',choices:[['injury','現場有人或疑似受傷'],['damage','確定無人受傷，只有車損'],['plan','還沒出車，只在準備']].map(([k,label])=>({label,question:clean+'；櫃檯接送事故確認:'+k}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedVolunteerTransportCrash=route;
})(typeof window!=='undefined'?window:globalThis);
