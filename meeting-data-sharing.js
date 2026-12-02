(function(root){
'use strict';
const f=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const d=n=>f('個人資料保護法','I0050021',n);
const elections=f('人民團體選舉罷免辦法','D0050093',5);
const meetings=n=>f('人民團體會務輔導辦法','D0020094',n);
const coop=n=>f('合作社法','D0050112',n);
const menu={public:'放在公開網站或社群',members:'受控提供會員／社員查閱',office:'依規定交主管機關'};
function route(q,previous){
 if(root.RegistryCountIntent?.publicListClaim(q))return null;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>390)return null;
 const selected=raw.match(/^櫃檯確認名冊用途:(public|members|office)$/)?.[1];
 const base=selected?previous?.q:raw;
 if(!base)return null;
 const clear=base.replace(/(?:不是|不問|並非|沒有)(?:一般|普通)?(?:協會|合作社|工會|公會)(?=[，。！？、；,!?;:.]|$)/g,'');
 if(/信合社|信用合作社|工會|公會|公司|學校|戶政|外包|委外|逐筆刪除|遺失|已(?:經)?(?:外洩|遭竊|誤傳)|駭客|通報個資事故|寄錯信箱|寄錯人/.test(clear))return null;
 if(/解散|清算|撤銷立案|廢止立案/.test(clear)&&/交給|交還|繳回|移交|給誰|交出|交到|要交|送給/.test(clear)&&!/公開|上網|網站|下載|社群|LINE|臉書/.test(clear))return null; /* 理解把關第48輪：解散後名冊交給誰，交給 round-fixes 解散名冊答案 */
 const cooperative=/合作社/.test(clear);
 const association=/協會|社團法人|社會團體|人民團體/.test(clear);
 const standalone=/選舉名冊|會員(?:代表)?名冊|員工名冊|(?:社員)?名簿|通訊錄|簽到(?:表|簿|照|名單|資料)|(?:會員|社員|出席人).{0,12}(?:電話|住址|地址|簽名|完整資料)|全(?:體|員).{0,7}(?:電話|住址|簽名|地址)|開會照片|會議照片|簽名照/.test(clear);
 const intent=/公開|對外|下載|貼|上傳|放上|證明|閲覽|閱覽|查閱|核對|交(?:給|縣府)|報備|備查|送資料|發布|傳到|傳給|散布|交出去|提供/.test(clear);
 const follow=previous?.q&&!selected&&/^(?:那|更正|補充|所以|如果)/.test(clear)&&/主管機關|縣府|外部|社群|公開|會員.*閱覽/.test(clear)&&!/換題|另外|新題|章程修正|會址|改期|補助核銷/.test(clear)&&!cooperative&&!association;
 const ob=/^(.{0,8})?只(?:是|想|要)?(?:查|改|更正|刪除)(?:詢|看)?(?:我|本人|自己)/.test(clear)&&!/外人|對外|公開|下載|名冊|名簿/.test(clear);
 if(ob||!intent||!selected&&!follow&&(!standalone||!association&&!cooperative))return null;
 const state=follow?previous:{q:base,coop:cooperative};
 const nothingPublic=/不(?:是|會|用|打算|想|要){0,2}(?:對外|上網|在網上|發到網路)?公開|不會對外|只(?:送|交|給)主管機關/.test(clear);
 const isPublic=!nothingPublic&&/公開|對外|網路|臉書|Facebook|FB|IG|社群|貼文|傳到粉專|網上|網頁|外人下載|任何人|公開LINE/i.test(clear);
 const isOffice=/主管機關.{0,10}(?:備查|送|要|要求|指定)|(?:交|報|送|提供).{0,12}(?:主管機關|縣府|社會處)|(?:縣府|社會處|承辦).{0,7}(?:要求|通知|指定).{0,14}(?:送|報|備查)|依法申報|法定報送/.test(clear);
 const isMember=/會員.{0,9}(?:閱覽|查|核對|看)|社員.{0,9}(?:閱覽|查|核對|看)|只給社員|只給會員|內部有限|自己(?:名字|在不在)/.test(clear);
 const mode=selected||(isPublic?'public':isOffice?'office':isMember?'members':'');
 const keep=state.coop;
 const refs=[d(5),d(19),d(20),...(keep?[coop(35),coop(37)]:[elections,meetings(10),meetings(12)])];
 const member=['依法閱覽和公開下載不一樣',keep?'合作社依法備置社員名簿等資料，社員與合作社債權人可以依合作社法第35至37條查閱指定書類；一般外人沒有因此下載全部資料的權利。若僅核對本人資料，可向合作社走正式管道。':'協會法定提供會員查閱會務或選舉名冊時，仍要保障這項權利。依應查閱身分和法定內容提供受控閱覽，依法名冊記載的欄位不能擅自一律取消；查閱不等於把全套名冊、簽名或電話交全員帶走或貼上網。'];
 const pub=['公開時只展示必要、不可辨識的內容','不得只用「證明有開會」當理由上傳完整通訊錄、電話、地址、簽名或能識別個人的出席資料。先用日期、議題、合計出席數，或經處理到不能識別的照片與節錄。如要保留可辨識資料，先確認合法依據、用途及必要範圍；不以在場或同意內部閱覽當成同意上網。'];
 const office=['依法送主管機關的資料，和公開貼網不同','依據本案法規、正式通知或承辦指定，確認要報的項目、版本及指定安全管道。只送本案依法必要資料，不附無關會員全檔、私人帳戶或完整通訊錄，也不必同步公開。一般協會改選名冊法定供會員閱覽不等於一律報主管機關備查；普通人民團體大會會議紀錄備查是另一件事。'];
 const purpose=mode==='public'?'不要把可辨識的完整會員資料或簽到照片貼到公開網站。依法查閱、交主管機關和貼網是三件事。':mode==='members'?'有法定身分的人可以依法查閱，不等於任何人可以下載或公開整份名冊。':mode==='office'?'依法報送備查可以和公開完全分開。請走主管機關指定管道，只送本案法定或正式要求的資料。':'先看要給誰。會員依法查閱、交主管機關備查、對外公開，資料範圍不同。';
 const steps=mode==='public'?[pub,member,office]:mode==='members'?[member,pub,office]:mode==='office'?[office,member,pub]:[member,office,pub];
 return {direct:true,category:'會議資料｜公開、查閱與備查',title:'先區分用途，不把整份名冊公開',summary:purpose,refs,steps,meetingDataPrivacyContext:state,questionState:{focus:'cross-meeting-data-sharing'},...(!mode?{choiceHeading:'這份資料要用在哪裡？',choices:Object.entries(menu).map(([k,label])=>({label,question:'櫃檯確認名冊用途:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedMeetingDataShare=route;
})(typeof window!=='undefined'?window:globalThis);
