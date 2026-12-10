(function(root){
'use strict';
const fa=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno='+n});
const ca=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const refs=[fa('工商團體財務處理辦法第11條：預算',11),fa('工商團體財務處理辦法第12條：決算與大會延期',12),fa('工商團體財務處理辦法第13條：事業另立會計及分報',13),fa('工商團體財務處理辦法第27條：常設單位統收統支',27),ca('商業團體法第37–38條：年度本帳與興辦事業',38),ca('商業團體法第62條：商業會準用',62)];
const main=['公會本帳：大會來不及','年度終了後三個月內由理事會編造，送監事會或監事審核，再提會員大會；通常應於五月底前報團體主管機關備查。大會來不及，先報該主管機關，事後提大會追認。'];
const budget=['事業預決算的程序','年度預算由理事會在年度開始前二個月編造，送監事會或監事審核，提會員（代表）大會通過後於年度開始前備查；決算在年度終了後三個月內編造、循審議程序，通常在五月底前備查；大會來不及應先報、事後追認。'];
const enterprise=(k)=>[k+'依法興辦的事業','事業必須另立會計，不得與本帳混用。預算及決算先由監事會或監事審核，再提會員（代表）大會通過，分報團體主管機關及該事業的目的事業主管機關備查；不能只假設報縣府一次。'];
const internal=['縣商業會常設內部委員會','只是本會常設的內部單位，由商業會統收統支，不得另編年度預算、決算；不是另外依法興辦之事業。'];
function make(title,summary,steps,state,documents=refs){
 return {direct:true,guarded:true,category:'商業團體財務｜辨別本帳與事業帳',title,summary,steps,refs:documents,commercialSeparateBooksState:state,questionState:{focus:'commercial-separate-books'}};
}
function route(q,last){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(t.length>360||/信合社|合作社|財團法人|國外公會|工業同業公會/.test(t))return null;
 if(/^(?:重新問|新的一題|另起一題)/.test(t)&&/一般社會團體|普通協會/.test(t)&&/決算/.test(t)&&/五月底/.test(t)){
  return make('普通協會不直接套商業團體的五月底','不能直接套。普通協會由理事會在年度終了後三個月內編造，決算送監事會審核，經會員（代表）大會通過後報主管機關備查。',[
   ['若大會未能如期','可以先經理事會及監事會，或理監事聯席會議通過；事後提大會追認，再報主管機關備查。']
  ],null,[{title:'社會團體財務處理辦法第11條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=11'},{title:'人民團體法第34條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=34'}]);
 }
 const chamber=/(?:縣(?:內)?|屏東縣)(?:\(市\))?商業會/.test(t);
 const explicitGuild=/商業(?:同業)?公會/.test(t);
 const guild=/同業公會/.test(t)||explicitGuild;
 const admin=/常設(?:的)?(?:內部)?委員會|內部常設委員會/.test(t);
 const spend=/(?:興辦|另(?:外)?辦|另(?:外)?開辦|獨立辦)(?:一項|的)?(?:項目|事業)/.test(t);
 const ask=/記帳|立會計|另開|辦的事業那本帳|本帳|分帳|併帳|混帳|帳能|帳併|合併|決算|備查|報縣府/.test(t);
 const late=/大會.{0,12}來不及|大會.{0,12}未能及時|大會.{0,12}未能如期/.test(t);
 if(!ask||(!spend&&!admin)||/一般協會|普通協會|一般社會團體/.test(t))return null;
 if(chamber&&admin&&(/不是/.test(t)||!spend)){
   const held=(last?.guildLate===true&&/接|更正|照舊/.test(t))||(guild&&late);
   return make('常設委員會與公會本帳分開看','商業會常設內部委員會不另編預決算，由商業會統收統支。'+(held?' 公會本帳大會來不及，照原程序先報主管機關，再提大會追認。':''),[internal,...(held?[main]:[])],{guildLate:held});
 }
 if(!spend)return null;
 if(chamber&&guild&&late)return make('公會本帳和縣商業會事業帳要分開','公會本帳年終後三個月內編，大會來不及先報、後追認；縣商業會事業要另立會計，並分報兩類機關。',[main,enterprise('縣商業會'),budget],{guildLate:true});
 if(chamber&&guild&&explicitGuild)return make('兩個團體的興辦事業各自分帳','兩邊都不能把依法興辦的事業併入本帳；各自分報團體主管機關和該事業的目的事業主管機關。',[enterprise('商業同業公會'),enterprise('縣商業會'),budget],null);
 if(chamber&&!guild)return make('縣商業會興辦事業另立會計','依法興辦的事業不得併入本帳，備查須分報兩類機關。',[enterprise('縣商業會'),budget],null);
 if(explicitGuild&&!chamber)return make('商業同業公會興辦事業不可併帳','不能併帳，也不能只報縣府一次；分報團體主管機關和該事業的目的事業主管機關。',[enterprise('商業同業公會'),budget],null);
 if(guild&&/事業.*帳|預決算.*機關/.test(t))return make('先分開事業帳，再確認是哪一類公會','如果是商業同業公會依法另辦事業，不能併帳，也不能只報一個機關；如果不是，請補充立案團體類型。',[enterprise('商業同業公會')],null);
 return null;
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedCommercialSeparateBooks=route;
})(typeof window!=='undefined'?window:null);
