const assert=require('node:assert/strict');
const {verifiedClauses}=require('./verified-clause-routing');
const fixtures=[
  [
    "監事可以查帳嗎？順便問總幹事可以投票嗎？",
    [
      "監事會定期查核",
      "請問您是哪一種團體",
      "請問您是指會員",
      "有效會員"
    ]
  ],
  [
    "協會監事可以查帳嗎？總幹事出席理事會可以投票嗎？",
    [
      "監事會定期查核",
      "總幹事是聘僱工作人員",
      "沒有表決權"
    ]
  ],
  [
    "協會監事可不可以查帳，另外總幹事參加會員大會可以表決嗎",
    [
      "合法會員（代表）身分",
      "非會員不能"
    ]
  ],
  [
    "總幹事可以投票嗎？順便問監事可以查帳嗎？",
    [
      "總幹事投票",
      "監事查帳"
    ]
  ],
  [
    "社會團體監事會可否查核財務？總幹事在監事會能投票嗎？",
    [
      "沒有表決權",
      "臨時監事會議"
    ]
  ],
  [
    "協會的監事能不能查帳，總幹事能不能投票",
    [
      "取決於會議種類",
      "請問您是指會員"
    ]
  ]
];
const negatives=[
  "商業同業公會監事可以查帳嗎？總幹事可以投票嗎？",
  "合作社監事可以查帳嗎？總幹事可以投票嗎？",
  "協會監事可以查帳嗎？總幹事可以投票嗎？另問補助",
  "監事可以查帳嗎",
  "總幹事出席理事會可以投票嗎",
  "協會監事可以查帳嗎？總幹事可以委託投票嗎？",
  "不是協會，監事可以查帳嗎？總幹事可以投票嗎？",
  "基金會監事可以查帳嗎？總幹事可以投票嗎？",
  "監事可以查帳嗎？總幹事不能投票嗎？"
];
for(const [q,expected] of fixtures){const a=verifiedClauses(q);assert.ok(a,q);const t=[a.title,a.summary,...a.steps.flat()].join('\n');for(const x of expected)assert.ok(t.includes(x),q+' missing '+x);}
for(const q of negatives)assert.equal(verifiedClauses(q),null,q);
const retained=verifiedClauses('協會理事長要罷免？合作社社員名簿可以拍照嗎？');assert.ok(retained&&retained.title.includes('不同團體'));
console.log('監事查帳與總幹事投票：16組正反例通過');
