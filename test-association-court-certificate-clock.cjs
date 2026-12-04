const {test}=require('node:test'),a=require('node:assert/strict'),{certificateClock:f}=require('./association-cooperative-court-certificate');
test('§11 completion clock, not mailing or receipt, and distinct §10 filing',()=>{
 const direct=f('一般協會法院法人登記完成日12月1日、證書影本12月8日才實際收，30日內報送原主管機關從哪一個事件開始算？不用換算截止日。');
 a.match(direct.summary,/實際完成法人登記為準.*不是以收到或簽收.*30日內.*原立案主管機關/);
 a.match(f('我們協會在法院一號就辦好了，八號才拿到那一張法人紙，繳影本給原本縣府是從辦好算還是從收到那張算？').summary,/實際完成法人登記為準/);
 const dual=f('一般協會四月成立大會開完、五月縣府立案、六月法院完成法人登記，七月才收到證書影本。請分開兩個三十日、兩階段的文件，並說影本要回哪個機關。');
 a.match(dual.summary,/成立大會後30日.*法院法人登記後30日.*不從證書簽收/);
 a.match(JSON.stringify(dual.steps),/章程、會員名冊及選任職員簡歷冊/);
 const pending=f('更正，六月只是一般協會向法院遞件，登記還沒完成，也還沒收到證書。現在已開始計算那個30日嗎？');
 a.match(pending.summary,/30日期限還沒開始/);
 const coop=f('換一題：普通合作社創立會完成後，要在幾天內向哪個機關登記？不是協會法院法人登記。');
 a.match(coop.summary,/創立會後一個月內.*合作社所在地主管機關/);
 a.equal(f('已立案的一般協會，法院辦法人登記需要什麼證書？'),null);
 a.equal(f('協會社團法人發現法院證書遺失，幾天可以補發？'),null);
 a.equal(f('普通合作社年度決算，可以等半年再報嗎？'),null);
});
