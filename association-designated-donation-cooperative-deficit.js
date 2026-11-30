(function(root){
'use strict';
const law=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const refs=[
 law('公益勸募條例第19條：按許可計畫使用，不得移作他用','D0050138'),
 law('公益勸募許可辦法：使用計畫變更程序','D0050147'),
 law('民法第412條：附負擔贈與','B0000001'),
 law('合作社法第4、9-1、23、34、36條：社員責任、短絀及理事賠償','D0050112')
];
const gift=['協會指定捐款：不能只為填赤字就改用途','先看原捐贈指定用途、原收據／約定、有無公益勸募許可和核定計畫。不符合用途的，不要挪作一般短絀；受贈附負擔須按民法及約定處理。若屬依法許可的公益勸募，按公益勸募條例第19條專用，計畫要改需依法報主管機關許可等，不是理事會同意或單憑捐贈人同意就能另用。未確認前先保留分帳。'];
const coop=['一般合作社短絀：做短絀分擔案，不按理監事頭銜直接分帳','依法先核對合作社章程、社責任種類與年度書類。第36條由理事會作短絀分擔案，送監事會審核、提社員大會，承認後一個月內報備查；一般年度大會前至少十日送監事會。第9-1條要求章程載明短絀分擔；第23條另訂後續結餘應先處理累積短絀。'];
const scope=['社員責任和個別理監事的賠償責任分開','第4條有限、保證、無限責任合作社依社員責任不同。這與理監事是否有個人保證或違法致損等個別原因是不同問題；第34條理事違反職責而致合作社受損才有該條賠償問題。不能說理事監事見赤字一律自費，也不能說所有情況完全不用負責。'];
function designated(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>230||/信用合作社|信合社|公司|公會|基金會/.test(t))return null;
 const parts=t.split(/[；;。？！?!]+|另外|順便|再請問|[，,](?=(?:一般)?(?:合作社|協會))/).filter(Boolean);
 const a=parts.findIndex(p=>/協會|社會團體/.test(p)&&/指定.{0,8}(?:捐款|捐贈)|捐款.{0,8}指定|勸募款/.test(p)&&/短絀|赤字|虧損|缺口/.test(p));
 const c=parts.findIndex(p=>/合作社/.test(p)&&/短絀|赤字|虧損/.test(p)&&/理監事|理事|監事/.test(p)&&/負責|賠|出錢|負擔|要補/.test(p));
 if(parts.length!==2||a<0||c<0||a===c)return null;
 return {direct:true,category:'跨類團體｜指定資金與短絀責任',title:'協會指定款用途和合作社短絀責任應分開',summary:'協會指定捐款不能任意挪補一般赤字。合作社年度短絀要依法及章程處理，不因理監事職稱就當然要用個人款補足。',steps:a<c?[gift,coop,scope]:[coop,scope,gift],refs,questionState:{focus:'compound'}};
}
function restrictedGift(q,prior){
 const raw=String(q??'').trim();
 const compact=raw.normalize('NFKC').replace(/\s/g,'');
 const part=compact.match(/[；;]櫃檯指定捐款:(campaign|private|unknown)$/)?.[1];
 const clean=compact.replace(/[；;]櫃檯指定捐款:(?:campaign|private|unknown)$/,'');
 const newTopic=/^(?:新題|換題|換一題|換個問題|另問|新問題)/.test(clean);
 const positiveCampaign=/勸募許可文號|有.{0,5}(?:勸募許可|募款許可)|(?:已|曾|去年|今年|先前|本來|經)?(?:許可|核准)(?:的)?(?:公益)?(?:勸募|募款)|許可的勸募|(?:公益)?勸募(?:案|活動)?(?:已|有|經)(?:依法)?核准/.test(clean.replace(/(?:不是|並非|未經|沒(?:有)?)(?:依法)?(?:核准|許可)(?:的)?(?:公益)?(?:勸募|募款)/g,''));
 const afterClose=/結案|完竣|執行完成|完成(?:整個|這個)?計[畫劃]|計[畫劃](?:早)?已(?:經)?(?:完成|結束)|(?:活動|計[畫劃])已?完成/.test(clean);
 const campaignMoney=positiveCampaign&&/(?:勸募|募款).{0,12}(?:款|金額|餘額|餘款|所得|募集到的)|(?:錢|款|金額|剩款|現金).{0,12}(?:許可|核准).{0,7}(?:勸募|募款)/.test(clean)&&!/收到.{0,6}(?:一台|一輛|一批)(?:舊|二手)?輪椅/.test(clean);
 const cash=/捐款|捐錢|贈與款|贈與金|(?:指定|捐|贈|受贈|捐贈人).{0,8}(?:現金|款項|金錢)|(?:受贈|收到).{0,8}(?:現金|款項)/.test(clean);
 const earmark=/指定|專款|限定用途|只能(?:用|買|給)|約好.{0,6}(?:買|用途)|捐款.{0,8}(?:拿來|用來)買/.test(clean);
 const disposition=/剩|餘|餘額|結餘|賸餘|退款|退還|返還|改用|挪|轉作|可以付|能付|車馬費|房租|不夠用|改用途/.test(clean);
 const group=/協會|社團法人|社會團體/.test(clean);
 const actualGiftThing=/(?:有人|民眾|捐贈人).{0,6}(?:直接|實際)?送(?:來|了|給我們)?(?:一(?:台|輛|張|批))?(?:舊|二手)?輪椅|收到(?:一(?:台|輛|批))?(?:二手|舊)?輪椅/.test(clean.replace(/(?:不是|沒有|並非)(?:直接)?送輪椅/g,''));
 const excluded=/股東|基金會|合作社|信用合作社|公會|勞保/.test(clean.replace(/(?:不是|並非)(?:基金會|合作社|信用合作社|公會)/g,''));
 const full=group&&(cash&&earmark||campaignMoney)&&disposition&&!actualGiftThing&&!excluded;
 const follow=!newTopic&&!excluded&&!actualGiftThing&&!full&&prior?.original&&clean.length<78&&/^(?:那|補充|更正|是|不是|其實|我們沒有)/.test(clean)&&/公開勸募|募款許可|許可文號|主動.{0,6}(?:捐|贈)|退款|怎麼退|退還|原收據|結案|完竣|賸餘計畫/.test(clean)&&!/縣府補助|收會費|報稅|投票|理事改選|回收輪椅/.test(clean);
 if(!clean||clean.length>270||(!full&&!follow))return null;
 const base=full?raw.replace(/[；;]櫃檯指定捐款:(?:campaign|private|unknown)$/,''):prior.original;
 const privateGift=/(?:民眾|他|捐贈人|對方|個人).{0,7}主動.{0,7}(?:捐|贈)|沒(?:有)?公開招募.{0,6}(?:主動|上門)|不是公開勸募.{0,12}主動/.test(clean);
 const notCampaign=/(?:不是|沒有|未|並非)(?:去|辦|申請|作)?(?:公開勸募|對外勸募|勸募許可|募款許可|公開募款)|沒有許可文號/.test(clean);
 const knownCampaign=!notCampaign&&positiveCampaign;
 const state=part||(knownCampaign?'campaign':privateGift?'private':follow?prior.kind:'unknown')||'unknown';
 const refs=[law('公益勸募條例第19、20、22條：專用、結案及應返還情形','D0050138'),law('公益勸募許可辦法第6條：使用計畫變更','D0050147'),law('民法第412條：附負擔贈與','B0000001'),law('社會團體財務處理辦法第5、16、17條：收據、帳證與存款','D0050097')];
 const license=['如果是有許可的公益勸募','照主管機關許可的計畫用款，不能自行拿結餘付房租或車馬費。計畫變更依公益勸募許可辦法第6條辦理。若計畫已完成、仍有賸餘，第19條規定：於完竣後三個月內，就原活動同類目的提出使用計畫，等主管機關同意再動支；再執行期限不得超過三年，不是直接轉列別的費用。'];
 const closure=['結案和賸餘計畫要分開算期限','公益勸募條例第20條：從使用計畫執行完竣起，原則30日內完成理（董）事會通過、公告及公開徵信，並把成果、支出明細和證明文件報主管機關備查。有正當理由才能申請延長，最多延長30日；不要假設已延長。第19條的同類目的賸餘計畫另從完竣起算三個月，不能等結案備查才重算。若已過兩個月，先查實際完竣日、原核准與是否已獲准延長，儘速向原主管機關核對兩項進度；不要先拿錢付一般辦公費。'];
 const privateText=['如果是民眾主動給的指定捐款','先看捐贈時說好的用途及原收據或書面約定。若構成附負擔贈與，未依約履行時，捐贈人依法可請求履行或撤銷。若想變更或退款，先與捐贈人釐清並留書面，再依團體程序處理；如果實際上另有公開勸募，不能只憑私下同意取代法定程序。'];
 const books=['已收款或退款，保留原始憑證','把原指定用途、收入收據與存根、已支出的憑證分開對帳。依法或依約需返還時，留通知、退款依據、實際付款或收訖證明、原收據關聯與會計更正紀錄；不要把原收據撕掉或把退款改寫成支出。涉及法定勸募時，先依原主管機關程序確認；不是所有結餘都能自行退或自行用。'];
 const choices=state==='unknown'&&!part&&!follow?[['有勸募許可或核定計畫','campaign'],['是捐贈人主動指定捐贈','private'],['還不確定款項來源','unknown']].map(([label,k])=>({label,question:base+'；櫃檯指定捐款:'+k})):[];
 return {direct:true,category:'社團法人與協會｜指定捐款',title:'指定捐款有結餘，先別改付其他費用',
  summary:state==='campaign'?'如果房租或志工車馬費不在許可使用計畫內，不要先拿指定款支付。先分清是變更計畫，還是計畫結束後的賸餘。':state==='private'?'如果原本只指定某項用途，不要自行改付房租或車馬費。請先核對原約定，再確認變更或退款方式。':'收到指定用途的現金，不等於收到實物。指定款先分帳，不要先拿去付不在原用途內的房租或車馬費；再確認這筆是許可勸募款，還是民眾主動指定捐贈。',
  steps:[...(state==='campaign'?[...(afterClose?[closure]:[]),license]:state==='private'?[privateText]:[license,privateText]),books],refs,
  ...(choices.length?{choiceHeading:'這筆款是怎麼收到的？',choices}:{}),
  restrictedGiftContext:{original:base,kind:state},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function unauthorizedCampaign(q,prior){
 const raw=String(q??'').trim(), t=raw.normalize('NFKC').replace(/\s+/g,'');
 const m=t.match(/[；;]櫃檯公開勸募許可:(none|valid|uncertain)$/);
 const clean=t.replace(/[；;]櫃檯公開勸募許可:(?:none|valid|uncertain)$/,'');
 const fresh=/^(?:新題|另問|換題|換一題|換個問題|換一個問題)/.test(clean);
 const fundraising=/(?:對外|向外|公開|網路|群眾|對社會|對大眾|對不特定(?:的人)?|向民眾|向大眾).{0,14}(?:勸募|募款|募集|募捐|招募捐款)|(?:開放|社群貼文).{0,8}(?:捐錢|收捐款)/.test(clean);
 const contradictory=/(?:未|沒有|沒|不是|並非|未曾)(?:在)?(?:對外|公開|向外|在網路)(?:公益)?(?:勸募|募款)|只(?:向|跟)(?:本會)?會員(?:募集|募款)/.test(clean);
 const outsideMissing=/(?:未經|未取得|沒有|沒拿到|沒取得|尚未取得|沒有取得|未申請|沒申請|沒)(?:政府|主管機關|縣府|行政機關|辦理)?(?:的)?(?:勸募(?:活動)?許可|募款許可|許可文號)|(?:未經|未取得|沒有|沒有取得|沒|尚未取得)(?:政府|主管機關|縣府|行政機關)(?:的)?(?:核准|許可)|(?:政府|主管機關|縣府)(?:並未|還沒|沒有|未|沒)(?:核准|許可)|(?:勸募|募款)(?:活動)?(?:未|沒)(?:經|有|取得)?(?:主管機關)?(?:核准|許可)/.test(clean);
 const innerMissing=/(?:未經|無|沒有|沒|未有|沒開|還沒開|沒有開|尚未)(?:理事會|董事會|理董事會|大會|團體內部|協會)?(?:的)?(?:決議|同意|授權)|(?:理事會|董事會|協會)(?:沒|還沒|未|沒有)(?:決議|同意|授權|核准)|擅自|私自|未授權/.test(clean);
 const authoritative=/查(?:到|有).{0,10}(?:有效許可|勸募許可文號)|已拿到.{0,8}(?:勸募|募款)許可|有(?:有效的|正式的|主管機關的|縣府的)?(?:勸募|募款)許可(?:文號)?|主管機關已核准/.test(clean);
 const group=/團體|協會|社團法人|基金會/.test(clean);
 const full=group&&fundraising&&!contradictory&&(outsideMissing||innerMissing);
 const stillFollow=!fresh&&!full&&prior?.original&&clean.length<100&&/^(?:補充|更正|那|是|沒有|查到|我們查到|後來)/.test(clean)&&/(?:勸募許可|募款許可|許可文號|政府沒核准|主管機關已核准|退(?:錢|款|還)|退不了|聯絡不上)/.test(clean)&&!/會員退會|買二手|自治會|長照|志工保險/.test(clean);
 if(!clean||clean.length>310||(!full&&!stillFollow))return null;
 const state=m?.[1]||(outsideMissing?'none':authoritative?'valid':stillFollow?prior.state:'uncertain')||'uncertain';
 const original=full?raw.replace(/[；;]櫃檯公開勸募許可:(?:none|valid|uncertain)$/,''):prior.original;
 const hasReceipts=/(?:已|已經|有|收到|收了).{0,6}(?:收|收到|錢|捐款|財物|筆)|退錢|退款|退還/.test(clean)||(stillFollow&&prior.hasReceipts);
 const stop=state==='valid'?'即使查到有效許可，也先核對登記主體、許可範圍、日期、帳戶和擅自對外人的權限；有爭議或超出許可的部分先暫停，不把所有款項一律當作違法或一律可用。':'先停止新的公開招募和收款，保全原貼文、收據與金流；已有款項先分開保管，不支用、不轉作其他活動。';
 const internal=['團體同意和主管機關許可是兩關','公益勸募條例第5條規定何種團體能發起公益勸募，不是普通立案協會都能募。依許可辦法第2條，法人申請時須附法人登記證書及理（董）事會同意紀錄；內部事後追認不能代替主管機關許可，也不能自行認為先前募款已合法。核對章程、申請文件、許可文號、募款期間與實際做法。'];
 const inbound=['確認未經許可時如何返還','若屬應經許可的公益勸募活動，且依法確認未經許可，依公益勸募條例第22條須返還捐贈人；非合格主體發起等情形也另有規定。已收款就逐筆核對收款與退還，保留原收據、聯絡、退匯或簽收憑據。聯絡不上或難以返還，報請主管機關認定，由其依程序處理，不自行捐給別人、改作會費或轉支。'];
 const uncertain=['許可不明時先確認，不提前宣布全部退款','找該次活動的許可文號、日期、場所及募款名義，先核對有沒有許可或是否超出許可；有核准文件也不等於所有行為都在範圍。尚未核對前不花用或另作處分。'];
 const priv=['找對主管機關，核對時保護捐贈人資料','公益勸募在單一縣市辦理，先洽活動所在地的勸募主管機關；跨縣市由中央主管機關辦理，網路貼文不要自行從團體地址推定活動範圍。只提供查核或退款必要資料，不把完整名冊、姓名及帳戶貼到公開貼文或群組。'];
 const opts=state==='uncertain'&&!m&&!stillFollow?[['確定沒有主管機關許可','none'],['已查到該活動的有效許可','valid'],['仍不確定是否有許可','uncertain']].map(([label,k])=>({label,question:original+'；櫃檯公開勸募許可:'+k})):[];
 return {direct:true,category:'公益勸募｜未授權與許可核對',title:'擅自對外勸募：先暫停，核對同意與許可',
   summary:stop+(state==='none'&&hasReceipts?' 確認屬未經許可的公益勸募後，依法處理返還，不公開完整捐贈名冊。':''),
   steps:[internal,...(state==='none'?[inbound]:state==='valid'?[uncertain]:[uncertain,inbound]),priv],
   refs:[law('公益勸募條例第5、7、22條：主體、許可及返還','D0050138'),law('公益勸募許可辦法第2條：申請文件與理事會紀錄','D0050147'),law('個人資料保護法第5、19、20條：特定目的及必要範圍','I0050021')],
   unauthorizedCampaignContext:{original,state,hasReceipts:!!hasReceipts},questionState:{focus:'compound'},
   ...(opts.length?{choiceHeading:'查到這次活動的主管機關許可了嗎？',choices:opts}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={designated,restrictedGift,unauthorizedCampaign};return;}
root.verifiedUnauthorizedCampaign=unauthorizedCampaign;
root.verifiedRestrictedGift=restrictedGift;
root.verifiedDesignatedDonationCoopDeficit=designated;
})(typeof window!=='undefined'?window:globalThis);
