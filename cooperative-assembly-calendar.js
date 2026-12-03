(function(root){
'use strict';
const ref=(label,n)=>({title:'合作社法第'+n+'條：'+label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>340)return null;
 const reset=/^(?:另案|另問|換一題|換題|新題|換個問題)/.test(raw);
 const follow=!reset&&!!prior&&/^(?:更正|補充|再問|那|如果|其實|改一下)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|社會團體)[，,；;]?(?:而是|是)?/g,'');
 if(/信用合作社|信合社|保險合作社|合作社聯合社|工會|公會|社會團體|協會/.test(t))return null;
 const isCoop=/合作社/.test(t)||follow;
 const calendar=/改期|延期|改日|改時間|改日期|提早|提前|幾天|七天|7天|通知|寄出|改到|日程|十日|10日|三日|3日|一個月/.test(t);
 const agenda=/年度|報表|會計|監事會|承認|決算|財報|十天|10天|十日|10日|書類/.test(t);
 const assembly=/社員(?:代表)?大會|(?:辦|開|召開)大會/.test(t)||follow||/合作社/.test(t)&&/大會/.test(t)&&calendar&&agenda;
 if(!isCoop||!assembly||!(calendar&&agenda||follow&&(calendar||agenda))||/合法代理人|延期改選|清算報告|社員代表大會|視訊|補選理事|違規異議|提出異議|撤銷(?:決議|大會)|程序違法|罷免/.test(t))return null;
 const negSpecial=/(?:不是|並非|不是真的|沒有另|不是要)[^，,。；;？?]{0,10}(?:新開|另開|加開|召開|開)?臨時(?:社員)?大會/.test(t);
 const explicitSpecial=!negSpecial&&/(?:另開|另辦|確實是|改成|召開|加開|這場是|依法(?:另外|另行)?召集(?:的)?|另行召集(?:的)?).{0,9}臨時(?:社員)?大會|^(?:臨時社員大會|我們的臨時社員大會)/.test(t)&&!/(?:不知道|不確定|不清楚).{0,26}(?:臨時|例行)/.test(t);
 const type=explicitSpecial?'extraordinary':negSpecial||/定期社員大會|例行社員大會|年度定期大會|一般社員大會/.test(t)?'regular':follow?prior.type:'unspecified';
 const numbers={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const shortPattern=t.match(/(?:大會|開會)(?:還有|只剩|剩|是)?([一二三四五六七八九1-9])(?:天|日)(?:後|才開|要開|開會|開|[，,。]|$)/)?.[1];
 const todaySent=/(?:今天|今日)(?:剛|才)?.{0,10}(?:送|交|給).{0,12}監事/.test(t);
 const lead=shortPattern&&todaySent?(numbers[shortPattern]||Number(shortPattern)):null;
 const late=type==='regular'&&lead!==null&&lead<10;
 const auditRef={title:'合作社監事監查規則第6條之2：審核報告送回理事會',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050122&flno=6-2'};
 const title='合作社社員大會：通知、監事審核和報備是三個期限';
 const steps=[['先把新日期通知社員','由理事會召集的社員大會，依第46條在開會7日前書面通知社員，寫清召集事由及提議事項。更改日時或地點，應以新資料更正並通知，不能只靠舊日期的通知。不要把大會改日當成免通知。'],
 ['年度報表先給監事會',type==='extraordinary'?'你說的是另行召集的臨時社員大會；第36條第一項有臨時大會例外，不能硬套年度例行大會提前10日送監事會的規定。這不表示免除第46條的7日書面通知，也不表示任何年度決算都可以跳過監事會。':(type==='regular'?'你說是例行社員大會改日，沒有改成臨時大會；':'只是把原本的大會臨時改日期，不等於召集法定的臨時社員大會。')+'年度書類至少於社員大會開會10日前送經監事會審核，再提社員大會。若變更日期，按新會期核對原有送審時間是否仍符合要求。'+(type==='unspecified'?'若確是依法另外召集的臨時社員大會，對提前10日有例外；先核會議通知載的是哪一類。':'')],
 ['會前3日：審查報告送回理事會','年度決算的監事審核報告應由全體監事連署，連同原書類至少於社員大會或社員代表大會開會3日前送還理事會。不能把這一項當成給社員的7日通知、向主管機關報備，或只憑個別監事口頭看過。'+(type==='extraordinary'?'合作社法第36條第1項的臨時會例外不等於免除監事審核；臨時會若要審年度書類，先按議程和適用監查程序確認。':'')],
 ['正式承認後一個月內報備','年度業務報告書、資產負債表、收支餘絀表、財產目錄與結餘分配或短絀分擔案，經社員大會承認後，一個月內以書面報該管主管機關備查。若原登記的主管機關是屏東縣政府，向該機關辦理；不把規定的一個月改成固定30天，也不從理事會編表日算。']];
 if(late)steps.unshift(['目前只剩'+lead+'日，年度送審不夠','社員收到通知和送監事會是兩件事。既然今天才送監事會、會議在'+lead+'日後，未達例行會前至少10日。不要靠當日補簽或先表決補足，先依法重排可滿足程序的會期，用新資訊通知社員。']);
 return {direct:true,category:'一般合作社｜社員大會與年度會計',title,summary:late?'照你說的，今天送監事會、'+lead+'日後開例行社員大會，未滿會前10日。已發的社員通知不能補送審期限。':type==='extraordinary'?'確實依法另召臨時社員大會，合作社法第36條第1項有例外，不硬套會前10日送監事會；不是單純改期，也不等於監事審核、召集通知或承認後報備都免除。':'一般合作社不要把三個期限混算：7日是理事會給社員的書面通知；例行大會的年度報表另依10日提前送監事會審核；社員大會正式承認後，一個月內書面報備。',steps,refs:[ref('地方主管機關',2),ref('年度書類、監事審核、例外及報備',36),ref('召集及七日前書面通知',46),ref('另行召開臨時社員大會',47),auditRef],questionState:{focus:'compound'},cooperativeAssemblyCalendarContext:{type},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCooperativeAssemblyCalendar=route;
})(typeof window==='object'?window:globalThis);
