const assert=require('node:assert/strict');
const {priorityAnswer:a}=require('./closeout-priority-answers.js');
for(const q of ['協會用補助款的收支報表怎麼填？','屏東縣政府的補助收支報表怎麼填？','實際支用明細表要怎麼寫？公所補助的。']){
 const r=a(q);assert.match(r?.title??'',/補助案填該案實支/);assert.match(JSON.stringify(r),/不得重複請領/);
}
assert.match(JSON.stringify(a('我們協會的屏東縣府補助收支報表怎麼填？')),/家庭教育中心/);
assert.deepEqual(a('協會用補助款的收支報表怎麼填？').refs,[]);
for(const q of ['商業同業公會是要加入屏東縣商業會還是工業會？','本縣商業同業公會到底該加本縣商業會或工業會？','我們商業同業公會該加入工業會還是屏東縣商業會？']){
 assert.match(a(q)?.summary??'',/應加入屏東縣商業會/);
}
for(const q of ['我們工業同業公會要加入屏東縣商業會還是工業會？','我們公司要加入商業同業公會、屏東縣商業會還是工業會？','全國商業同業公會應加入屏東縣商業會還是工業會？','這張不是補助的，協會收支報表怎麼填？','協會補助收支報表怎麼填？年度決算一起如何報？'])assert.equal(a(q),null,q);

{
 const assert=require('node:assert/strict');
 const {priorityAnswer:answer}=require('./closeout-priority-answers.js');
 const data=q=>JSON.stringify(answer(q));
 const salary=data('協會收到法院扣押理事長（或工作人員）個人薪水的公文，要照辦嗎');
 for(const needle of [/10日內/,/不等於提出書狀/,/不要自行把錢匯給債權人/,/三分之一上限/])assert.match(salary,needle);
 assert.match(data('新成立的協會第一年沒有會員大會決議的預算，可以先花錢嗎'),/提成立大會審議/);
 assert.match(data('補助款還沒核銷理事長就換人了，誰負責核銷'),/受補助團體接續辦理/);
 for(const q of ['協會還沒收到法院扣押薪水的命令，要怎麼辦？','合作社新成立第一年沒預算，可以花錢嗎？','公會理事長換人，補助還沒核銷誰簽？'])assert.equal(answer(q),null,q);
}
assert.equal(a('新成立協會的預算已經會員大會通過，還沒核備，可以先花錢嗎？'),null);
assert.equal(a('沒有換人，理事長補助案還沒核銷，誰負責？'),null);
for(const [q,s] of [
 ['協會的會員代表一定要是會員本人嗎，可以由會員的員工擔任嗎',/正式推派文件/],
 ['會員資格被理事會否決，他要向誰申訴，多久內要提',/沒有適用所有一般協會的固定申訴天數/],
 ['理事長兒子可以借協會財產嗎',/不能因親屬關係自行放行/]
])assert.match(a(q)?.summary??'',s,q);
for(const q of ['商業公會的會員代表可由會員的員工擔任嗎？','合作社社員資格被理事會否決，多久內申訴？','理事長兒子可向協會借款嗎？'])assert.equal(a(q),null,q);
for(const q of ['協會辦活動時理事長開車撞傷人，協會要不要賠','我們協會辦活動，理事長開車出了車禍，協會也得賠嗎？']){
 const result=a(q);assert.match(result?.summary??'',/執行職務.+已登記/);assert.match(JSON.stringify(result),/flno=191-2/);
}
assert.match(a('協會的圖記蓋錯在契約上，契約有效嗎，理事長要負責嗎')?.title??'',/不等於契約一定無效/);
for(const q of ['合作社辦活動理事長開車撞傷人，要不要賠？','協會圖記蓋錯在契約上還想問改選期限','協會圖記不是蓋錯，契約有效嗎？'])assert.equal(a(q),null,q);
for(const q of ['社區發展協會想跟商業公會一起辦年終晚會，經費可以由公會出嗎','社區發展協會跟別的協會合辦敬老餐會，經費可以由對方出嗎','我們社區協會和另一個協會一起辦敬老餐會，餐費全由對方直接付店家可以嗎？']){
 const d=JSON.stringify(a(q));for(const x of [/負擔部分或全部/,/同一筆費用不能重複報支/,/不把.{0,15}對價的款項當成無償捐款/])assert.match(d,x,q);
 assert.equal(d.includes('D0050106'),q.includes('商業公會'));
}
for(const q of ['社區發展協會不是合辦活動，商業公會經費可以出嗎？','社區發展協會跟商業公會一起辦活動，經費可以由對方出嗎？還想問票數。'])assert.equal(a(q),null,q);
const neighborNoise=a('我家旁邊的協會常常在晚上唱卡拉OK很吵');
assert.match(neighborNoise?.summary??'',/警察機關處理/);
assert.match(JSON.stringify(neighborNoise),/0800-066-666/);
for(const q of ['社區發展協會辦活動要不要向村里辦公處報備，活動中心怎麼借用','我們社區協會要借活動中心辦課，要先跟村里辦公處報備嗎？']){
 const r=a(q);assert.match(r?.summary??'',/不能一律要求先向村里辦公處報備/);assert.match(JSON.stringify(r),/不要把借用同意寫成已獲活動許可/);
}
for(const q of ['協會想租借卡拉OK設備，怎麼辦？','社區協會不是要借活動中心，想報備改選。'])assert.equal(a(q),null,q);
assert.match(JSON.stringify(a('社區發展協會辦活動要不要向村里辦公處報備，活動中心怎麼借用')),/flno=20/);
for(const q of ['會員大會可以由理事長一個人主持到底嗎，臨時動議誰可以提','我們協會開會員大會，理事長能一路當主席嗎？普通會員能不能提出臨時動議？']){const r=a(q);assert.match(r?.summary??'',/有提案權的出席會員或會員代表/);assert.match(JSON.stringify(r),/不優先於法律/);}
const medical=a('醫師公會與護理師公會的會員資格審核、退會要不要理事會同意');
assert.match(medical?.summary??'',/都不得拒絕符合會員資格者入會/);
assert.match(JSON.stringify(medical),/沒有一律須經理事會同意/);
assert.ok(medical.refs.some(x=>x.source.endsWith('L0020166&flno=10')));
for(const q of ['合作社會員大會理事長主持到底嗎，臨時動議怎麼提？','協會會員大會理事長主持，臨時動議修章怎麼提？','商業公會會員資格審核、退會要不要理事會同意？'])assert.equal(a(q),null,q);
const pendingSeal=a('理事長任期屆滿、新理事長還沒選出來，公會的印鑑誰能動');
assert.match(pendingSeal?.title??'',/保管印章不等於有權用印/);
assert.ok(!JSON.stringify(pendingSeal).includes('D0050106'));
assert.match(JSON.stringify(a('我們商業同業公會理事長任期到了，新理事長還沒選出來，誰能用銀行印鑑？')),/D0050106&flno=26/);
assert.match(a('自由職業公會的會員搬到外縣市，要轉會到當地公會嗎，會費還要繳嗎')?.summary??'',/執業地有沒有變更/);
assert.equal(a('醫師公會會員搬到外縣市，要轉會嗎？'),null);
const multiChair=a('自由職業團體（醫師、律師、會計師公會等）的理事長要不要先是會員代表，還是直接選');
assert.match(JSON.stringify(multiChair),/全體個人會員以通訊投票直接選出/);
assert.ok(multiChair.refs.some(x=>x.source.endsWith('G0400067&flno=55')));
assert.match(a('醫師公會理事長是會員代表大會直接選，還是理事互選？')?.summary??'',/未設常務理事的，由理事互選/);
assert.match(a('簽到可以寫英文名字嗎')?.summary??'',/對上正式名冊/);
for(const q of ['投票簽到可以寫英文名字嗎？','護照申請報到英文名字可以嗎？','商業公會理事長可以由會員代表大會直選嗎？'])assert.equal(a(q),null,q);
for(const q of ['合作社的社員可以用勞務代替股金嗎','我是勞動合作社社員，可以拿還沒領到的工資抵社股嗎？']){const r=a(q);assert.match(r?.summary??'',/不能把應領而未領的工資/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050112&flno=18')));}
assert.match(a('協會辦活動想請樂團，有沒有推薦的')?.summary??'',/不替單位背書或媒合/);
for(const q of ['信用合作社社員的工資可以抵股金嗎？','協會辦活動請樂團可以核銷嗎？','合作社的社員退社，工資和社股怎麼退還？'])assert.equal(a(q),null,q);
for(const q of ['協會跟同名的基金會可以共用帳戶跟會計嗎','基金會跟協會用同一個銀行帳戶可以嗎？']){
 const r=a(q);assert.match(r?.title??'',/帳戶、帳簿和財報也要分開/);assert.ok(r.refs.some(x=>x.source.endsWith('I0020030&flno=19')));
}
for(const q of ['志工的交通費可以用補助款付嗎，志工保險費也可以嗎','我們的志工車資跟意外險能用補助案核銷嗎？']){
 const r=a(q);assert.match(r?.summary??'',/分別查該案的核定函/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050131&flno=16')));
}
for(const q of ['理事長連任過一次，隔一屆可以再選嗎','協會理事長連做兩屆，換人一屆可以回鍋嗎？']){
 const r=a(q);assert.match(r?.summary??'',/不是終身只能當兩屆/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050091&flno=20')));
}
for(const q of ['商業同業公會理事長連任過一次，隔一屆可以再選嗎','我們的理事長只是找人代理，能算隔一屆再選嗎','志工交通費補助每人多少？','不是基金會，協會跟分會可以共用帳戶嗎？'])assert.equal(a(q),null,q);
for(const q of ['社區發展協會可以辦進香旅遊跟居民收費嗎','社區協會要揪團去進香，可以跟報名的居民收團費嗎？']){
 const r=a(q);assert.match(r?.summary??'',/合法旅行社/);assert.match(JSON.stringify(r),/只明定各項福利服務活動/);assert.ok(r.refs.some(x=>x.source.endsWith('K0110001&flno=27')));
}
for(const q of ['社區發展協會可以接受政黨捐款嗎，要不要報縣府','地方黨部說要捐給社區協會，可以收嗎？']){
 const r=a(q);assert.match(r?.summary??'',/不能只憑/);assert.match(JSON.stringify(r),/別把這個5個月期限套到所有協會/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050138&flno=6')));
}
for(const q of ['社區發展協會可以辦進香旅遊用補助核銷嗎？','社區協會可以捐給政黨嗎？','社區協會不是問進香，居民清潔費能收嗎？','商業同業公會可以接受政黨捐助嗎？'])assert.equal(a(q),null,q);
for(const q of ['監事全部辭職了，還沒補選前協會的財務由誰審','協會監事辭光了，決算要給誰審？']){
 const r=a(q);assert.match(r?.summary??'',/不能代監事會審核/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050091&flno=34')));
}
for(const q of ['會費收據可以手寫嗎、要蓋哪一顆章','協會會費收據可以用手寫的嗎，要不要蓋協會的章']){
 const r=a(q);assert.match(r?.summary??'',/沒有指定/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050097&flno=17')));
}
for(const q of ['補助款還沒核銷，協會就被廢止立案了，錢要繳回嗎','協會被廢止許可了，補助案還沒結報，要還錢嗎？']){
 const r=a(q);assert.match(r?.summary??'',/補助經費餘額應繳回/);assert.match(JSON.stringify(r),/已支出的部分能否核銷/);
}
assert.match(a('社區發展協會辦旅遊可不可以向居民收費')?.summary??'',/合法旅行社/);
for(const q of ['商業同業公會的會費收據可以手寫嗎？','合作社監事全部辭職，誰審決算？','協會被廢止了，會費要不要全退？','會員大會剛通過決算，監事沒辭職，財務誰審？','社區協會辦旅遊的補助款怎麼核銷？'])assert.equal(a(q),null,q);
for(const q of ['理事長不肯蓋章，協會存款領不出來怎麼辦','我們協會理事長拒絕用印，還能提款嗎？']){
 const r=a(q);assert.match(r?.summary??'',/並不因此出缺/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050097&flno=17')));
}
for(const q of ['理事長辭職、新理事長還沒選出來前，協會的錢可以先用原印鑑領嗎','協會理事長已辭任出缺，尚未改選，可以拿舊印鑑提款嗎？']){
 const r=a(q);assert.match(r?.summary??'',/舊印鑑.{0,26}不代表前任還有權代表/);assert.ok(r.refs.some(x=>x.source.endsWith('D0050093&flno=27')));
}
assert.match(a('社區發展協會用補助款買的冷氣，可以裝在理事長家嗎')?.summary??'',/先把登記/);
for(const q of ['合作社理事長拒絕用印，協會銀行帳戶可以提款嗎？','協會理事長沒辭職只是請假，銀行提款可用原印鑑嗎？','社區協會不是補助買的冷氣，可以裝理事長家嗎？'])assert.equal(a(q),null,q);
for(const q of [
 '志工服務受傷、協會沒保險，補助款可以拿來付醫藥費嗎',
 '志工做服務摔倒了，沒保險，能用補助經費付看醫生的錢嗎？',
 '預算只列志工保險費，服務中志工受傷的醫療費可以用這筆補助款核銷嗎？'
]){
 const r=a(q);assert.match(r?.title??'',/先就醫.*不能逕用補助款/);
 for(const x of [/保費和事故後的醫藥費是兩種支出/,/核定函/,/原補助機關/,/D0050131&flno=16/])assert.match(JSON.stringify(r),x,q);
}
for(const q of ['志工沒有受傷，志工的醫療費可以用補助款嗎？','有人受傷但不是志工，醫藥費可以核銷補助款嗎？','志工服務受傷，醫藥費可以用補助款嗎？另問監事選舉。'])
 assert.doesNotMatch(a(q)?.category??'',/受傷與補助核銷/,q);
{
 const {priorityCompound}=require('./verified-mixed-questions.js');
 for(const q of ['股金的利息有上限嗎？一般合作社清算結束多久內呈報清算報告？','一般合作社完成清算幾天內要報主管機關？社股的年息最高多少？']){
  const r=priorityCompound(q);
  assert.equal(r?.questionState?.focus,'cross-mixed');
  assert.equal(r.steps.length,2);
  for(const x of [/20日內造具報告書/,/分送各社員/,/不得超過百分之十/,/沒有結餘就不能發息/])assert.match(JSON.stringify(r.steps),x);
 }
 for(const q of ['銀行存款利息有上限嗎？合作社清算報告多久要送？','信用合作社清算報告多久要送？股息上限？','合作社清算報告多久要送？股息上限？怎麼報稅？','合作社完成清算多久要報主管機關？'])
  assert.notEqual(priorityCompound(q)?.title,'合作社清算報告與股息上限，分開看');
 const insurance='志工參加協會活動受傷，保險費可以用補助款支付嗎';
 for(const q of [insurance,'志工在活動跌倒了，想補辦意外險，補助經費可以拿來付保費嗎？']){
  const r=a(q);for(const x of [/事故當時有無有效/,/不能靠事後投保補回這次/,/不能冒列保費/,/原補助機關/])assert.match(JSON.stringify(r),x,q);
 }
 assert.doesNotMatch(a('協會志工交通費與意外保險費，可以用補助款核銷嗎？')?.category??'',/事故後/);
 const donation=JSON.stringify(a('社區發展協會可以接受政黨捐款嗎，要開收據嗎'));
 for(const x of [/開正式收據並留存根/,/不能只憑/,/先不要收或動支/])assert.match(donation,x);
}

{
 const {priorityCompound:answer}=require('./verified-mixed-questions.js');
 const forward='銀行存款利息有上限嗎？合作社清算報告多久要送？';
 const reverse='一般合作社清算報告幾天要送？銀行定存利率最高多少？';
 const oral='錢存在銀行，利息會封頂嗎？合作社的清算報告要幾時送？';
 for(const q of [forward,reverse,oral]){
  const {steps,refs,questionState}=answer(q),text=JSON.stringify(steps);
  assert.match(text,/銀行存款不是合作社社股/);
  assert.match(text,/銀行的牌告及該存款產品條款/);
  assert.match(text,/清算事務終了後.*20日內.*主管機關.*各社員.*法院/);
  assert.doesNotMatch(text,/百分之十|10%/);
  assert.deepEqual(refs.map(r=>r.title),['銀行法第41條','合作社法第65條']);
  assert.equal(questionState.focus,'cross-mixed');
 }
 assert.equal(answer(reverse).steps[0][0],'清算終結報告');
 const combos=[
  ['銀行存款利息有上限嗎？信用合作社清算報告多久要送？',/信用合作社清算報告/,/先向該案主管機關確認/],
  ['銀行存款利息有上限嗎？合作社股金利息上限？',/一般合作社股息/,/社股年息不得超過百分之十/],
  ['不是股金，是銀行存款利息有上限嗎？合作社清算報告多久要送？',/合作社清算報告/,/20日內/]
 ];
 for (const [q,title,body] of combos){
  const r=answer(q);assert.match(r.title,title);
  assert.match(r.steps[0][1],/銀行存款不是合作社社股/);
  assert.doesNotMatch(r.steps[0][1],/百分之十|10%/);
  assert.match(r.steps[1][1],body);
 }
 for(const q of [
  '銀行貸款利率有上限嗎？合作社清算報告多久要送？',
  '股份有限公司股息有上限嗎？合作社清算報告多久要送？',
  '銀行存款利息有上限嗎？合作社清算報告多久要送？入社費怎麼處理？',
  '銀行跟合作社的存款利息有上限嗎？合作社清算報告多久要送？'
 ])assert.doesNotMatch(answer(q)?.title??'',/銀行存款利率與合作社清算報告/);
}

{
 const {priorityCompound:answer}=require('./verified-mixed-questions.js');
 for(const q of ['社區發展協會的理事長可以同時當工會理事長嗎','工會理事長能不能兼任社區發展協會理事長？']){
  const r=answer(q),t=JSON.stringify(r);
  assert.match(t,/不會觸發工會法第19條/);
  assert.match(t,/工會理事長應具理事身分/);
  assert.match(t,/工會會員參加工業團體或商業團體者/);
 }
 for(const q of ['社區發展協會理事長可以兼任商業同業公會理事長嗎？','社區發展協會理事長可以同時當工會理事長嗎？要報備嗎？','工業團體理事長可以同時當工會理事長嗎？']){
  assert.doesNotMatch(answer(q)?.title??'',/社區發展協會理事長能否兼任工會理事長/);
 }
}

{
 for (const q of ['請問醫師公會跟護理師公會是同一種公會嗎，會員資格誰審核，退會要不要理事會同意','護理師護士公會跟醫師公會，誰審查入會？退會要理事會同意嗎？']) {
  const out=a(q); const t=JSON.stringify(out);
  for(const need of [/不是同一個公會/,/該公會依專法和章程核對會員資格/,/衛生主管機關辦理/,/沒有一律須經理事會同意/,/醫師法第39條和護理人員法第53條/])assert.match(t,need);
 }
 for(const q of ['護理師公會入會誰審查？','醫師公會跟護理人員公會入會誰審核？還想問會費','醫師公會跟護理人員公會退會要不要理事會同意？我是問全國聯合會。']){
  assert.doesNotMatch(a(q)?.title??'',/醫師與護理人員是不同公會/);
 }
}

{
 for (const q of ['要退會了還要等多久','我想退會，還要等幾天才生效？','一般協會退會什麼時候生效？']){
  const r=a(q);assert.match(r?.title??'',/退會多久生效/);
  assert.match(JSON.stringify(r),/民法第54條.*預告期間不得超過六個月/);
 }
 for (const q of ['工會要退會了還要等多久','商業同業公會退會多久生效','要退會了還要等多久，要退會費嗎？','理事長要退會了還要等多久']){
  assert.doesNotMatch(a(q)?.title??'',/退會多久生效/);
 }
 for (const q of ['商業同業公會會員退會後再入會，會員代表資格要重新算嗎？','我們公司正式退出商業同業公會不久，退會後又加入，原先代表資格怎麼算？']){
  const r=a(q);assert.match(r?.title??'',/再入會先確認會籍/);
  assert.match(JSON.stringify(r),/可以指派原人.*符合現在的資格/);
  assert.match(JSON.stringify(r),/沒有查到一律須等固定天數/);
 }
 for (const q of ['工業同業公會退會後再入會，會員代表資格要重新算嗎？','商業同業公會沒有退會，重新又加入，會員代表資格要重算嗎？','商業同業公會會員停權、退會後再入會，會員代表資格怎麼算？']){
  assert.doesNotMatch(a(q)?.title??'',/再入會先確認會籍/);
 }
}

{
 for (const q of ['協會可以幫理事長的貸款做擔保嗎','協會能不能替理事借款作保？','協會可以當會員借錢的保證人嗎？','協會可以為廠商的貸款提供擔保嗎？']){
  const r=a(q);assert.match(r?.title??'',/協會替他人作保/);
  assert.match(JSON.stringify(r),/民法第739條.*不履行.*代負履行責任/);
  assert.match(JSON.stringify(r),/揭露利益衝突/);
 }
 for (const q of ['協會可以跟銀行借款嗎？','協會自己借錢，理事長可以當保證人嗎？','不是要作保，協會可以借款嗎？','合作社可以替理事長貸款作保嗎？','協會幫理事長貸款作保可以嗎？另外可不可以賣會館？']){
  assert.doesNotMatch(a(q)?.title??'',/協會替他人作保/);
 }
}

for(const q of ['選舉票發完了不夠，可以臨時影印選票嗎','協會改選選票印不夠，可以臨時補印嗎？','協會紙本選票不夠了，可以影印幾張嗎？']){
 const r=a(q);assert.match(r?.summary??'',/非由團體提供的選票無效/);assert.match(JSON.stringify(r),/暫停發票.*核對.*一律要蓋圖記/);assert.equal(r.refs.length,4);
}
for(const q of ['選舉時候選人可以自己當監票員嗎','協會改選時，同一位候選人可不可以當監票員？','協會要改選，自己也有參選，能監票嗎？']){
 const r=a(q);assert.match(r?.summary??'',/沒有明文規定候選人一律能或不能監票/);assert.match(JSON.stringify(r),/未參選的人監票.*不是全國一律禁止/);
}
for(const q of ['合作社選舉候選人可以自己當監票員嗎？','管委會選票不夠可不可以影印？','協會改選是否要安排監票員？','協會紙本選票不夠可以影印嗎？另外會員大會如何報備？','選舉票可以怎麼設計？','協會改選票數比領票人數多算有效嗎？'])assert.equal(a(q),null,q);
for (const q of ['商業同業公會理事長任期還沒到，公司被併購了怎麼辦','商業同業公會理事長的公司被合併消滅，還能當嗎？','商業同業公會的理事長，公司只是被收購股權、法人沒變，要退嗎？']){
 const r=a(q);assert.match(r?.summary??'',/合併消滅.*第25條.*不會因此恢復原任職位.*不能只憑併購/);assert.ok(r.refs.some(x=>x.source.includes('s=219580')));
}
for(const q of ['監事會可以自己請會計師查帳，費用協會出嗎','協會的監事會可以找會計師查帳、費用誰出？','協會監事請會計師協助財務查核可以用會費嗎？']){
 const r=a(q);assert.match(r?.summary??'',/必要時可開臨時監事會議.*沒有直接授權.*1,500萬元/);assert.match(JSON.stringify(r),/核定預算.*誰能代表協會簽約/);
}
for(const q of ['社區發展協會可以改名成一般協會嗎，會員要重新入會嗎','我們社區協會想轉型成一般社團，原會員還在嗎？','社區發展協會想改成一般社會團體、要重加入嗎？']){
 const r=a(q);assert.match(r?.summary??'',/只是同一團體改名稱.*不能因名稱改了就要求原會員重入.*不會自動變成新會會員/);assert.match(JSON.stringify(r),/現行社區發展工作要點第4點/);
}
for(const q of ['商業同業公會兩家公會合併，理事長怎麼處理？','合作社理事長的公司被併購怎麼辦？','協會決算多少要會計師簽證？','合作社監事會請會計師查帳，費用誰出？','社區發展協會想更名，怎麼修章？','社區發展協會與一般協會的章程範本有什麼不同？'])assert.equal(a(q),null,q);

for(const [q,phrases] of [["會員大會決議要報縣府，可是理事長不肯蓋章怎麼辦", ["拒絕蓋章不等於大會決議當然無效", "閉會後三十日內報備", "不要自行冒用圖記或名義"]], ["會員大會的會議紀錄寫錯了，已經報縣府了，可以更正嗎", ["是原會議紀錄申報期限", "更正筆誤不能拿來改寫", "原收件的縣府承辦"]], ["合作社的社員大會要報縣府派員列席嗎，跟協會一樣嗎", ["普通合作社社員大會，不直接套協會", "並非主管機關一定會到", "沒有查到中央通則"]], ["理監事選舉選票印錯了，可以當場重印重選嗎", ["不要自行把已投票作廢", "有沒有投票分開處理", "宣布之日起十五日內書面"]]]){ const result=JSON.stringify(a(q)); for(const p of phrases)assert.ok(result.includes(p),q+" "+p); }
for(const q of ['合作社理監事選舉選票印錯了，可以重選嗎？','協會紙本選票不夠，可以補印嗎？','會員大會的會議紀錄還沒報縣府，但寫錯了怎麼改？','協會理事長不肯蓋章銀行不能提款，怎麼辦？']){const r=a(q);assert.ok(!/紙本選票誤印|已報備的會議紀錄更正|報備用印遭拒/.test(r?.category??''),q);}

assert.ok(a('理監事選舉選票印錯了，可以當場重印重選嗎').refs.some(x=>x.source.endsWith('D0050093&flno=25')));

{
 const answer=require('./closeout-priority-answers.js').priorityAnswer;
 const chair=answer('理事長被停權了，理事會由誰召集');
 assert.match(chair.title,/團體類型.*會員權還是理事長職務/);
 assert.match(JSON.stringify(chair),/十五日內開會完畢/);
 assert.equal(answer('合作社理事長被停權，理事會由誰召集'),null);
 assert.equal(answer('理事長已被撤免，理事會由誰召集'),null);
 for(const q of ['會員大會選出來的理事，縣府可以不核備嗎','協會會員大會選完理事，縣府退回要補正，理事是不是就沒當選？']){
  const filed=answer(q);
  assert.match(filed.summary,/三十日.*不等於改選被撤銷/);
  assert.match(JSON.stringify(filed),/十五日內以書面向團體/);
  assert.ok(filed.refs.some(ref=>ref.source.endsWith('D0050093&flno=25')));
 }
 assert.equal(answer('合作社會員大會選出來的理事，縣府可以不核備嗎'),null);
}

{
 const route=require('./closeout-priority-answers.js').cooperativeFundraisingPaperwork;
 for(const q of ['要帶什麼文件','那需要準備哪些資料？','請問要附啥文件']){
  const a=route(q,'合作社可以公益勸募嗎');
  assert.match(a?.summary??'',/沒有把一般合作社列為可發起勸募的團體/);
  assert.equal(a.choices.length,1);
  assert.match(a.notes.join(),/不是這個公開勸募申請程序/);
  assert.ok(a.refs.some(x=>x.source.endsWith('D0050138&flno=5')));
 }
 for(const [q,prev] of [['要帶什麼文件',''],['補助案要附哪些資料','合作社可以公益勸募嗎'],['要帶什麼文件','公益性社團法人要怎麼申請勸募'],['要帶什麼文件','合作社不勸募只收捐贈']])assert.equal(route(q,prev),null);
}

{
 const a=require('./closeout-priority-answers.js').priorityAnswer;
 const r=a('協會收到的捐款可以轉捐給別的協會嗎，要大會同意嗎');
 assert.match(r.summary,/不是一律要另開一次會員大會/);
 assert.match(JSON.stringify(r),/不得自行移作他用/);
 assert.match(a('捐款人指定急難救助的款項，協會能轉給另一個協會用嗎')?.title??'',/先確認錢的用途/);
 assert.match(a('會員住院協會可以送慰問金嗎')?.title??'',/適用的會員照顧制度/);
 assert.match(JSON.stringify(a('理事長生病住院協會要出慰問金嗎')),/不能把慰問金當職務津貼或報酬/);
 for(const q of ['協會有核准的公益勸募，打算把募得捐款轉捐別的團體可以嗎','公會會員住院可以送慰問金嗎','理事長生病住院協會要出慰問金嗎，還想問表決門檻']) assert.equal(a(q),null);
}

for(const q of ['理事長可以用協會名義參選鄉長嗎','我們協會的會長要選鄉長，能掛協會名號登記嗎','協會理事長登記選鄉長可以只寫理事長經歷嗎','協會理事長選鄉長，競選辦公室可設在協會的場地嗎？']){
 const r=a(q);assert.match(r?.summary??'',/協會不是候選人/,q);assert.match(JSON.stringify(r),/依法設立的人民團體處所不得設為競選辦事處/);
}
for(const q of ['合作社理事長可以用協會名義參選鄉長嗎','理事長可以用協會名義參選鄉長嗎？另外想問會員大會。','理事長可以用協會名義開戶嗎','協會收到政黨捐款怎麼做帳'])assert.notEqual(a(q)?.category,'一般協會｜理事長參選公職',q);

for(const [q,r] of [
 ['協會年度預算沒通過，下半年的活動還可以辦嗎',/已開會而預算遭否決/],
 ['今年協會的預算被否決，還能繼續辦活動嗎？',/補正計畫及預算/],
 ['我們合作社想跟協會一起辦活動，經費可以一起用嗎',/不重複報支/],
 ['合作社和協會合辦講座，費用可分攤嗎？',/不能把兩邊的帳混在一起/],
 ['協會名下的車子出車禍，理事長個人要負責賠償嗎',/誰開車/],
 ['如果是開協會的公務車出了交通事故，會長要賠嗎？',/191-2/],
])assert.match(JSON.stringify(a(q)),r,q);
for(const q of ['信用合作社和協會合辦講座，費用能分攤嗎？','協會的年度預算已通過，可以辦活動嗎？','理事長開著自己的車出車禍，協會要不要賠？','協會年度預算沒通過活動還能辦嗎？另外想問開會通知。'])assert(!['一般協會｜預算未過與活動安排','合作社與協會｜合辦活動與分攤','一般協會｜協會車輛事故'].includes(a(q)?.category),q);

for(const [q,r] of [
 ['改選時候選人可以發宣傳單、請會員吃飯嗎',/跟投票或支持綁在一起/],
 ['我們協會改選，參選人能發文宣、請大家吃飯嗎？',/15日內向團體書面提異議/],
 ['監事可以擔任會員大會主席或監票員嗎',/主席、改選議程主持人與監票員/],
 ['協會要改選，監事能當會員大會主席兼監票嗎？',/候選人不要兼監自己的選舉/]
])assert.match(JSON.stringify(a(q)),r,q);
for(const q of ['合作社改選候選人可否發文宣請社員吃飯？','縣長選舉時候選人可以發傳單、請會員吃飯嗎？','工會監事可以擔任會員大會主席或監票員嗎','監事可以擔任會員大會主席或監票員嗎？另外想問出席人數。'])assert(!['一般協會｜改選宣傳與餐敘','一般協會｜監事、主持與監票'].includes(a(q)?.category),q);

{
 const {route:seats}=require('./commercial-county-board-seat-caps');
 const {associationSpokenTally:recall}=require('./association-recall-address-agenda');
 const guild='屏東縣的商業同業公會，不是縣商業會，會員代表50人，章程想訂理事23席，法定上限會不會擋？';
 assert.match(seats(guild)?.summary??'',/理事最多21席.*超過上限，不可以/);
 assert.match(seats('屏東縣商業會，不是本縣商業同業公會，會員代表50人，理事23席可以嗎？')?.summary??'',/理事最多25席.*未超過/);
 assert.match(seats('更正，屏東縣商業同業公會會員代表從50改為38，原有理事23席不變。',seats(guild).commercialCountyBoardCapsContext)?.summary??'',/理事最多19席/);
 const first='普通合作社把監事職權解除，不是理事長。全體80名社員、60個有效出席、40票同意，決議能不能當通過，遞補怎麼辦，可把另一個監事一併換掉嗎，報誰？';
 const out=recall(first);
 assert.match(out?.summary??'',/至少 41 票.*實際 40 票不足/);
 assert.match(recall('更正只改有效同意票是41張，其他人及程序都不變。對原本那位監事有什麼不同？',out.spokenRecallContext)?.summary??'',/41 票，已達兩道/);
 assert.match(recall('普通合作社社員大會解除監事職權，有效出席60人、同意40票，通過嗎？')?.summary??'',/確認全體應計社員/);
 assert.equal(recall('信用合作社社員大會解除監事職權，全體80名，出席60人、40票同意。'),null);
}

{
 const vote=require('./cooperative-charter-membership').reduction, branch=require('./commercial-chamber-join').countyActorMembership;
 const red='普通保證責任合作社計畫減少社員的保證金額，社員大會已決議，只給債權人20天提出異議，這期限合法嗎？';
 const ans=vote(red);assert.match(ans?.summary??'',/期限不夠/);assert.doesNotMatch(ans.summary,/期限內有異議/);
 assert.match(vote(red.replace('20天','二十日'))?.summary??'',/期限不夠/);
 assert.match(vote(red.replace('20天','29天'))?.summary??'',/核對通知或公告生效日與異議截止日/);
 assert.match(vote(red.replace('只給債權人20天','給債權人整整一個月'))?.summary??'',/符合最低/);
 assert.match(vote('更正，債權人期限內提出異議，現在已提供相當擔保。',ans.capitalReductionContext)?.summary??'',/不必再同時清償/);
 assert.equal(vote('信用合作社降低每股金額怎麼通知債權人？'),null);
 const claim='我們是屏東商業同業公會，不是下面的店家。不加縣商會，是縣政府處理嗎？';
 assert.match(branch(claim)?.summary??'',/商業會報請主管機關通知限期入會/);
 const mixed='縣商業同業公會本身可以選擇不進商會嗎？店家另問：已登記、確定還沒開張的公司，一個月現在就算嗎？';
 assert.match(branch(mixed)?.summary??'',/尚未起算/);
 assert.match(branch(mixed.replace('確定還沒','可能還沒'))?.summary??'',/尚待確認/);
 assert.notEqual(branch(claim.replace('縣商會','日本商會'))?.category,'商業團體｜入會主體及通知');
}

{
 const {coopIndividualProxyLimit:limit}=require('./meeting-proxy-by-organization');
 const {explicitOrdinaryVoluntaryExit:exit}=require('./cooperative-stock-exit');
 const q='普通合作社社員大會，同一個合格社員已接受一份書面委託，能再接受第二份嗎？';
 const proxy=limit(q);assert.match(proxy?.summary??'',/^不能同時代理兩位以上/);
 assert.match(limit('更正，第一份已正式撤回且不列出席，只剩一名社員書面委託，也沒有其他委託。這樣可以嗎？',proxy.meetingProxyByOrgContext)?.summary??'',/只.*一份有效書面委託/);
 for(const text of [q.replace('普通','信用'),q.replace('社員大會','理事會')])assert.equal(limit(text),null);
 assert.match(exit('一般合作社，社員不是被除名，也不是過世，是我自願想退社，現在可以辦嗎？')?.summary??'',/三個月前.*不等於今天就退社生效/);
 for(const q0 of ['信用合作社我想自願退社，可以嗎？','我們合作社的社員不是自願退社，是被除名，現在可以辦嗎？'])assert.equal(exit(q0),null);
}
