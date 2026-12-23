/* AI 即時補答：櫃檯規則與知識庫都答不出來（unanswered）時，才請中繼 Worker 的 /ask 用法條原文整理回答。
   回答標示「AI 整理，僅供參考」，並列出引用的法條原文；未設定端點或任何失敗時，維持原本的「難倒小屏」答案。 */
(function(){
  const meta=document.querySelector('meta[name="ai-endpoint"]');
  const base=(meta&&meta.content||'').replace(/\/+$/,'');
  if(!base||typeof renderAnswer!=='function')return;
  const prev=renderAnswer;
  let seq=0;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* 2026-12-14：檢索回來的條文先過濾，和問題對不上的不顯示（例：問「合作社可以改成公司嗎」卻列出社會團體財務處理辦法、志願服務法）。
     1. 團體類型要對得上：問合作社只留合作社的法規；沒有問到合作社、工商團體、工會、教育會、政黨、志願服務、勸募、各專門職業的，不列那些法規。
     2. 問題裡的實詞（或它在法條裡的說法，例如印章＝圖記）至少要有一個出現在條文裡。
     全部對不上就整塊不顯示，只留原本的回答。 */
  const KIND=[[/合作社|社員|社務會/,/合作社/],[/商業|公會|公司|行號|工業|工廠/,/商業團體|工業團體|工商團體/],[/工會/,/工會/],[/教育會/,/教育會/],[/教師/,/教師/],[/政黨|政治/,/政黨|政治獻金/],[/志工|志願服務|義工/,/志願服務/],[/勸募|募款|募資|捐/,/勸募/],[/醫師|護理|藥師|治療師|檢驗師|放射師|營養師|心理師|社工師|社會工作師|驗光|助產|牙體|聽力師|診療師/,/師法|人員法|醫事人員/]];
  const SAME=[[/印章|圖章|大印|小章|(?:協會|會)的章|蓋章/,'圖記'],[/開會/,'會議'],[/錢|款項|公款/,'經費'],[/帳/,'會計'],[/請人|員工|職員/,'工作人員'],[/換屆|換人/,'改選'],[/名字|取名|會名/,'名稱'],[/搬/,'會址'],[/入會|退會|開除/,'會員']];
  const STOP=/協會|社團|團體|可以|可不可以|能不能|怎麼|如何|什麼|要不要|需要|是否|我們|請問|有沒有|一定|應該|這個|那個|還是|或是|因為|所以|如果/g;
  function fitCites(q,cites){
    const nq=String(q||'').normalize('NFKC').replace(/\s/g,'');
    const only=/合作社|社員|社務會/.test(nq)?/合作社/:null;
    const core=nq.replace(STOP,'＿').replace(/[嗎呢吧的了？?！!，,。、]/g,'＿');
    const words=[];for(let k=0;k<core.length-1;k++){const g=core.slice(k,k+2);if(!g.includes('＿'))words.push(g)}
    for(const [re,w] of SAME)if(re.test(nq))words.push(w);
    return (cites||[]).filter(c=>{const law=String(c.law||''),text=String(c.text||'');
      if(only&&!only.test(law))return false;
      for(const [qr,lr] of KIND){if(lr.test(law)&&!qr.test(nq))return false}
      return words.some(g=>text.includes(g)||law.includes(g))});
  }
  try{window.__aiAssistFit=fitCites}catch(e){}
  renderAnswer=function(q,a){
    prev(q,a);
    ++seq;
    if(!a||!a.unanswered||window.__quiet)return; // __quiet：在背後試問（multi-ask.js），畫面不顯示，也不呼叫雲端
    if(typeof navigator!=='undefined'&&navigator.webdriver)return; // 1222：自動檢查不呼叫（每小時幾千題會耗用額度，也會留下假的查詢紀錄）
    if(window.AiFirst&&window.AiFirst.on&&window.AiFirst.on())return; // 1222：由 ai-first.js 先請 Claude 依法條擬答，沒有結果才回來用這裡
    run(q);
  };
  function run(q){
    const my=seq;
    const host=document.querySelector('#board');
    if(!host)return;
    const clean=typeof scrubPII==='function'?scrubPII(q):String(q||'');
    if(!clean||clean.length<4)return;
    const box=document.createElement('div');
    box.className='ai-box';
    box.setAttribute('role','status');
    box.style.cssText='margin:14px 0;padding:12px 14px;border:1px dashed var(--accent,#e0914f);border-radius:12px;line-height:1.8';
    box.textContent='小屏正在幫您找相關法條…';
    host.appendChild(box);
    const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),25000);
    fetch(base+'/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:clean}),signal:ctl.signal})
      .then(r=>r.ok?r.json():null)
      .then(j=>{
        clearTimeout(to);
        if(my!==seq||!box.isConnected)return;
        if(!j||!j.answer){box.remove();return}
        const kept=fitCites(clean,j.cites||[]);
        if(!kept.length){box.remove();return}
        const cites=kept.map(c=>'<li><strong>'+esc(c.law)+'第'+esc(c.no)+'條</strong>：'+esc(c.text)+'</li>').join('');
        box.style.borderStyle='solid';
        box.innerHTML='<strong>相關法條（僅供參考）</strong><div style="white-space:pre-wrap;margin-top:6px">'+esc(j.answer)+'</div>'
          +(cites?'<details open style="margin-top:8px"><summary>法條原文</summary><ul>'+cites+'</ul></details>':'')
          +'<p style="margin:8px 0 0;font-size:.9em;opacity:.8">以上是自動檢索的條文原文，不代表結論，正式辦理請以縣府承辦人員的說明為準。</p>';
      })
      .catch(()=>{clearTimeout(to);if(box.isConnected)box.remove()});
  }
  window.AiAssist={run};
})();
