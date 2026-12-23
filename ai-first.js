/* 雲端 Claude 的理解與擬答（2026-12 起；2026-12-22 調整呼叫順序）
   一、民眾自己打的每一題：小屏先用站內規則找好答案，連同問題一次送給 Claude 核對（answer-check.js），這裡不再另外先問一次。
       答案核對沒有開啟時，才照原本的做法先呼叫 /route 理解問題、再到站內題庫找同一題。
   二、接著上一題的句子，本機還原後仍沒對到：由 answer-check.js 呼叫這裡的 route()，請 Claude 連同上一題重新理解。
   三、站內沒有這一題：answer() 請 Worker 用法條原文擬答；通過自動查核（逐字引文、條號、審稿）才顯示，
       並由 Worker 存進知識庫，之後所有人問到類似問題，站內就有答案。
       法條也擬不出來時，Worker 會查政府網站（gov.tw）；網頁顯示前，先拿內文引用的條號、歲數、人數、期限和站內的現行條文核對，
       對不起來（例如引用到修法前的舊規定）就不顯示。
   未設定端點、Worker 還沒更新、逾時或任何失敗時，一律維持原本的回覆。 */
(function(){
  const meta=document.querySelector('meta[name="ai-first-endpoint"]');
  const base=(meta&&meta.content||'').replace(/\/+$/,'');
  if(!base||typeof ask!=='function'||typeof renderAnswer!=='function')return;
  if(navigator.webdriver)return; // 自動檢查（每小時 smoke）不呼叫，避免耗用 API 額度
  let enabled=false,routing=false,pending=null,lastRoute=null;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const scrub=t=>typeof scrubPII==='function'?scrubPII(t):String(t||'');
  function post(path,body,ms){
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),ms);
    return fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal})
      .then(r=>r.ok?r.json():null).catch(()=>null).finally(()=>clearTimeout(to));
  }
  // 把 Worker 已存入的 AI 整理回答併入站內知識庫（要等原本的知識庫載入完，否則會被覆蓋）
  function mergeLearned(rows){
    try{
      if(typeof STORE==='undefined'||!STORE.kn||!Array.isArray(STORE.kn.rows)||!Array.isArray(rows))return;
      const have=new Set(STORE.kn.rows.map(r=>r&&r.title));
      const add=rows.filter(r=>r&&r.title&&r.text&&!have.has(r.title)).map(r=>({title:String(r.title),cat:String(r.cat||'AI 整理（已查核）'),text:String(r.text),source:String(r.source||''),date:String(r.date||''),alias:String(r.alias||''),ask:''}));
      if(add.length)STORE.kn={...STORE.kn,rows:[...STORE.kn.rows,...add]};
    }catch(e){}
  }
  const ready=(async()=>{
    const p=await post('/route',{probe:true},6000); // 舊版 Worker 沒有 /route，探測會失敗，這時不啟用，避免把問題當成「無法回答」回報
    if(!p||p.route!==1||!p.on)return false;
    enabled=true;
    try{
      const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
      const [j]=await Promise.all([fetch(base+'/learned',{signal:ctl.signal}).then(r=>r.ok?r.json():null).catch(()=>null).finally(()=>clearTimeout(to)),typeof loadAll==='function'?loadAll().catch(()=>{}):0]);
      if(j&&j.rows)mergeLearned(j.rows);
    }catch(e){}
    return true;
  })();
  // 只有民眾自己打的完整問句才先問 API；關鍵字、選單數字、櫃檯自己的確認回覆照原本流程
  function eligible(t){
    if(t.length<6||t.length>200)return false;
    if(/櫃檯(?:確認|補充)|名冊查詢確認|^補充[:：]|[;；]櫃檯/.test(t))return false;
    if(/^[0-9０-９]{1,2}$/.test(t))return false;
    return true;
  }
  // 站內題庫有同一題時，沿用網站既有的「換句話說」機制：ask() 會把問句換成標準問句，畫面仍顯示民眾原句
  const origCanon=typeof window.paraphraseCanon==='function'?window.paraphraseCanon:null;
  window.paraphraseCanon=function(x){
    if(pending&&x===pending.user){const c=pending.canon;pending=null;return c}
    return origCanon?origCanon.apply(this,arguments):'';
  };
  // 民眾問句有日期、年度、月份、人數或金額，而 API 挑的站內題目沒有，就不換句，避免條件被拿掉（例：「115年12月15日開大會，決算怎麼填」被換成「財務報表怎麼填」）
  function dropsSpecifics(a,b){
    const pick=x=>(String(x).normalize('NFKC').match(/\d+\s*(?:年度|年|月|日|人|名|元|萬|天|週|次|屆)|[一二三四五六七八九十]+月|年底|年初|年中/g)||[]);
    const sb=String(b).normalize('NFKC');
    return pick(a).some(t=>!sb.includes(t));
  }
  window.__aiFirstDropsSpecifics=dropsSpecifics;
  const checking=()=>!!(window.AnswerCheck&&window.AnswerCheck.on&&window.AnswerCheck.on());
  const origAsk=ask;
  window.askWithoutRoute=function(){return origAsk.apply(this,arguments)}; // 網頁內建理解層換成標準問句重問時用，不再重複呼叫雲端
  ask=async function(q){
    const raw=String(q==null?'':q).trim();
    if(checking())return origAsk.apply(this,arguments); // 答案核對開啟時，問題和答案一起送出，一題只問 Claude 一次
    if(routing)return;
    if(!raw||(typeof busy!=='undefined'&&busy))return origAsk.apply(this,arguments);
    lastRoute=null;
    if(!eligible(raw)||!(await Promise.race([ready,new Promise(r=>setTimeout(()=>r(false),2000))])))return origAsk.apply(this,arguments);
    routing=true;
    let stop=null;
    try{
      try{stop=thinkingView(raw,['雲端 AI 先理解您的問題','比對站內題庫與規定'])}catch(e){}
      const prev=typeof convo!=='undefined'&&convo.length?String(convo[convo.length-1].q||''):'';
      const j=await post('/route',{q:scrub(raw),prev:scrub(prev)},12000);
      if(stop)stop();
      if(j&&j.ok){
        lastRoute={q:raw,local:!!j.local,rewrite:String(j.rewrite||'')};
        if(typeof j.same==='string'&&j.same&&j.same!==raw&&!dropsSpecifics(raw,j.same)){pending={user:raw,canon:j.same};setTimeout(()=>{if(pending&&pending.user===raw)pending=null},5000)}
      }
    }catch(e){if(stop)stop()}
    finally{routing=false}
    return origAsk.call(this,raw);
  };
  // 接著上一題的句子：請 Claude 連同上一題理解，回傳 { same：題庫原題或空, rewrite：改寫後的完整問句 }
  async function route(q,prev){
    if(!enabled)return null;
    let t=scrub(String(q||'').trim());if(t.length<4)t='接著問：'+t;
    const j=await post('/route',{q:t.slice(0,200),prev:scrub(String(prev||'')).slice(0,120)},12000);
    if(!j||!j.ok)return null;
    const same=typeof j.same==='string'&&j.same&&!dropsSpecifics(q,j.same)?j.same:'';
    return {same,rewrite:String(j.rewrite||''),local:!!j.local};
  }
  /* 政府網站查到的資料，顯示前先和站內收錄的現行條文核對：
     內文說「○○法第N條」時，同一句裡的歲數、人數、期限、比例，必須真的出現在那一條；條號不存在、數字對不起來就不採用。
     實測曾查到舊資料寫「發起人需年滿20歲（人民團體法第8條）」，現行條文是「須為成年」，成年已改為18歲。 */
  const CN={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  const cnNum=w=>{let n=0,d=0;for(const c of w){if(c==='十'){n+=(d||1)*10;d=0}else if(c==='百'){n+=(d||1)*100;d=0}else d=CN[c]||0}return n+d};
  const arab=t=>String(t||'').normalize('NFKC').replace(/[零〇一二兩三四五六七八九十百]+(?=\s*(?:分之|歲|人|名|位|日|天|個月|月|年|週|次|屆|公分|倍|以上|以下))/g,cnNum).replace(/分之\s*([一二三四五六七八九])/g,(m,c)=>'分之'+CN[c]).replace(/天/g,'日').replace(/[名位]/g,'人').replace(/個月/g,'月').replace(/\s+/g,'');
  function lawCheck(text){
    let laws=[];try{laws=Object.values(statuteData.laws||{})}catch(e){}
    const t=String(text||'');
    if(/(?:20|二十)\s*歲/.test(t)&&/成年|發起人|年滿/.test(t))return {ok:false,why:'成年已是18歲'};
    if(!laws.length)return {ok:true,why:'no-data'};
    let last=null;
    for(const line of t.split(/(?<=[。！？\n])/)){
      const cites=[];
      for(const m of line.matchAll(/(?:《?([一-鿿]{2,26}(?:法|辦法|條例|細則|準則|標準))》?|(同法|同辦法|該法|本法))第\s*([0-9零〇一二三四五六七八九十百]+)\s*條(?:之\s*([0-9一二三四五六七八九十]+))?/g)){
        const law=m[1]?laws.filter(l=>m[1].endsWith(l.name)).sort((x,y)=>y.name.length-x.name.length)[0]:last;
        if(m[1])last=law||null;
        if(!law)continue; // 站內沒有收錄的法規，沒辦法核對
        const num=w=>/^\d+$/.test(w)?w:String(cnNum(w)),no=num(m[3])+(m[4]?'-'+num(m[4]):'');
        const body=law.articles&&law.articles[no];
        if(!body)return {ok:false,why:law.name+'沒有第'+no+'條'};
        cites.push(arab(body));
      }
      if(!cites.length)continue;
      const all=cites.join('');
      for(const n of arab(line).matchAll(/\d+(?:分之\d+|歲|人|日|月|年|次|屆|公分)/g)){
        if(/^第/.test(arab(line).slice(Math.max(0,n.index-1),n.index)))continue;
        if(!all.includes(n[0]))return {ok:false,why:'「'+n[0]+'」不在引用的條文裡'};
      }
    }
    return {ok:true,why:''};
  }
  // 站內答不出來 → 請 API 用法條原文擬答，通過查核才顯示並存入知識庫
  let seq=0;
  function answer(shown,hint){
    if(!enabled)return;
    const my=++seq,clean=scrub(shown),host=document.querySelector('#board');
    if(!host||!clean||clean.length<4)return;
    host.querySelectorAll('.ai-first').forEach(el=>el.remove());
    const box=document.createElement('div');
    box.className='ai-box ai-first';
    box.setAttribute('role','status');
    box.style.cssText='margin:14px 0;padding:12px 14px;border:1px dashed var(--accent,#e0914f);border-radius:12px;line-height:1.8';
    box.textContent='站內暫時沒有這題，小屏正在請雲端 AI 查法條原文和政府網站…（約 15 秒，您也可以先看上面的題目）';
    const tail=typeof host.querySelector==='function'&&host.querySelector('.actions');
    if(tail&&tail.parentNode&&tail.parentNode.insertBefore)tail.parentNode.insertBefore(box,tail);else host.appendChild(box);
    const none=()=>{box.remove();if(window.AiAssist&&my===seq)window.AiAssist.run(clean)}; // 都沒有結果：最後才列出檢索到的相關法條
    post('/route',{q:clean,phase:'answer',hint:hint||''},70000).then(j=>{
      if(my!==seq||!box.isConnected)return;
      const ans=j&&j.answer;
      if(!ans||!ans.text)return none();
      if(ans.web){
        const src=(ans.sources||[]).filter(x=>/^https:\/\/([a-z0-9-]+\.)*gov\.tw\//i.test(String(x.url||''))).map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title||x.url)+'</a></li>').join('');
        const chk=lawCheck(ans.text);window.__webAnswerCheck=chk;
        if(!src||!chk.ok)return none();
        host.querySelectorAll('.ai-understand,.ai-box:not(.ai-first)').forEach(el=>el.remove());
        box.style.borderStyle='solid';
        box.innerHTML='<strong>小屏在政府網站查到的資料（AI 整理，僅供參考）</strong><div style="white-space:pre-wrap;margin-top:6px">'+esc(ans.text)+'</div>'
          +'<details open style="margin-top:8px"><summary>資料來源</summary><ul>'+src+'</ul></details>'
          +'<p style="margin:8px 0 0;font-size:.9em;opacity:.8">這段是 AI 依政府網站資料整理，沒有經過承辦人員確認；辦理前請點來源核對，或電洽縣府總機 08-7320415 轉社會處。</p>';
        return;
      }
      // 原本「難倒小屏」畫面上的 AI 選單／法條檢索框由這份通過查核的回答取代
      host.querySelectorAll('.ai-understand,.ai-box:not(.ai-first)').forEach(el=>el.remove());
      const cites=(ans.cites||[]).map(c=>'<li><strong>'+esc(c.law)+'第'+esc(c.no)+'條</strong>：'+esc(c.text)+'</li>').join('');
      box.style.borderStyle='solid';
      box.innerHTML='<strong>AI 整理的回答（已核對法條原文，僅供參考）</strong><div style="white-space:pre-wrap;margin-top:6px">'+esc(ans.text)+'</div>'
        +(cites?'<details open style="margin-top:8px"><summary>引用的法條原文</summary><ul>'+cites+'</ul></details>':'')
        +'<p style="margin:8px 0 0;font-size:.9em;opacity:.8">這是 AI 依法規原文整理、並通過自動查核的回答'+(ans.saved?'，已收進小屏的知識庫':'')+'；個案是否適用，請以縣府承辦人員的說明為準。</p>';
      if(ans.saved&&!ans.cached)mergeLearned([{title:ans.title,cat:'AI 整理（已查核）',text:ans.text,source:(ans.cites||[]).map(c=>c.law+'第'+c.no+'條').join('、'),date:new Date().toISOString().slice(0,10),alias:shown}]);
    });
  }
  const prevRender=renderAnswer;
  renderAnswer=function(q,a){
    const out=prevRender(q,a);
    ++seq;
    try{
      if(!enabled||!a||!a.unanswered||window.__quiet)return out; // __quiet：在背後試問（multi-ask.js），不呼叫雲端
      const shown=window.__p1Display&&window.__p1Display.canon===q?window.__p1Display.user:q;
      const ac=window.AnswerCheck;
      if(ac&&ac.takes&&(a.semantic||ac.takes(String(shown||'').trim(),a,String(a.title||''))))return out; // 先由 Claude 到題庫找同一題，真的沒有才會呼叫 answer()
      if(lastRoute&&lastRoute.q===shown&&lastRoute.local)return out; // 查名冊、承辦人、補充上一題：不是法規問答
      answer(shown,lastRoute&&lastRoute.q===shown?lastRoute.rewrite:'');
    }catch(e){}
    return out;
  };
  window.AiFirst={on:()=>enabled,route,answer,lawCheck};
})();
