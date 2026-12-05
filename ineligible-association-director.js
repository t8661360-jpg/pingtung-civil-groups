(function(root){
'use strict';
const law=n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
const retirement={title:'人民團體選舉罷免辦法第17條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=17'};
const confirmed=/(?:依法(?:已經|已)?確定|已依法(?:正式|確定)?|已依程序(?:正式)?|已正式|已確認|已確定|確定|確已|已經依法|已依法確定).{0,9}(?:喪失|失掉|失去|不再(?:是|具有)?|不是|沒(?:有)?).{0,7}(?:會員|會籍)|(?:喪失|失掉|失去).{0,6}(?:會員(?:代表)?資格|會籍).{0,9}(?:已生效|沒有爭議|已確認)/;
const retaining=/(?:仍然|仍|還|目前還|依然)(?:有|保有|具有|保留).{0,6}(?:會員(?:代表)?資格|會籍)|只是.{0,13}(?:意見不合|意見不同|不合群|跟理事長不合|和理事長不合|與理事長不合)/;
const scope=/一般協會|一般社會團體|一般社團|人民團體/;
const reject=/合作社|信用合作社|商業(?:同業)?公會|工業(?:同業)?公會|職業公會|職業工會|醫師公會|團體會員代表改派|欠會費|欠繳|退會費|總辭|解散|不當除名|撤銷除名|除名申訴|已經過世|死亡|往生|選舉候選人/;
const continuation=/^(?:更正|補充|那如果|那剛才|剛才那)/;
function route(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>300||reject.test(q))return null;
 const carry=continuation.test(q)&&prior?.association;
 if(!scope.test(q)&&!carry)return null;
 if(!/理事|監事/.test(q)||!/解任|拔掉|任職|罷免|職務|退下|遞補|候補|繼續當|還會一直當|還能當/.test(q))return null;
 if(/理事長(?:已|確定|本人|職務).{0,7}(?:喪失|失掉|出缺)|常務理事|常務監事|監事會召集人/.test(q))return null;
 const unresolved=/(?:還沒|尚未|未|沒有|沒|不是|無法)(?:能|依法|正式)?(?:確定|確認|查證|認定)|不確定|(?:可能|也許|疑似|如果).{0,8}(?:確定|已依法|已正式|喪失|失去)|資格還在爭議|會籍還在爭議|尚在申訴|正在申訴|聽說.{0,7}(?:不再|已不是|喪失|失去)/.test(q);
 const neverLost=/(?:並未|尚未|沒有|沒|未曾|不曾|從未|未|不會|不是)(?:真(?:的)?|正式|實際|依法){0,2}(?:喪失|失掉|失去).{0,6}(?:會員(?:代表)?資格|會籍)/.test(q);
 const gone=!unresolved&&!neverLost&&confirmed.test(q), current=(retaining.test(q)||neverLost)&&/不合|意見不同|解任|拔掉|罷免|解除.{0,4}職務|免除.{0,4}職務/.test(q);
 const two=/(?:一位|一名|一個).{0,50}(?:另有|另一位|另一名|另一個|第二位)/.test(q);
 if(gone&&current&&!two&&!/^更正/.test(q))return null;
 if(!gone&&!current){
  if(!unresolved||!/(?:會員(?:代表)?資格|會籍)/.test(q)||!/(?:解任|罷免|免除|職務|拔掉)/.test(q))return null;
  return {direct:true,guarded:true,title:'先確認會籍是否依法喪失',category:'一般協會｜會籍與理監事職務',summary:'目前不能只憑可能喪失會籍就解任。先核對會員資格有沒有依法確定喪失，不用提供姓名或上傳文件。',steps:[['確認後才處理缺額','若已依法確定喪失會員資格，依第23條即解任，缺額由同職別候補依次遞補。若會籍尚未確認喪失，不要用這一款先解除職務或通知候補；如有爭議，核對章程、程序及已生效的紀錄，並向立案主管機關確認。']],refs:[law(15),law(23)],questionState:{focus:'compound'},associationDirectorContext:{association:true}};
 }
 const kind=!/理事/.test(q.replace(/理事長/g,''))&&/監事/.test(q)?'監事':'理事';
 const lost=(gone&&!current)||two&&gone&&current;
 const retained=current;
 const steps=[];
 if(lost)steps.push(['已確定喪失會籍：立即解任，不用再投一次罷免','會員資格依法確定喪失後，依《人民團體法》第23條，這位'+kind+'應即解任；不是等到下次改選，也不是等會員大會另投罷免。先留存資格變動生效的依據並更新名冊；職務缺額由同職別候補按原名次依序遞補，不由理事長指定。若候補遞補後仍未達章程規定該職別名額三分之二，依規定補選足額。']);
 if(retained)steps.push(['仍有會籍：意見不同不是解任理由','會籍未依法喪失時，不能把意見不合、不合群當作已出會，理事長也不能自行拔掉'+kind+'職務。除非另有依法生效的解任或罷免原因，原職務不因意見不合消失；候補只接依法確定的缺額。若另行提出罷免，依正常罷免程序處理，不能把兩條路混在一起。']);
 const summary=lost&&retained?'兩人分開：已確定失去會籍的人立即解任，候補只接這一席；仍有會籍的人，不因意見不合而被解任。':lost?'已確定喪失會員資格就應立即解任，同職別候補依序遞補，不必先開大會另投罷免。':'會籍沒有依法喪失，理事長不能以喪失會籍為由直接解除職務。';
 return {direct:true,guarded:true,title:'會籍是否喪失，決定能否依這條解任',category:'一般協會｜會籍與理監事職務',summary,steps,refs:[law(15),law(23),...(lost?[retirement]:[])],questionState:{focus:'compound'},associationDirectorContext:{association:true}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedIneligibleAssociationDirector=route;
})(typeof window!=='undefined'?window:globalThis);
