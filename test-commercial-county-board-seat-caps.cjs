const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-county-board-seat-caps');
const cross='兩邊有效會員代表都55名，屏東某業的縣商業同業公會想選22位理事；屏東縣商業會想選27位理事。各有沒有超過法定名額？';
const mixed='屏東縣商業會有效會員代表55人、理事想設27、監事9，直接入會的公司行號若當上理事的有10位、監事4位是否超過？另有屏東縣的商業同業公會有效會員代表也是55人，想選理事22。';
test('county guild 21 and county commercial association 27 share a different upper limit',()=>{
 const base=route('屏東縣的商業同業公會共有有效會員代表55人，章程想訂理事22席，依商業團體法可以嗎？');a.match(base.summary,/理事最多21席.*擬設理事22席，超過/);
 const both=route(cross);a.equal(both.steps.length,2);a.match(both.steps[0][1],/理事最多21席/);a.match(both.steps[1][1],/理事最多27席.*27席，未超過/);
 const oral=route('我們是屏東同一行的商業公會，全部代表五十五個，想排二十二張理事椅子。半數沒有超過吧，這樣行嗎？');
 a.match(oral.summary,/有效會員代表55人.*擬設理事22席，超過/);
});
test('direct company members use the lawful seats per office, not company delegates',()=>{
 const both=route(mixed);a.match(both.steps[0][1],/監事最多9席.*所問10席超過上限.*所問4席超過上限/);
 const newer=route('更正前題只改縣商業會的公司行號直接會員產生的理事是9位、監事改3位；該商業會理事27席、監事9席不變。這兩個人數還超過嗎？另外同業公會並未改。',both.commercialCountyBoardCapsContext);
 a.match(newer.steps[0][1],/所問9席未超過.*所問3席未超過/);a.match(newer.steps[1][1],/理事最多21席/);
 const cap=route('再更正只有縣商業會的有效會員代表變49人，不是55；縣商業會還能設27席理事嗎？',newer.commercialCountyBoardCapsContext);a.match(cap.steps[0][1],/理事最多24席.*27席，超過.*先依法調整/);a.doesNotMatch(cap.steps[0][1],/所問9席未超過/);a.match(cap.steps[1][1],/55人/);
});
test('missing facts, other organizations, and standalone new administrative subjects',()=>{
 const r=route('屏東縣商業會想設23席理事，可以嗎？');a.match(r.summary,/補這個團體的全體有效會員代表總人數/);
 for(const s of ['高雄市商業會有效會員代表55人，理事上限？','縣商業會與普通合作社會員代表55名，理事27席能設嗎？','縣商業會公司直接會員每家可派幾位代表？','換新題：縣商業會會員代表大會通知幾天？'])a.equal(route(s,r.commercialCountyBoardCapsContext),null,s);
});

test('company delegate count is never a city chamber total, and corrections retain seats',()=>{
 const q='屏東縣商業會有團體會員與公司行號會員。章程是團體按負擔經費比例派代表，公司想派兩名經理，且公司會員這類想選到4名理事和2名監事；本會應有理事12名、監事3名，分別可行嗎？那麼與商業同業公會公司代表一至七人有何差別？';
 const z=route(q);
 a.match(z.summary,/不能派2位代表.*理事12席.*最多產生4席理事.*4席未超過.*監事3席.*最多產生1席監事.*2席超過/);
 a.doesNotMatch(z.summary,/有效會員代表1人|理事最多0席/);
 const f=route('更正，商業會的公司會員只派一位負責人而非兩名經理，其他條件不變。那個代表人數現在可以嗎？公司會員選上兩席監事仍可行嗎？',z.commercialCountyBoardCapsContext);
 a.match(f.summary,/派一位負責人.*2席超過/);
 a.equal(route('換新題：一般協會公司想派兩位經理，可以嗎？',z.commercialCountyBoardCapsContext),null);
});

test('negative labels cannot steal stated scope; same headcounts and compact totals stay separate',()=>{
 const a1=route('屏東縣的商業同業公會，不是縣商業會，會員代表50人，章程想訂理事23席，法定上限會不會擋？');
 a.equal(a1.steps.length,1);a.match(a1.summary,/商業同業公會.*最多21席.*23席，超過/);
 const b=route('我們是縣內那個單一行業公會，有50個會員代表，不是縣商會。想排23張理事椅，光沒超過代表的一半就行嗎？');
 a.match(b.summary,/代表50人.*23席，超過/);
 const c=route('同樣各有50名會員代表，甲是縣商業同業公會，乙是縣商業會。兩邊都想設25名理事，哪個可、哪個不行？');
 a.match(c.steps[0][1],/25席，超過/);a.match(c.steps[1][1],/25席，未超過/);
 const d=route('甲縣級商業同業公會有40名代表、想定21位理事及7位監事；乙縣商業會有56名代表、章程27理事9監事。甲理事21可不可以、監事7跟著21計對嗎？乙理事27可不可以、直接公司會員的人能產生10理事及4監事嗎？');
 a.match(d.steps[0][1],/40人.*21席，超過/);
 a.match(d.steps[1][1],/27席，未超過.*所問10席超過.*所問4席超過/);
 const e=route('只更正甲的全體會員代表數為42，不是40，仍是縣商業同業公會，章程想設21理事，這次會超過半數限制嗎？',d.commercialCountyBoardCapsContext);
 a.match(e.steps[0][1],/42人.*21席，未超過/);a.match(e.steps[1][1],/56人/);
 a.equal(route('換新題：一般協會普通理事要怎麼辭職？',e.commercialCountyBoardCapsContext),null);
});
