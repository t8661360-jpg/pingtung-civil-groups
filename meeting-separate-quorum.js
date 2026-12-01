(function(root){
'use strict';
const link=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const c=n=>link('合作社法','D0050112',n), a=n=>link('人民團體會務輔導辦法','D0020094',n);
const menu={cb:'普通合作社理事會／監事會',cs:'普通合作社社務會',aj:'一般協會理監事聯席'};
function n(x){if(/^\d+$/.test(x??''))return Number(x);return x==='兩'?2:x==='十'?10:'零一二三四五六七八九'.indexOf(x);}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>440)return null;
 const pick=raw.match(/^櫃檯確認成會類型:(cb|cs|aj)$/)?.[1];
 const base=pick?prior?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不要|不應|不能|別)把(?:一般)?協會(?:的)?(?:制度|規則|算法|門檻)(?:套(?:來|過來|用))?/g,'').replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:合作社|協會|社會團體|社務會|理事會|監事會|社員大會)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信用合作社|信合社|農會|漁會|同業公會|商業公會|工會|股東會|管委會|書面連署|聯署|書面請求|期限送備查|誰可以召集臨時大會/.test(t))return null;
 const co=/合作社/.test(t),as=/協會|社會團體/.test(t);
 if(co&&as)return null;
 const sep=/理事會|監事會/.test(t),soc=/社務會/.test(t),joint=/理監事聯席|理事監事聯席|聯席會/.test(t);
 const trigger=/出席|成會|過半|只來|只到|只[一二三四五六七八九0-9]+個(?:到|來)|人數|三分之二|借席|候補.*(?:能|可|也|坐|算)|人(?:(?!選|產生|推).){0,6}(?:到|來)/.test(t)&&!/召集人.{0,8}(?:選|產生|推)/.test(t);/* 理解把關第41輪：「召集人是怎樣選出來的」不是出席人數 */
 const follow=!pick&&!!prior?.q&&!co&&!as&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|新題|另問|辭職|收件/.test(t)&&trigger;
 if(!trigger||(!sep&&!soc&&!joint&&!follow&&!pick)||as&&!joint&&!pick)return null;
 const first=/(?:合作社|原通知是|原本是)理事會開會|本來通知.{0,4}理事會/.test(t);
 const mixed=co&&soc&&sep&&!first&&/同一天|不同時段|分場|各過半/.test(t);
 const group=pick||(co?mixed?'cm':soc&&!first?'cs':sep?'cb':null:as&&joint?'aj':follow?soc&&/^(?:cb|cm|cs)$/.test(prior.group??'')?'cs':prior.group:null);
 /* 理解把關第41輪：只講理事會／監事會、沒提合作社也沒提社務會或聯席，是一般協會的會議，不出「合作社三種會議」選單（原本把監事會召集人怎麼選、理事會出席票數等一般題全部搶走） */
 if(!group&&!pick&&!soc)return null;
 /* 選舉得票過半、出席費，不是成會門檻 */
 if(!pick&&(/選舉|得票|當選|改選|補選|出席費|車馬費/.test(t)))return null;
 const DN=n(t.match(/([0-9一二兩三四五六七八九十]+)[名個位]理事/)?.[1]??t.match(/理事(?:有|共)?([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const SN=n(t.match(/([0-9一二兩三四五六七八九十]+)[名個位]監事/)?.[1]??t.match(/監事(?:有|共)?([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const jointly=n(t.match(/(?:合計|總共|一共|全場|實到|共)(?:只有|只|有|到)?([0-9一二兩三四五六七八九十]+)[名個位]?人?/)?.[1]??t.match(/(?:有|到)([0-9一二兩三四五六七八九十]+)[名個位]正式成員到/)?.[1]);
 const maybeTotal=n(t.match(/[名個位]監事到([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const GOT=jointly>=0?jointly:SN>0&&maybeTotal>SN?maybeTotal:-1;
 const Y=n(t.match(/(?:只有|僅|有)([0-9一二兩三四五六七八九十]+)[個名位人](?:投票)?(?:同意|贊成)/)?.[1]);
 const SA=n(t.match(/監事(?:只|只有)([0-9一二兩三四五六七八九十]+)個(?:到|來)/)?.[1]);
 const refs=[], steps=[];let summary='';
 const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 if(!group){
  summary='先確認會議類型。普通合作社各自的理事會、監事會、社務會，以及一般協會的理監事聯席，不能使用同一套出席算法。';
 }else if(group==='aj'){
  summary='一般協會聯席會議的理事與監事要各自過半出席；任何一方不足，就不能靠另一方湊人。'+(SN>0&&SA>=0&&SA<=SN/2?'監事 '+SN+' 名只到 '+SA+' 名，不符合門檻。':'');
  add('分開核對兩組定額和實際出席','召集須經理事長、監事會召集人同意。一般兩組各過半；決議也按各自出席組別的過半數或較多數辦。'+(DN>0&&DN<9?'題述理事少於一般協會通常至少九名的規範，核章程定額、實際缺額及特別規定，不能直接拿現場幾人當分母。':'')+'未依法遞補的候補、旁聽或其他場出席均不算；不能靠代理簽名湊數。',a(9),a(11),link('人民團體法','D0050091',29));
  if(/預算|決算|用印|備查|紀錄/.test(t))add('沒有有效決議，不能用印補掉成會程序','照實保存欠缺或流會紀錄，依法重召。年度報告依原有理事會編製、監事審核及大會程序處理；不能把未通過的版本送作已通過。',a(12),link('社會團體財務處理辦法','D0050097',11));
 }else{
  summary=group==='cb'?'普通合作社理事會只算理事，監事會只算監事。剛好一半不叫過半，不能借監事或改稱社務會來補足。':group==='cm'?'同一天辦也要各場分開核對召集、出席、投票和紀錄，不能互借出席。':'普通合作社社務會以全體理事、監事合計三分之二出席，不套理事會或監事會的規則。';
  if(group==='cs'&&DN>0&&SN>0&&GOT>=0){const need=Math.ceil((DN+SN)*2/3);summary='若理事 '+DN+' 人加監事 '+SN+' 人，社務會至少要 '+need+' 名有權者出席。'+(GOT<need?'實際只到 '+GOT+' 人不能成會，未依法遞補的候補不算。':'如果這 '+GOT+' 人都是有權出席者，就達成會門檻。'+(Y>=0&&Y<=GOT?'普通案至少要 '+(Math.floor(GOT/2)+1)+' 票同意；'+Y+' 票'+(Y>GOT/2?'達到一般同意門檻。':'不通過。'):'同意票另算。'));}
  add('每種會議各自算出席與票','理事會算理事過半出席，監事會算監事過半出席，普通決議各須該會出席成員過半同意。社務會是全體理事、監事合計三分之二出席，再以出席理監事合計過半同意；如除名有特別規定時另核。',c(28),c(52),c(53),c(54));
  add('候補與列席不能拿來補足','未合法遞補的候補不能代出席投票。社務會的事務員、技術員能列席陳述，不能代投；社員同時是監事也不會因此變成理事或多一票。',c(52),link('合作社選舉罷免辦法','D0050022',7));
  if(/採購|主席|紀錄|同一天|時段|議程|關係人/.test(t))add('召集、互推主席、採購與紀錄分開','社務會由理事會召集，主席由理事和監事互選；理事會或監事會主席臨時缺席依法各自互推。採購和利益關係按法規、章程、通知議程及經費條件核有權會議，不把流會後改名或用印當成合法；各場照實保存出席、表決與決議。',link('合作社法施行細則','D0050113',13),c(39));
 }
 return {direct:true,category:'會務｜理監事出席與成會',title:'各類會議分開算出席、再算同意票',summary,steps,refs,meetingSeparateQuorumContext:{q:base,group},questionState:{focus:'cross-meeting-separate-quorum'},...(!group?{choiceHeading:'通知寫的是哪一種會議？',choices:Object.entries(menu).map(([k,label])=>({label,question:'櫃檯確認成會類型:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedSeparateQuorum=route;
})(typeof window!=='undefined'?window:globalThis);
