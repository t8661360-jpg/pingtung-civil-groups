(function(root){
'use strict';
const N='[0-9零〇一二兩三四五六七八九十]+';
const units='(?:位|名|個|人|席)';
const nv=s=>{
 if(/^\d+$/.test(s))return Number(s);
 const v={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 if(/^[一二兩三四五六七八九]?十[一二三四五六七八九]?$/.test(s)){const [a,b]=s.split('十');return 10*(v[a]??1)+(v[b]??0);}
 return v[s]??null;
};
const capture=(t,s)=>{const m=t.match(new RegExp(s));return m?nv(m[1]):null;};
function route(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>375)return null;
 const reset=/^(?:換題|另問|換一題|新問題|改問)[,，:：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const k=t.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:協會的理監事聯席會|協會的聯席會|一般協會|協會|信用合作社)(?=$|[,，。;；:：]|而是)/g,'');
 if(/信用合作社|信合社|儲蓄互助社|保險合作社|協會|公會|工會|社員(?:代表)?大會.{0,9}(?:召開|成會|出席|表決)|股東會/.test(k))return null;
 const named=/合作社|合作社法/.test(k)&&/社務會/.test(k);
 const follow=!!prior&&/^(?:補充|那|如果|更正)/.test(k)&&k.length<140&&!/理事會|監事會|社員大會|補助|選舉/.test(k)&&/出席|同意|贊成|除名|開會|流會|平票|可不可以/.test(k);
 if(!named&&!follow)return null;
 const scope=/出席|出缺席|成會|到場|實到|開(?:得)?成|開會|可以開嗎|表決|同意|贊成|平票|通過|夠嗎|流會|門檻|幾票|多少票/.test(k);
 if(!scope)return null;
 const isExpel=/社員.{0,6}除名|除名案|除名.{0,18}(?:送達|通知)/.test(k)&&!/不是除名|不問除名/.test(k);
 const pair=k.match(new RegExp('('+N+')'+units+'(?:[、，,])?(?:實到|只到|到|來了?|出席)('+N+')'+units+'?'));
 const x=pair?nv(pair[1]):null, y=pair?nv(pair[2]):null;
 let total=capture(k,'(?:在任合計|在任(?:共|有)?|總共(?:是|有)?|總數(?:是|有)?|一共(?:有)?|應到(?:共|有)?|全體(?:共|有)?|應出席(?:共|有)?)('+N+')'+units+'?')??x;
 let present=capture(k,'(?:實到|共到|到場(?:有)?|實際出席(?:有)?|出席(?:有)?)('+N+')'+units+'?')??y;
 const directors=capture(k,'理事(?:實際)?(?:到|來了?|出席)('+N+')'+units+'?'),supervisors=capture(k,'監事(?:實際)?(?:到|來了?|出席)('+N+')'+units+'?');
 if(directors!==null&&supervisors!==null)present=directors+supervisors;
 const yes=capture(k,'('+N+')(?:(?:人|位|名|票)(?:都|均)?)(?:同意|贊成)')??capture(k,'(?:同意|贊成)(?:的有|有|票為)?('+N+')(?:人|票)');
 if(follow&&total===null)total=prior.total??null;
 if(follow&&present===null&&total===prior.total)present=prior.present??null;
 const coherent=Number.isSafeInteger(total)&&Number.isSafeInteger(present)&&total>0&&total<=500&&present>=0&&present<=total;
 let summary='普通合作社的社務會，出席看全體理事加監事的三分之二，不像協會聯席會那樣各組分開算。普通議案看實到人員過半數，平票不通過。';
 if(isExpel)summary="普通合作社的社務會，先看全體理監事加總是否有三分之二出席；社員除名另須出席理監事四分之三以上同意。";
 if(coherent){
  const min=Math.ceil(2*total/3),need=isExpel?Math.ceil(3*present/4):Math.floor(present/2)+1;
  summary='全體'+total+'人，至少要'+min+'人出席；實到'+present+'人，'+(present>=min?'已達成會門檻。':'未達成會門檻，不可作決議，即使到場者全同意也不行。');
  if(present>=min) summary+=(isExpel?'社員除名案':'普通議案')+'至少要'+need+'人同意。'+(yes!==null&&yes<=present?'您說有'+yes+'人同意，'+(yes>=need?'人數達門檻，仍須確認議案與程序。':'未達門檻，不能算通過。'):'');
 }
 const steps=[['分開算出席門檻與同意門檻','依合作社法第52條，全體理事和監事加總，達三分之二才能開會；一般議案再以實到理監事計算過半數同意。三比三不通過，主席沒有當然多一票。這不是社員大會、單獨理事會或監事會的門檻。']];
 if(isExpel)steps.push(['社員除名另有特別門檻與通知','依第28條，除名原因各依章程；須在合法成會的社務會，由出席理事及監事四分之三以上同意，以書面通知被除名社員，並向社員大會報告；未達不能當作除名成立。']);
 const shareDebt=/(?:股金|社股).{0,14}(?:抵銷|抵扣|沖抵|貨款|債務)|(?:貨款|債務).{0,14}(?:股金|社股)/.test(k);
 if(shareDebt)steps.push(['股金不能直接抵貨款','依合作社法第18條，不能直接拿已繳社股金額抵社員欠合作社或其他社員的債務；也不能拿對合作社或其他社員的債權抵未繳社股。是否已有獨立且到期的返還請求，與直接拿股金抵債是兩件事，需另外確認。']);
 if(!coherent)steps.push(['要算這次結果，請確認人數','全體在任理事、監事合計幾人？實際出席合計幾人？若知道同意票數，也可一起提供。不把旁聽、列席或不具資格者計入。']);
 return {direct:true,category:'普通合作社｜社務會出席與表決',title:'合作社社務會：出席要達三分之二，表決另算',summary,steps,refs:[{title:shareDebt?'合作社法第18、28、52條':'合作社法第28、52條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'}],coopCouncilQuorumContext:{total:coherent?total:null,present:coherent?present:null},questionState:{focus:'compound'}};
}
root.verifiedCoopCouncilQuorum=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});
