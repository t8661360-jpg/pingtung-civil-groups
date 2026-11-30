(function(root){
'use strict';
const A25={title:'人民團體選舉罷免辦法第4、6、8、10、11、25、26條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'};
const C={title:'合作社選舉罷免辦法第19、21、29、31、37條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'};
const countWord='[0-9一二兩三四五六七八九十]+';
const figure=w=>{
 if(/^[0-9]+$/.test(w))return Number(w);
 const p={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 if(w==='十')return 10;
 if(/^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/.test(w)){const [a,b]=w.split('十');return (p[a]||1)*10+(p[b]||0);}
 return p[w]||0;
};
function route(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>430)return null;
 const reset=/^(?:換題|換一題|換個問題|另問|跟上題無關)[,:，：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const follow=!!prior&&/^(?:補充|更正|那|所以|如果)/.test(t);
 t=t.replace(/(?:不是|不問|並非)(?:普通|一般)?(?:社區發展協會|協會|社會團體|合作社|信用合作社)(?=$|[,，。;；]|而是)/g,'');
 if(/信用合作社|信合社|公會|工會|農會|漁會|政黨|選委會|立委|選市長|選縣長|選鄉長|公寓大廈|管委會|股東|學校/.test(t))return null;
 const isCoop=/合作社|社員(?:代表)?大會/.test(t),assoc=/協會|社會團體|人民團體/.test(t);
 if(isCoop&&assoc)return null;
 const org=isCoop?'coop':assoc?'assoc':follow?prior.org:'';
 if(!org)return null;
 const elections=/選舉票|選票|票匭|票箱|選舉|改選|選(?:理監事|理事|監事)|連記|圈選/.test(t)||follow;
 const make=(title,summary,steps)=>({direct:true,category:org==='coop'?'普通合作社｜投票與選票':'一般協會｜選票有效性與程序',title,summary,steps,refs:org==='coop'?[C]:[A25],ballotValidityContext:{org},questionState:{focus:'compound'}});
 if(!elections)return null;
 if(org==='coop'&&/(?:無|沒有|沒|漏|缺|未).{0,4}(?:蓋|用)?(?:圖記|社章|合作社章)|監票(?:員|人).{0,9}(?:簽名|簽章)|選票.{0,6}能否補章/.test(t))return make(
  '普通合作社：監票員簽名不當然代替圖記與法定簽章',
  '您問的是普通合作社，不套一般協會的選票規則。通常要有合作社圖記和監事會推派監事的簽章。只有法定特殊情形，依程序由出席過半數同意選出一人，和會議主席共同簽章；兩位監票員簽名並不能直接補足。',
  [['投票前先依第19條確認票面','創立會另用籌備會戳記及召集人簽章。不要事後擅自在已投的票上補章；先保留原票，由主持人及選務人員依規定處理爭議。'],['已對結果有疑問，留管理紀錄','按第29條包封留存原票。依第37條，出席的選舉人或被選舉人向主席當場提出異議；未出席者會議後三日內書面向主管機關提出（郵寄以郵戳為準），勿以個人力量自行拆封或改票。']]);
 if(org!=='assoc')return null;
 const cap=t.match(new RegExp('(?:應選(?:出)?|最多(?:可)?(?:圈|勾|填|選)|限(?:圈|勾|填|選))('+countWord+')(?:個|人|位|名|席|格)'));
 const marks=t.match(new RegExp('(?:勾|圈|填)(?:了|選了?|寫了?)?('+countWord+')(?:個|人|位|名|格)'));
 const actualMarks=t.replace(/(?:不是|並非|並未|沒有)(?:多(?:圈|勾|填)|超(?:圈|選))(?=$|[,，。?？；;])/g,'');
 const explicitOver=/多(?:圈|勾|填)|(?:超出|超過|超選|超圈).{0,8}(?:名額|上限|連記|一票|額數)|比.{0,8}(?:應選|名額|上限).{0,4}多|只扣超/.test(actualMarks);
 const tooFew=/少(?:圈|勾|填)|沒圈滿|沒有圈滿|未圈滿/.test(t);
 const repeated=/同一(?:位|個)?(?:人|候選人|名字).{0,9}(?:兩次|二次|重複)/.test(t);
 const over=explicitOver||!!(cap&&marks&&figure(marks[1])>figure(cap[1]));
 if(!repeated&&(over||tooFew))return make(
  over?'超過應選或連記上限，整張選票無效':'少圈不一定無效；完全空白才另算',
  over?'依一般人民團體的選罷辦法第10條：超過該次適用的應選名額或連記上限，整張票無效，不是只扣多圈那一票。少圈但至少一個清楚有效的選擇，且沒有其他無效事由，不單因少圈而無效；完全空白則是無效票。':'只有少圈、且至少有一個清楚有效的選擇，沒有其他無效事由，就不單因少圈而無效。完全空白則屬無效票；是否還有其他瑕疵依第10條核對。',
  [['先核對當場依法採用哪個額數','如採無記名限制連記，須符合第4條的程序與限制；以合法公告的應選名額或當場適用的連記額數判斷。若是同一人重複填寫而不是圈超出名額的不同人，另核第11條，不宜只數筆跡。'],['超圈不適用部分無效的例外','第10條第2項的部分無效是第一項第4至7款符合部分性質時，由主席與全體監票員當場認定的規則，不是第2款超圈。把爭議及有效、無效票數留在選務紀錄。']]);
 if(/選票|選舉票|票面/.test(t)&&/(?:蓋錯|印錯|寫錯|弄錯|錯印).{0,9}(?:職稱|屆次|日期|團體名稱)|(?:職稱|屆次|票面日期|團體名稱).{0,9}(?:蓋錯|印錯|寫錯|弄錯)/.test(t))return make(
  '協會選票職稱或屆次有誤：投票前更正，投票後先保全',
  '選票依第6條應載明團體名稱、選舉屆次、職稱與日期。未投票時先暫停發錯票，由會議主席及選務人員核對、換發正確的票並記錄；已投票或已開票，不自行補章、塗改或抽換原票。',
  [['看發票、投票與開票進度','保留原票面、印製票數、發票和收回的紀錄、會議說明與異議，讓主持人及選務人員按第8條及適用規則判斷。沒有充分資料，不逕判全部票或整場選舉無效。'],['保存票封並依正式管道提出異議','開票結果宣布後依第26條包封選票，不在單張票補寫；有出席的會員代表或會員，就程序瑕疵可當場提出，或自結果宣布日起十五日內書面向團體提出，團體收件後十五日內應查明並書面回覆。']]);
 return null;
}
root.verifiedBallotValidity=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});
