(function(root){
'use strict';
const refs=[
 {title:'人民團體法第27條：大會出席與修章門檻',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},
 {title:'民法第53條：社團法人章程變更',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=53'},
 {title:'內政部常見問答：立案團體與已登記社團法人的修章門檻',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'}
];
const noPatch=['開會時成會與否，不能靠會後湊票回補','「過半數」不是「達到一半」。若大會當時只有應出席人數的一半，就不能把該次修章表決記成依法通過。按合法的出席及表決結果記錄；不要回填出席或把缺席者事後簽名塞進原票數。若有委託代理，核對會議當時已符合章程及規定的委託，不以事後補件創造當時出席。'];
const registered=['已經法院登記為社團法人：書面同意是另一個完整方式','依民法第53條，會議方式為全體社員過半數出席且出席社員四分之三以上同意；亦可採全體社員三分之二以上書面同意。書面同意是針對同一確定版本的獨立修章決議，分母是全體社員，不能把原本不足額的一次會議，和幾份後補同意書混算。再依適用程序向主管機關及法院辦理。'];
const filed=['只有立案、未辦法院法人登記：按人民團體法重新走大會','一般人民團體修章，需會員（會員代表）過半數出席、出席者三分之二以上同意。原大會不足額，應依章程、通知及議程合法重開，不用民法第53條的書面方式來補一場未達門檻的大會。'];
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>240||!/修章|修改章程|章程.{0,7}(?:變更|修正)|變更章程/.test(t)||!/書面|補(?:幾|多少)?票|補簽|會後.{0,6}(?:簽|收同意)/.test(t)||!/缺席|未出席|沒出席|沒有出席|一半|半數|成會|流會|出席不足|不足額|散會|補(?:幾|多少)?票|重開|無法開會/.test(t)||/合作社|社員大會|工會|公會|股東|管委會|基金會|公職/.test(t.replace(/全體社員(?!大會)/g,'')))return null;
 const notRegistered=/未(?:經|辦|做|完成).{0,4}法人登記|還沒.{0,8}法人登記|沒有.{0,8}法人登記|只有.{0,5}立案|僅立案|非法人協會/.test(t);
 const yes=/已(?:經|辦理|向法院|完成|經法院)?.{0,5}法人登記|社團法人|有法院的法人登記/.test(t)&&!notRegistered&&!/不確定是不是|還不知道/.test(t);
 const v='(\\d{1,6}|[一二兩三四五六七八九十百]{1,4})';
 const number=(...patterns)=>{
  for(const p of patterns){const x=t.match(new RegExp(p.replace('@',v)))?.[1];if(!x)continue;if(/^\d+$/.test(x))return Number(x);
   let acc=0,tmp=0;const d={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
   for(const k of x){if(d[k]){tmp=d[k];continue}acc+=(tmp||1)*(k==='十'?10:100);tmp=0}return acc+tmp;
  }return null;
 };
 const total=number('(?:全體(?:有表決權)?(?:會員|社員)?|會員總數|應出席(?:共)?|總共|一共|總數|有)@(?:個|位|名|人)?(?:有效)?(?:會員|社員)(?=[,，。;；]|$)','(?:全體|應出席|會員總數|總共|一共|總數)@(?:位|名|人)');
 const attended=number('(?:來了?|出席(?:了)?|實到|到場(?:有)?)@(?:位|名|人|個)','@(?:位|名|人|個)?(?:實際|合法|有效|才)?(?:出席|到場|到了)');
 const votes=number('(?:同意|贊成)@(?:票|位|名|人|個)','@(?:票|位|名|人|個)?(?:人)?(?:投)?(?:同意|贊成|說好)');
 const assertedHalf=/(?:出席(?:人數)?|到場|實到).{0,8}(?:不到一半|未過半|只有一半|正好一半|剛好一半|根本不過半)|(?:只有|不到|剛好|正好)(?:應出席|全體(?:會員|社員)?)(?:人數)?(?:的)?一半|(?:出席|開會).{0,6}(?:不足額|流會)|(?:修章|修改章程)時(?:出席)?不到一半/.test(t);
 const factualHalf=assertedHalf||total!==null&&attended!==null&&attended*2<=total;
 const numeric=attended!==null&&votes!==null&&attended>0;
 const representative=/會員代表(?:大會|制)|代表席/.test(t);
 const proxyAmbiguous=/兩(?:張|份)委託|2(?:張|份)委託|重複代理|同一(?:個|位)?人.{0,6}委託/.test(t);
 const valid=numeric&&votes<=attended&&(total===null||attended<=total);
 let count=null;
 if(numeric){
  const nm=Math.ceil(attended*2/3),nc=Math.ceil(attended*3/4);
  let result='你提供 '+attended+' 位出席、'+votes+' 位同意。';
  if(!valid) result+='這些數字不相容，先核對有效出席、表決與名冊。';
  else if(proxyAmbiguous)result+='有重複委託，請先核對當時合法的代理、實際有效出席及有效同意票，不能直接拿目前數字報成已通過。';
  else{
   if(yes&&representative)result+='已登記且採會員代表制，先向原主管機關及登記法院核對適用門檻，不直接用全體會員大會的四分之三換成代表票。';
   else result+=yes?'採全體會員大會的法人至少需要 '+nc+' 票，'+(votes>=nc?'同意票數達門檻。':'同意票數不足。'):notRegistered?'只有立案的一般協會至少需要 '+nm+' 票，'+(votes>=nm?'同意票數達門檻。':'同意票數不足。'):'若是只有立案的一般協會至少需 '+nm+' 票；若已登記且採全體會員大會的法人至少需 '+nc+' 票。';
   result+=total===null?'還要確認應出席總數，不能只憑出席數說已過半或只有一半。':'應出席 '+total+' 位至少需 '+(Math.floor(total/2)+1)+' 位合法出席；仍核合法召集及現場紀錄。';
  }
  count=['這些數字要分別核對',result];
 }
 const headline=factualHalf?'修章未達開會人數，不能事後補票':'書面同意不能補作會議的現場票數';
 const base='不能用會後書面補票，替代原大會的出席或同意門檻。';
 const p=base+(yes?' 已登記社團法人可另評估民法第53條的完整書面同意程序，不是補原票。':notRegistered&&factualHalf?' 未辦法院法人登記的一般協會，請依法重新通知、召開大會。':!yes&&!notRegistered?' 立案與法院法人登記不同。':'')+(count?' '+count[1]:'');
 const choices=String(q).trim().length>200?[]:[{label:'已登記為社團法人',question:String(q).trim()+'；補充：這是已在法院辦理法人登記的社團法人。'},{label:'只有主管機關立案',question:String(q).trim()+'；補充：只有主管機關立案，沒有辦理法院法人登記。'}];
 return {direct:true,guarded:numeric,category:'人民團體｜修章出席與書面同意',title:headline,summary:p,steps:[noPatch,...(yes?[registered]:notRegistered?[filed]:[filed,registered])],refs:yes?refs:notRegistered?[refs[0],refs[2]]:refs,questionState:{focus:'compound'},...(numeric?{writtenVoteCounts:true}:{}),...(!yes&&!notRegistered&&choices.length?{choiceHeading:'協會有辦法院法人登記嗎？',choices}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationCharterWrittenAfterQuorum=route;
})(typeof window!=='undefined'?window:globalThis);
