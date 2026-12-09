(function(root){
'use strict';
const laws={
 personal:{title:'個人資料保護法第3、4、5、10至13、19、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'},
 rules:{title:'個人資料保護法施行細則第8、19條：委外監督、適當釋明',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050022'},
 records:{title:'政府資訊公開法第9、11、12、14至16、18條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0020026'},
 accounts:{title:'社會團體財務處理辦法第21條：財務檔案保存',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=21'},
 coop:{title:'合作社法第35條及財務報表及經費處理準則第5條：社股資料與檔案',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=35'},
 labor:{title:'勞動基準法第23條：工資清冊保存五年',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0030001&flno=23'}
};
const stepGovFix=['政府公告另一筆寫錯：向公告或有權責的機關提出','依政府資訊公開法第14至16條，可由資料當事人申請；是團體資料則由該團體的有權代表辦理，不能以別人名義主張。寫明公告件名、件數、錯誤欄位、理由並附證明，受理30日內決定，必要時最多延30日；能補正的要件，接到通知後7日內補正。駁回須書面說明。向團體改資料不會自動改掉縣府公告。'];
const stepGovRead=['政府持有的報表：另向持有機關申請','符合政府資訊公開法第9條的資格即可申請，不以目前仍是團體會員或社員為前提。第12條：受理15日內決定，必要時最多延15日。若有第三人住址等依法限制的資訊，第18條可分離的部分仍應提供；可請機關採適當遮蔽，不保證全卷可取得。'];
function route(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>500)return null;
 const pick=t.match(/;個資持有確認:(internal|government)$/)?.[1];
 const b=t.replace(/;個資持有確認:[a-z]+$/,'').replace(/(?:不是|並非)(?:在問|要問)?(?:一般)?(?:信用合作社|信合社|協會|合作社)(?=[,、;。是而])/g,'');
 if(/信用合作社|信合社|公寓大廈|公會|工會|農會|漁會/.test(b))return null;
 const continuing=prior&&/^(?:那|更正|補充|再問|我改)/.test(b)&&!/換一題|換個題|另問/.test(b);
 const ast=/協會|社會團體|社團法人/.test(b);
 const coop=/合作社/.test(b);
 const org=coop&&!/不是(?:一般)?合作社/.test(b)?'coop':ast?'assoc':continuing?prior.org:null;
 const holder=org==='coop'?'合作社':'協會';
 const read=/查閱|閱覽|(?:想|先|要|可|能)看|查自己|看自己的|一份自己的|複製本|副本/.test(b);
 const fix=/更正|改(?:自己的|我的)?(?:聯絡(?:地址|方式)|名字|姓名|電話|地址|目前|寄送)|寫錯|寫舊|姓名對了|住址.{0,4}不對|更新|修改|補充.{0,6}資料|改了|寫舊名/.test(b);
 const erase=/刪|移除|銷毀|不希望再保存|停止使用/.test(b);
 const marketing=/廣告|行銷|推銷|促銷|募款簡訊/.test(b);
 const requestStop=/(?:不(?:想|要|再)|拒收|拒絕|停止|阻止|取消|退訂).{0,14}(?:廣告|行銷|推銱|促銷|募款簡訊)|停止.{0,13}利用/.test(b)&&marketing;
 const own=/自己(?:的|本人)?(?:資料|個資|名簿|身分|姓名|地址|電話)|我(?:的|自己)(?:個人|會員)?(?:資料|個資|姓名|聯絡|電話|地址|名字)|(?:我是.{0,12}(?:會員|社員)|已(?:經)?退(?:會|社)|剛退社|會員要求).{0,52}(?:個人資料|名冊電話|名字|姓名|電話|出生日期|聯絡地址|寄送地址|住址|舊地址|電話|自己的|名簿欄位|郵寄名冊)|(?:舊地址|名冊電話|洽個資).{0,10}(?:寄錯|改|不對|收)/.test(b);
 const staff=/離職員工|前員工|前受僱|已離職/.test(b)&&/薪資|匯薪|工資/.test(b);
 const supplier=/(?:贊助)?廠商|商家|代寄|委外|受領者/.test(b);
 const thirdPartyIncident=supplier&&(/全部會員|全體會員|舊名冊|自行.{0,5}改拿|已給|已交付|轉給|交給|通知.{0,4}受領者/.test(b)||/把.{0,8}會員.{0,8}(?:電話|地址|住址).{0,10}給/.test(b));
 const internalRecord=/(?:會費|匯薪).{0,5}(?:通知|帳冊|收據)|(?:協會|合作社).{0,8}(?:寄給|留的|持有|名冊)|會員名冊|社員名簿|郵寄名冊|退會|退社|廠商|合作社自己/.test(b);
 const governmentOwner=/(?:縣府|政府|公所|主管機關).{0,9}(?:公告|公開|公布|已收到|已取得|所持有|名冊|保存)|(?:縣府|政府).{0,11}(?:名單|名冊).{0,9}(?:寫錯|寫舊|錯|姓)/.test(b);
 const governmentConditional=/還是向(?:縣府|政府|公所)|或者是向(?:縣府|政府)|還是找縣府|縣府也可能有/.test(b);
 const bothHolders=/兩張|兩份|兩邊|都寫舊|分這兩個窗口|一張.{0,20}一張|雙方/.test(b)&&governmentOwner;
 const noGov=/(?:不是|沒有|不)(?:要|要求|是要)?(?:再)?(?:替會員)?(?:讓縣府)?(?:修改|更正|刪)(?:政府公告|縣府網站|整卷)|不要求刪政府公告/.test(b);
 const govTgt=governmentOwner&&!noGov&&(bothHolders||!/找協會還是|找合作社還是/.test(b));
 const govRead=govTgt&&/(?:取得|申請|向|調閱|要).{0,16}(?:財務報表|報表|核銷|政府資訊)|(?:另|還|也).{0,5}向縣府.{0,12}(?:申請|索取|取得)/.test(b);
 const govFix=(pick==='government'||govTgt&&/(?:寫錯|誤植|寫舊|錯的是|改了|更正|姓名已經對)/.test(b))&&!noGov;
 const govOnly=govFix&&(!internalRecord||/錯的是|不用再改我|個人姓名已|姓名已經對|不是改我的/.test(b))&&!bothHolders&&!govRead;
 const notPerson=/不是(?:要|在問|想)?改個人|不是(?:要|在問|想)?(?:改)?(?:會址|團體名稱).{0,2}以外/.test(b)||/(?:協會|合作社|社團)(?:自己的?|的)(?:會址|社址|辦公室地址|聯絡地址)(?:要|不|需|怎)/.test(b)&&!own;
 if(notPerson)return null;
 if(govOnly&&/錯的是|不用再改我|姓名已經對|個人姓名已/.test(b))return {direct:true,category:'政府資料｜與本人名冊分開',title:'縣府公告資料寫錯：向公布機關申請更正',summary:'你指出出錯的是縣府公布的那一筆；不用再改已正確的協會或合作社資料。',steps:[stepGovFix],refs:[laws.records],govRecordsContext:{publicRecords:true,correction:true},questionState:{focus:'cross-personal-rights'}};
 if(pick==='government')return {direct:true,category:'政府資料｜資料持有者',title:'政府公告有誤：核對公告機關與資料當事人',summary:'若是政府公開資訊有誤，先確認有權更正的機關及該筆是本人還是組織資料。',steps:[stepGovFix],refs:[laws.records],govRecordsContext:{publicRecords:true,correction:true},questionState:{focus:'cross-personal-rights'}};
 if(!org||!(own||staff||thirdPartyIncident&&marketing||continuing&&(fix&&supplier||requestStop)||requestStop&&/社員|會員/.test(b)))return null;
 if(!(read||fix||erase||marketing||thirdPartyIncident))return null;
 // Clearly official-only questions go back to the public-record answer, not to the private holder.
 if(!pick&&govTgt&&!internalRecord&&!own&&!requestStop&&!thirdPartyIncident)return null;
 if(/開會通知|會址不搬/.test(b)&&!own&&!staff)return null;
 const askingWho=/(?:不確定|不知道|不清楚).{0,12}(?:誰持有|在哪邊|誰的名冊|哪一份|公布|持有)/.test(b);
 const both=!pick&&(govRead||govFix&&bothHolders);
 const steps=[];
 if(read&&own)steps.push(['查閱或要副本：以自己的資料為限','依個資法第10、13條，向'+holder+'以正式管道查閱或要自己的個資副本，不是全體名冊；受理15日內決定，必要時最多延15日，須書面通知延長原因。涉及第三人重大利益等法定例外則依法審查。']);
 if((fix||pick==='internal')&&(own||continuing||pick==='internal')&&(!/不是要替會員修改縣府網站/.test(b)||/修改我的|改電話|我的姓名/.test(b)))steps.push(['改個人欄位：找持有該筆資料的'+holder,'依個資法第11、13條，說明哪一欄、原處理目的與更正理由，走安全管道適當釋明本人身分。受理30日內決定，必要時最多延30日，書面通知延長原因。不是改'+(org==='coop'?'合作社的社址':'協會的會址或名稱')+'；不要在小屏貼個資或證明。']);
 if(marketing||requestStop)steps.push(['拒絕行銷不用等退款、股金或名冊更正','依個資法第20條，原本同意聯絡會務不表示同意贊助商用住址、電話推銷；用途外另需合法依據。如果這是行銷而不是依法或契約必須寄送的往來通知，首次行銷須提供拒絕方式並負擔所需費用；表示拒絕行銷後應立即停止，不必等股金結清或更正核准。仍可依法保留必要的交易往來，不得繼續拿來推銷。']);
 if(thirdPartyIncident)steps.push(['若資料已交給外部：更正通知和外洩通知分開','先停止不合原用途的使用或再傳送，記錄實際交付者、受領者、資料及範圍；就委外業務要求廠商停止未授權使用，依情況保全證據、收回或安全刪除並留紀錄。依第11條第5項，可歸責於持有單位而未更正或補充，辦妥後要通知曾提供利用的對象；若違法致被洩漏或其他侵害，則依現行第12條查明後適當通知當事人，不能把可能外洩當成已確定。']);
 if(erase||staff||org==='coop'&&/未結|還沒給|股金/.test(b)||/退會.{0,25}會費收據/.test(b)){
  const txt=staff?'可停止不必要的群組存取及聯繫；若屬勞基法，工資清冊依第23條保存五年。另屬協會的會計憑證、簿冊或報表，依社會團體財務處理辦法第21條，自年度決算程序結束至少保存十年；永久保存或未結事項不依一般年限處理。不要因離職一律刪掉必要的匯薪證據。':org==='coop'?'合作社法第35條的法定名簿包括住所、年齡與社股繳付等；年齡不等於一律必須留完整出生日期。退社、退款或股金未結時先保留必要的法定、交易和會計資料，不用協會的保存年限推定合作社。可以停止不必要的處理、利用或依法處理已失原目的的副本。':'會費原收據或退款資料如屬會計憑證，依社會團體財務處理辦法第21條，自年度決算程序結束至少保存十年；永久保存或未結會計事項不按一般期限銷毀。特定用途消失可依個資法第11條刪除或停止不必要使用，依法或業務仍必要的部分要保留、限制用途，不表示可一直傳送。';
  steps.push(['刪除和依法保留分開',txt]);
 }
 if(!pick&&govRead)steps.push(stepGovRead);
 if(!pick&&govFix&&bothHolders)steps.push(stepGovFix);
 if(!pick&&governmentConditional&&!both&&internalRecord)steps.push(['不是一律找縣府','這件若是'+holder+'自己的會費通知或名冊，就先向'+holder+'更正；如果縣府另持有或已公布一筆本人或團體的資料也有誤，再向縣府處理那一筆。']);
 if(!steps.length)return null;
 const answer={direct:true,category:'團體聯絡資料｜本人查閱與更正',title:both?'團體自己的資料與縣府資料：兩個窗口分開辦':thirdPartyIncident&&marketing?'會務聯絡資料不能直接給廠商行銷':staff?'離職資料：停止非必要使用，法定薪資和憑證仍須保存':requestStop&&!fix&&!read?'拒絕行銷可以立即提出，不必等股金或會費結清':erase&&!fix&&!read?'退會或退社後：不用的資料和依法須留的分開':'改的是本人的聯絡資料：先向'+holder+'提出',summary:both?'先看每一筆資料實際由誰持有。團體和縣府各處理自己持有的版本，不用把一邊的規則套到另一邊。':thirdPartyIncident&&marketing?'先不要提供；若已交付，先停止用途外使用。先前同意會務聯絡，不會自動涵蓋廠商廣告。':staff?'群組權限與依法留存的薪資紀錄是兩回事。':requestStop&&!fix&&!read?'可以現在就拒絕行銷，無須先處理其他會籍或款項。':'先向'+holder+'提出本人查閱、更正或相關請求。等資料更正，不妨礙您另外拒絕行銷。',steps,refs:[laws.personal,laws.rules,...(both||governmentConditional?[laws.records]:[]),...(org==='coop'?[laws.coop]:[]),...(staff||org==='assoc'&&erase?[laws.accounts]:[]),...(staff?[laws.labor]:[])],questionState:{focus:'cross-personal-rights'},personalRightsContext:{org},govRecordsContext:both?{publicRecords:true,correction:!!govFix}:undefined};
 if(!pick&&askingWho&&!govTgt&&!internalRecord){
  answer.title='先確認您想更正哪一份資料';
  answer.summary='請選持有您資料的地方；團體自己的聯絡名單和機關公告有不同處理方式。';
  answer.steps=[];
  answer.choices=[[holder+'自己的名冊','internal'],['縣府公告或持有的資料','government']].map(([label,k])=>({label,question:raw+'；個資持有確認:'+k}));
 }
 return answer;
}
function routeOwnRetention(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>290||/信用合作社|信合社|工會|農會|漁會|公會|全體會員|全部會員|給第三方|個資外洩|資安事故|行銷|廣告|群組直播|聯絡承辦[：:]?/.test(t))return null;
 const continuing=prior?.retention===true&&/^(?:更正|那|補充|再問|還是同)/.test(t)&&!/換題|另問|跟原本無關/.test(t);
 if(!/協會|社會團體|社團法人/.test(t)&&!continuing)return null;
 if(/縣府.{0,9}(?:公告|公開|存的|持有|保管)|地方政府.{0,7}(?:名冊|資訊)|工資清冊/.test(t))return null;
 const own=/(?:本人|自己(?:的)?|我的|我這筆|我的那欄).{0,9}(?:手機|電話|聯絡|地址|資料|個資|姓名|身分證)/.test(t)||/有我(?:的)?(?:資料|個資|電話)/.test(t)||continuing&&/原始(?:會計)?憑證|他的活動通知|名冊/.test(t);
 const clean=t.replace(/(?:不是|不想|不需要|不用|不要)(?:向協會)?(?:請協會)?(?:要|拿|給我|申請|取得|查閱)?(?:一份)?(?:我的|本人的)?(?:個資|聯絡資料)?(?:副本|影本)/g,'').replace(/(?:不要|不要求|不申請|沒有要|不是要)(?:刪除|刪掉|擦掉|移除|停止利用|停止使用)(?:或(?:停止(?:處理|利用|使用)|刪除|刪掉))?/g,'');
 const del=/(?:刪除|刪掉|擦掉|抹掉|刪這筆|銷毀|移除)|停止.{0,11}(?:通知|用|處理|利用)|不再使用/.test(clean);
 if(!own||!del)return null;
 const read=/(?:拿|要|申請|給|取得|索取|查閱|閱覽|看).{0,20}(?:副本|影本|本人資料|自己資料)/.test(clean);
 const retention=/(?:依法(?:規)?|法定|還必須|仍須).{0,12}(?:留存|保留|保存)|(?:尚未|還沒|未)結.{0,8}(?:會計|帳務)|法定.{0,7}(?:憑證|原件)/.test(clean);
 const spent=/(?:用途|目的).{0,10}(?:消失|不存在|沒有了|已結束|終了)|只.{0,12}(?:過去|舊).{0,6}活動|(?:期限|有效期).{0,7}(?:已|屆)滿/.test(clean);
 const base='向持有資料的協會申請停止利用或刪除本人資料。受理後 30 日內作成准駁；必要時最多再延 30 日，須書面通知原因。';
 const summary=retention?'不能只因退會就要求立即刪除依法必須保存的整份憑證。可另請協會停止非必要用途。'+base:base;
 const prep=retention?'法定仍須保存的原件不可僅因退會銷毀；只保留必要部分並限原法定用途，與活動通知用的聯絡名單分開。':(spent?'如該活動聯絡用途確已消失，':'先核對原蒐集目的是否已消失或期限是否屆滿；若已消失或屆滿，')+'原則上應依法刪除或停止處理、利用；執行職務或業務確有必要、或當事人書面同意等例外，應按資料逐項核對。';
 const steps=[['停止使用／刪除與法定保存分開',prep],['怎麼提出','用協會正式管道私下適當釋明本人身分，指出要停止的用途或刪除的欄位。不用在小屏或群組貼電話、證號或完整名冊。']];
 if(read)steps.splice(1,0,['另請本人資料副本：用另一個期限','同時申請查閱或取得自己那一欄副本，依個資法第10、13條，受理 15 日內准駁；必要最多再延 15 日，須書面說明，不等於拿其他會員的資料。']);
 return {direct:true,guarded:true,questionState:{focus:'cross-explicit-answer-gate'},category:'本人個資｜停止利用及刪除',title:'30 日准駁，不是退會就全刪',summary,steps,refs:[laws.personal,...(retention?[laws.accounts]:[])],personalRightsContext:{org:'assoc',retention:true}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,routeOwnRetention};return;}
root.verifiedOwnAssociationDataRetention=routeOwnRetention;
root.verifiedMemberPersonalRights=route;
})(typeof window!=='undefined'?window:globalThis);
