const t=require('node:test'),a=require('node:assert/strict'),f=require('./charitable-fundraising-closeout').verifiedStageCorrection;
const one='我們協會有核准的公益勸募，活動期滿了但原核定的使用計畫明年才做完，要先報哪件事、三十天從哪天算？';
const two='不是活動做完喔，只是募款到期，使用計畫還沒執行完。這時可不可以繼續向外募集、先報主管機關還是先公告、公告內容有哪些？';
const three='更正，現在是使用計畫也執行完了，捐款還有結餘。執行成果幾天報，剩的錢可改用在別的公益用途嗎、要幾時提跟送哪裡、可以先支付再補件嗎？';
t('still executing plan after collection expired, then actually finished with surplus',()=>{
 let x=f(one);a.match(x.summary,/停止對外募集.*翌日起30日內/);
 x=f(two,x.fundCloseoutContext);a.match(x.summary,/停止對外募集.*公告捐贈資料/);
 x=f(three,x.fundCloseoutContext);a.match(x.summary,/完竣後30日.*剩餘款不能先支付.*三個月.*同類目的.*同意後才動支/);
});
t('do not inherit on a new topic or guess when the permitted plan is not known',()=>{
 a.equal(f(three),null);a.equal(f(three.replace('更正','換題'),{trackedStage:true}),null);
 a.equal(f(one.replace('有核准的','尚未申請的')),null);a.equal(f(three+'不是公益勸募，是縣府補助。',{trackedStage:true}),null);
});
