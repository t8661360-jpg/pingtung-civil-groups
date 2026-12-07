/* 測試版：AI 答案複核。小屏照舊找出答案，顯示前請 Worker 的 /review 判斷有沒有回答到整句問題。
   no＝不顯示該答案，改請民眾換個問法或洽承辦；partial＝保留答案並提醒只回答到一部分；
   未設定端點、逾時、失敗或 skip＝維持原回覆。AI 不產生任何答案內容。 */
(function(){
  const meta=document.querySelector('meta[name="ai-review-endpoint"]');
  const base=(meta&&meta.content||'').replace(/\/+$/,'');
  // 測試開關：只有網址帶 ?review=1 才啟用，一般民眾完全不受影響
  if(new URLSearchParams(location.search).get('review')!=='1')return;
  if(!base||typeof renderAnswer!=='function'||typeof scrubPII!=='function')return;
  if(navigator.webdriver&&!window.__reviewTest)return; // 自動檢查不呼叫，避免耗用額度
  const prev=renderAnswer;
  let seq=0;
  const note=(host,text)=>{const p=document.createElement('p');p.className='ai-review-note';p.setAttribute('role','status');p.textContent=text;host.insertBefore(p,host.firstChild);return p};
  renderAnswer=function(q,a){
    const my=++seq;
    const out=prev(q,a);
    const host=document.querySelector('#board');
    const clean=scrubPII(q);
    // 選單、反問、難倒小屏本來就沒有硬答，不用複核；太短的關鍵字也不送
    if(!host||!a||a.unanswered||a.guarded||!a.title||!clean||clean.length<6)return out;
    const wait=document.createElement('p');wait.textContent='小屏正在確認答案…';wait.setAttribute('role','status');
    const hidden=[...host.children];
    hidden.forEach(e=>{e.style.visibility='hidden'});
    host.insertBefore(wait,host.firstChild);
    const show=()=>{wait.remove();hidden.forEach(e=>{e.style.visibility=''})};
    const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),8000);
    fetch(base+'/review',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,
      body:JSON.stringify({question:clean,title:String(a.title),summary:String(a.summary||'')})})
      .then(r=>r.ok?r.json():null)
      .then(j=>{
        clearTimeout(to);show();
        if(my!==seq)return;
        const label={ok:'有回答到',partial:'只回答到一部分',no:'答非所問'}[j&&j.verdict]||('沒有判斷（'+((j&&j.why)||'連線失敗')+'）');
        if(j&&j.verdict==='partial')note(host,'提醒：下面可能只回答到您問題的一部分，其他部分請分開再問一次，或電洽承辦人員。');
        if(j&&j.verdict==='no')prev(q,{category:'請確認問題',title:'小屏不確定有沒有聽懂您的問題',
          summary:'怕直接回答會答錯。請把問題分成一件一件問（例如先說團體類型，再說發生什麼事），或電洽承辦人員，縣府總機 08-7320415。',
          related:a.related||[],steps:[],docs:[],laws:[],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}],guarded:true});
        note(host,'測試模式｜AI 判斷：'+label);
      })
      .catch(()=>{clearTimeout(to);show();if(my===seq)note(host,'測試模式｜AI 判斷：沒有判斷（連線失敗或逾時）')});
    return out;
  };
})();
