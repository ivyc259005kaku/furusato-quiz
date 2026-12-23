// 画面の動き（画面遷移、目次、学ぶ、クイズ、上限チェック、用語ポップアップ）
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=s=>s.replace(/\{\{(\w+)(?:\|([^}]+))?\}\}/g,(m,k,t)=>G[k]?`<button type="button" class="t" data-g="${k}">${t||G[k][0]}</button>`:(t||k));
const plain=s=>s.replace(/\{\{(\w+)(?:\|([^}]+))?\}\}/g,(m,k,t)=>t||(G[k]?G[k][0]:k)).replace(/<[^>]+>/g,'');
const srcLine=ids=>`<p class="src">出典：${ids.map(i=>`<a href="${SRC[i][1]}" target="_blank" rel="noopener">${SRC[i][0]}</a>`).join('')}</p>`;
const QR=Q.map(q=>({...q,q:T(q.q),e:T(q.e)}));

/* ---------- 共通 ---------- */
const $=s=>document.querySelector(s);
const st=(()=>{try{return JSON.parse(localStorage.getItem(APP.store)||'{}')}catch(e){return{}}})();
st.ok=st.ok||{};st.f=st.f||{};st.read=st.read||{};
const save=()=>{try{localStorage.setItem(APP.store,JSON.stringify(st))}catch(e){}};
const yen=n=>n.toLocaleString('ja-JP');
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function meter(){const n=Object.keys(st.ok).filter(k=>st.ok[k]&&Q[k]).length,pc=Math.round(n/Q.length*100);$('#meterBar').style.width=pc+'%';$('.top .meter').setAttribute('aria-valuenow',pc);$('#meterTxt').textContent=n+' / '+Q.length+' 問 正解'}
function confetti(){
 if(calm())return;const box=document.createElement('div');box.className='confetti';
 const cs=['var(--p)','var(--a)','var(--hl)','var(--tag)'];
 box.innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${Math.random()*100}%;background:${cs[i%4]};animation-delay:${Math.random()*.25}s;animation-duration:${1+Math.random()*.7}s"></i>`).join('');
 document.body.appendChild(box);setTimeout(()=>box.remove(),2000);
}
const chName=id=>(CH.find(c=>c.id===id)||{}).name||'';
const perfect=id=>{const qs=Q.map((q,i)=>[q,i]).filter(([q])=>q.c===id);return qs.length&&qs.every(([,i])=>st.ok[i])};
const locName=h=>{let m=h.match(/^learn-(\w+?)(?:-(\d+))?$/);if(m){const c=CH.find(x=>x.id===m[1]);if(c)return c.name+(c.pages&&m[2]?` ${m[2]}/${c.pages.length+1}`:'')}m=h.match(/^col-(\w+)$/);return m?'コラム':''};
const sections=c=>c.pages?c.pages.map((p,i)=>p.t?[i+1,p.t]:null).filter(Boolean):[...c.body.matchAll(/<h3>(.*?)<\/h3>/g)].map((m,i)=>[i+1,plain(m[1])]);

/* ---------- 用語ポップアップ ---------- */
const sheet=$('#sheet'),bg=$('#sheetbg');let lastFocus=null;
function openG(k){const g=G[k];if(!g)return;lastFocus=document.activeElement;$('#shT').textContent=g[0];$('#shD').textContent=g[1];sheet.hidden=false;requestAnimationFrame(()=>{sheet.classList.add('on');bg.classList.add('on')});$('#shX').focus()}
function closeG(){sheet.classList.remove('on');bg.classList.remove('on');setTimeout(()=>{sheet.hidden=true},250);if(lastFocus)lastFocus.focus()}
document.addEventListener('click',e=>{const t=e.target.closest('.t');if(t){e.stopPropagation();openG(t.dataset.g)}},true);
bg.addEventListener('click',closeG);$('#shX').addEventListener('click',closeG);

/* ---------- 画面遷移（#ハッシュで記録するので、戻るボタンで戻れる） ---------- */
const mem={};let cur='',curPage=0;
function go(h){if(location.hash==='#'+h)route(h);else location.hash=h}
function showView(v){
 document.querySelectorAll('.view').forEach(s=>s.hidden=s.id!=='v-'+v);document.body.dataset.v=v;
 document.querySelectorAll('.nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
}
function setLoc(t){$('#mbarLoc').textContent=t}
function route(h){
 if(cur&&cur!==h)mem[cur]=scrollY;
 const prev=cur;cur=h;let m,jump=null;
 if(h==='quiz'){showView('quiz');setLoc('クイズ')}
 else if(h==='limit'&&APP.limit){showView('limit');setLoc('上限チェック')}
 else if(h==='about'){showView('about');setLoc('用語・出典')}
 else if((m=h.match(/^col-(\w+)$/))&&COL.some(c=>c.id===m[1])){showView('learn');renderCol(m[1]);st.lastLearn=h}
 else if((m=h.match(/^learn-(\w+?)(?:-(\d+))?$/))&&CH.some(c=>c.id===m[1])){
  showView('learn');const c=CH.find(x=>x.id===m[1]),n=+(m[2]||0);st.lastLearn=h;
  if(c.pages){const pm=prev.match(/^learn-(\w+?)(?:-(\d+))?$/);const was=pm&&pm[1]===c.id?+(pm[2]||1):0;renderCards(c,n||1,was);if(was)jump='card'}
  else{renderLong(c);if(n)jump=n}
 }
 else{h='learn';cur=h;showView('learn');document.body.dataset.v='toc';renderToc();setLoc('目次')}
 save();closeDrawer(true);
 requestAnimationFrame(()=>{
  if(jump==='card'){const r=$('#reader').getBoundingClientRect().top+scrollY-58;if(scrollY>r)scrollTo({top:r})}
  else if(typeof jump==='number'){const hs=document.querySelectorAll('#lesson h3');if(hs[jump-1])hs[jump-1].scrollIntoView({block:'start'});scrollBy(0,-64)}
  else scrollTo({top:mem[h]||0});
 });
}
addEventListener('hashchange',()=>route(location.hash.slice(1)));
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();go(b.dataset.go)}});


/* ---------- 右から開く目次 ---------- */
const drawer=$('#drawer'),dbg=$('#drawbg');let dFocus=null;
function drawNav(){
 const mk=id=>(perfect(id)?'<span class="mk">★全問正解</span>':st.read[id]?'<span class="mk">✓読んだ</span>':'');
 $('#drawNav').innerHTML=(st.lastLearn&&st.lastLearn!==cur?`<div class="dgrp"><button class="dl" data-go="${st.lastLearn}"><span class="no ac">▶</span>続きから読む<span class="mk">${esc(locName(st.lastLearn))}</span></button></div>`:'')+`<div class="dgrp"><button class="dl" data-go="learn" ${cur==='learn'?'aria-current="true"':''}><span class="no lt">目</span>学ぶ（目次）</button></div>`+
 `<div class="dcap">学ぶ</div>`+CH.map((c,i)=>`<div class="dgrp"><button class="dl" data-go="learn-${c.id}"><span class="no">${i+1}</span>${c.name}${mk(c.id)}</button>`+
  sections(c).map(([n,t])=>`<button class="dl sub" data-go="learn-${c.id}-${n}">${esc(t)}</button>`).join('')+`</div>`).join('')+
 (COL.length?`<div class="dcap">${APP.colTitle||'コラム'}</div><div class="dgrp">`:'')+COL.map(c=>`<button class="dl" data-go="col-${c.id}"><span class="no ac">読</span>${c.name}${st.read['col-'+c.id]?'<span class="mk">✓読んだ</span>':''}</button>`).join('')+(COL.length?`</div>`:'')+
 `<div class="dcap">そのほか</div><div class="dgrp"><button class="dl" data-go="quiz"><span class="no ac">Q</span>クイズ</button>${APP.limit?'<button class="dl" data-go="limit"><span class="no">¥</span>上限チェック</button>':''}<button class="dl" data-go="about"><span class="no lt">i</span>用語・出典</button>${APP.partner?`<a class="dl" href="${APP.partner.url}" target="_blank" rel="noopener"><span class="no lt">→</span>${esc(APP.partner.name)}</a>`:''}</div>`;
}
function openDrawer(){drawNav();dFocus=document.activeElement;drawer.hidden=false;requestAnimationFrame(()=>{drawer.classList.add('on');dbg.classList.add('on')});$('#drawX').focus()}
function closeDrawer(silent){if(drawer.hidden)return;drawer.classList.remove('on');dbg.classList.remove('on');setTimeout(()=>{drawer.hidden=true},250);if(!silent&&dFocus)dFocus.focus()}
document.querySelectorAll('[data-menu]').forEach(b=>b.addEventListener('click',openDrawer));
$('#drawX').addEventListener('click',()=>closeDrawer());dbg.addEventListener('click',()=>closeDrawer());
let dx0=null;drawer.addEventListener('touchstart',e=>{dx0=e.touches[0].clientX},{passive:true});
drawer.addEventListener('touchend',e=>{if(dx0!==null&&e.changedTouches[0].clientX-dx0>70)closeDrawer();dx0=null});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!sheet.hidden)closeG();else closeDrawer()});

/* ---------- 学ぶ：トップの目次 ---------- */
const ICON={
 quiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
 limit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/></svg>',
 about:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>'};
function renderToc(){
 $('#reader').hidden=true;const t=$('#toc');t.hidden=false;
 const chips=id=>(perfect(id)?'<span class="chip pf">★ 全問正解</span>':st.read[id]?'<span class="chip rd">読んだ</span>':'<span class="chip nw">まだ</span>');
 const done=CH.filter(c=>st.read[c.id]).length;
 t.innerHTML=`<div class="hero"><span class="htag">${esc(APP.hero.tag)}</span><h1>${(APP.hero.lines||[APP.name]).map(esc).join('<br>')}</h1><p>${esc(APP.hero.sub)}</p></div>`+
 `<div class="quick"><button data-go="quiz"><span class="ic">${ICON.quiz}</span>クイズ</button>${APP.limit?`<button data-go="limit"><span class="ic">${ICON.limit}</span>上限チェック</button>`:''}<button data-go="about"><span class="ic">${ICON.about}</span>用語・出典</button></div>`+
 (st.lastLearn?`<button class="resume" data-go="${st.lastLearn}"><span>続きから読む<small>${esc(locName(st.lastLearn))}</small></span></button>`:'')+partner('top')+
 `<div class="tochd"><h2 class="toch">章を選ぶ</h2><small>${done}/${CH.length}章 読了</small></div>`+
 CH.map((c,i)=>`<div class="tocc"><button data-go="learn-${c.id}"><span class="no">${i+1}</span><span class="nm">${c.name}</span><span class="mk">${chips(c.id)}</span></button>`+
  `<ul>${sections(c).map(([n,s])=>`<li><button data-go="learn-${c.id}-${n}">${esc(s)}</button></li>`).join('')}</ul></div>`).join('')+
 (COL.length?`<div class="tochd"><h2 class="toch">${APP.colTitle||'コラム'}</h2></div>`:'')+COL.map(c=>`<div class="tocc col"><button data-go="col-${c.id}"><span class="no">読</span><span class="nm">${c.name}</span><span class="mk">${st.read['col-'+c.id]?'<span class="chip rd">読んだ</span>':'<span class="chip nw">読みもの</span>'}</span></button></div>`).join('')+partner('end');
}
/* もう一つのアプリへの案内（APP.partner）。目次の上（top）と下（end）、最後の章の終わりに出す */
function partner(where){const p=APP.partner;if(!p||!p[where])return'';
 return `<a class="partner pw-${where}" href="${p.url}" target="_blank" rel="noopener"><small>${esc(p[where])}</small><b>${esc(p.name)} →</b></a>`}

/* ---------- 学ぶ：カード型の章 ---------- */
function figHtml(k){return FIG[k]?`<div class="figbox">${FIG[k]()}</div>`:''}
function renderCards(c,n,was){
 $('#toc').hidden=true;$('#reader').hidden=false;$('#flow').hidden=true;$('#ltitle').hidden=true;$('#crumbT').textContent=`${CH.indexOf(c)+1}　${c.name}`;
 const N=c.pages.length+1;n=Math.min(Math.max(1,n),N);curPage=n;
 setLoc(`${c.name}　${n} / ${N}`);
 const dots=`<div class="dots" aria-hidden="true">${c.pages.map((p,i)=>`<i class="${p.quiz!==undefined?'q ':''}${i+1===n?'on':''}"></i>`).join('')}<i class="${n===N?'on':''}"></i></div><div class="pgno">${n} / ${N}</div>`;
 const p=c.pages[n-1];let body='';
 if(n===N){
  st.read[c.id]=true;save();
  const i=CH.indexOf(c),nx=CH[i+1];
  body=`<div class="endc"><svg class="pop" viewBox="0 0 80 80" width="76" height="76" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="#c6f432"/><path d="M24 41l11 11 22-24" stroke="#15121f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>「${c.name}」はここまで！</h2>${Q.some(q=>q.c===c.id)?'<p>まとめクイズで、覚えたか確かめよう。</p>':''}
  <div class="pager" style="flex-direction:column">${Q.some(q=>q.c===c.id)?`<button class="nx" data-quiz="${c.id}">まとめクイズに挑戦</button>`:''}${nx?`<button data-go="learn-${nx.id}">次の章「${nx.name}」へ</button>`:''}<button data-go="learn">目次にもどる</button></div>${nx?'':partner('end')}</div>`+srcLine(c.src);
 }else if(p.quiz!==undefined){
  const q=QR[p.quiz];
  body=`<span class="minitag">ちょっと確認</span><h2>${q.q}</h2><div class="opts" data-mq="${p.quiz}">${q.o.map((o,j)=>`<button class="opt" data-j="${j}"><b>${'ABCD'[j]}</b><span>${o}</span></button>`).join('')}</div><div class="mfb"></div>`;
 }else{
  body=`<h2>${T(p.t)}</h2>${figHtml(p.fig)}<ul class="pts">${p.pts.map(x=>`<li><span>${T(x)}</span></li>`).join('')}</ul>`+(p.more?`<details class="more"><summary>くわしく読む</summary><p>${T(p.more)}</p></details>`:'');
 }
 const pager=n<N?`<div class="pager"><button data-pg="${n-1}" ${n===1?'disabled':''}>← 前へ</button><button class="nx" data-pg="${n+1}">${n===N-1?'まとめへ':'次へ →'}</button></div>`:`<div class="pager"><button data-pg="${n-1}">← 前へ</button></div>`;
 $('#lesson').innerHTML=dots+`<div class="card ${was?(n>=was?'in-r':'in-l'):''}" id="card"><div class="play">${body}</div></div>`+pager+(n===1?'<p class="swipehint">左右にスワイプしてもページを移れます</p>':'');
 $('#lesson').dataset.ch=c.id;
}
$('#lesson').addEventListener('click',e=>{
 const pg=e.target.closest('[data-pg]');if(pg){go(`learn-${$('#lesson').dataset.ch}-${pg.dataset.pg}`);return}
 const qb=e.target.closest('[data-quiz]');if(qb){startQuiz(qb.dataset.quiz,cur);go('quiz');return}
 const o=e.target.closest('[data-mq] .opt');if(o&&!o.disabled){
  const box=o.parentElement,i=+box.dataset.mq,q=QR[i],j=+o.dataset.j,ok=j===q.a;
  box.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const k=+b.dataset.j;if(k===q.a){b.classList.add('ok');b.querySelector('b').textContent='○'}else if(k===j){b.classList.add('ng');b.querySelector('b').textContent='×'}});
  st.ok[i]=ok;save();meter();if(ok)confetti();
  $('.mfb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><strong>${ok?'○ 正解！':'× おしい！'}</strong>${q.e}</div>`;
 }
});
let sx=null,sy=null;
$('#lesson').addEventListener('touchstart',e=>{if(!e.target.closest('.card'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$('#lesson').addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;
 if(Math.abs(dx)>60&&Math.abs(dy)<45){const b=document.querySelector(`#lesson [data-pg="${curPage+(dx<0?1:-1)}"]`);if(b&&!b.disabled)b.click()}});
document.addEventListener('keydown',e=>{if($('#reader').hidden||!$('#card')||e.target.closest('input,select,textarea'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const b=document.querySelector(`#lesson [data-pg="${curPage+(e.key==='ArrowRight'?1:-1)}"]`);if(b&&!b.disabled)b.click()}});

/* ---------- 学ぶ：読みものの章・コラム ---------- */
let readObs=null;
function watchEnd(key){if(readObs)readObs.disconnect();const end=$('#lesson .src');if(!end)return;
 readObs=new IntersectionObserver(([en])=>{if(en.isIntersecting){st.read[key]=true;save();readObs.disconnect()}});readObs.observe(end)}
function renderLong(c){
 $('#toc').hidden=true;$('#reader').hidden=false;$('#crumbT').textContent=`第${CH.indexOf(c)+1}章　${c.name}`;$('#ltitle').hidden=true;setLoc(c.name);
 const f=$('#flow');f.hidden=!c.flow;if(c.flow){f.classList.remove('play');void f.offsetWidth;f.classList.add('play')}
 const i=CH.indexOf(c),nx=CH[i+1];
 // 最後に、クイズ・次の章・目次へのボタン（カードの章の終わりと同じ並び）
 $('#lesson').innerHTML=T(c.body)+srcLine(c.src)+`<div class="pager endnav" style="flex-direction:column">${Q.some(q=>q.c===c.id)?`<button class="nx" data-quiz="${c.id}">「${c.name}」のクイズに挑戦</button>`:''}${nx?`<button data-go="learn-${nx.id}">次の章「${nx.name}」へ →</button>`:''}<button data-go="learn">目次にもどる</button></div>${nx?'':partner('end')}`;
 document.querySelectorAll('#lesson table.stack').forEach(tb=>{const hs=[...tb.querySelectorAll('th')].map(h=>h.textContent);tb.querySelectorAll('tbody tr').forEach(r=>[...r.cells].forEach((td,i)=>td.dataset.l=hs[i]||''))});
 watchEnd(c.id);
}
function renderCol(id){
 const c=COL.find(x=>x.id===id);
 $('#toc').hidden=true;$('#reader').hidden=false;$('#flow').hidden=true;$('#ltitle').hidden=true;$('#crumbT').textContent=APP.colTitle||'コラム';setLoc('コラム：'+c.name);
 $('#lesson').innerHTML=`<h2>${c.name}</h2><div class="play">${figHtml(c.fig)}</div>`+T(c.body)+srcLine(c.src)+`<button class="go" data-go="learn">目次にもどる</button>`;
 watchEnd('col-'+id);
}

/* ---------- クイズ ---------- */
const QT=[{id:'all',name:'ぜんぶ'},...CH.map(c=>({id:c.id,name:c.name})),{id:'miss',name:'まちがえた問題'}];
let qs=[],qi=0,score=0,missed=[],qset='all',answered=false,qFrom=null;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startQuiz(id,from){
 qset=id;qFrom=from||null;let pool=QR.map((q,i)=>({...q,i}));
 if(id==='miss')pool=pool.filter(q=>st.ok[q.i]===false);
 else if(id!=='all')pool=pool.filter(q=>q.c===id);
 qs=shuffle(pool);qi=0;score=0;missed=[];renderQuiz();
}
function backBtn(){if(!qFrom)return'';const m=qFrom.match(/^learn-(\w+?)(?:-\d+)?$/);return m?`<button data-go="${qFrom}">「${chName(m[1])}」に戻る</button>`:''}
function renderQuiz(){
 $('#qtop').innerHTML=`<button class="qx" data-act="close" aria-label="クイズを閉じる"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="qbar" role="progressbar" aria-label="クイズの進み具合" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${Math.min(qi,qs.length)}"><i style="width:${qs.length?Math.min(qi,qs.length)/qs.length*100:0}%"></i></div>`;
 $('#quizTabs').innerHTML=QT.map(t=>`<button data-t="${t.id}" aria-pressed="${t.id===qset}">${t.name}</button>`).join('');
 answered=false;const box=$('#quizBox');
 if(!qs.length){box.innerHTML=`<div class="result"><h2>${qset==='miss'?'まちがえた問題はありません':'問題がありません'}</h2><p>「ぜんぶ」から挑戦してみよう。</p></div>`;return}
 if(qi>=qs.length){
  const pct=Math.round(score/qs.length*100);
  const msg=pct===100?'完璧！もう人に説明できるレベル':pct>=70?(APP.goodMsg||'いい感じ！'):'もう一度「学ぶ」を読んでから再挑戦しよう';
  if(pct===100)confetti();
  box.innerHTML=`<div class="result"><div class="big">${score}<small style="font-size:.4em"> / ${qs.length}</small></div><h2>${msg}</h2>
  ${missed.length?`<ol class="miss">${missed.map(q=>`<li><b>${q.q}</b><br>答え：${q.o[q.a]}</li>`).join('')}</ol>`:''}
  <div class="row" style="flex-wrap:wrap"><button class="pri" data-act="retry">もう一度</button>${missed.length?'<button data-act="miss">まちがいだけ</button>':''}</div>
  ${qFrom?`<div class="row">${backBtn()}</div>`:''}</div>`;
  return;
 }
 const q=qs[qi];
 box.innerHTML=`<div class="qhead"><span class="qno"><b>第${qi+1}問</b>/ ${qs.length}</span><span class="qtag">${chName(q.c)}</span></div>
 <div class="qcard"><h2>${q.q}</h2>
 <div class="opts">${q.o.map((o,j)=>`<button class="opt" data-j="${j}"><b>${'ABCD'[j]}</b><span>${o}</span></button>`).join('')}</div>
 <p class="qhint" id="qhint">答えをえらんでタップ</p><button class="hint" data-act="hint">ヒントを見る</button><div id="fbx"></div></div>`;
}
$('#qtop').addEventListener('click',e=>{if(e.target.closest('[data-act=close]'))go(qFrom||'learn')});
$('#quizTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)startQuiz(b.dataset.t)});
$('#quizBox').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.classList.contains('t')||b.dataset.go)return;
 const act=b.dataset.act;
 if(act==='retry'){startQuiz(qset,qFrom);return}
 if(act==='miss'){startQuiz('miss',qFrom);return}
 if(act==='next'){qi++;renderQuiz();scrollTo({top:0,behavior:calm()?'auto':'smooth'});return}
 const q=qs[qi];
 if(act==='hint'){b.outerHTML=`<p class="note" style="margin:10px 0 0">ヒント：${q.h}</p>`;return}
 if(b.dataset.j===undefined||answered)return;
 answered=true;const j=+b.dataset.j,ok=j===q.a;$('#qhint').remove();
 document.querySelectorAll('#quizBox .opt').forEach(o=>{o.disabled=true;const k=+o.dataset.j;if(k===q.a){o.classList.add('ok');o.querySelector('b').textContent='○'}else if(k===j){o.classList.add('ng');o.querySelector('b').textContent='×'}});
 if(ok){score++;confetti()}else missed.push(q);
 st.ok[q.i]=ok;save();meter();
 $('#fbx').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><strong>${ok?'○ 正解！':'× おしい！'}</strong>${q.e}</div>
 <div class="row"><button class="nx" data-act="next">${qi+1<qs.length?'次の問題へ':'結果を見る'}</button></div>`;
 $('#fbx').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'});
});

/* ---------- 上限チェック（総務省の控除計算式による概算）。APP.limit が true のアプリだけ ---------- */
if(APP.limit){
const F=Object.assign({inc:300,sp:0,k0:0,k1:0,k2:0,par:0,sho:0,hit:false},st.f);
function kyuyo(m){// 給与所得（万円）。給与所得控除は2026年分の所得税・2027年度の住民税：最低69万円＋特例5万円＝74万円
 let c=m<=360?Math.max(74,m*.3+8):m<=660?m*.2+44:m<=850?m*.1+110:195;return Math.max(0,m-c)}
function limitCalc(f){
 const m=f.inc,inc=kyuyo(m),sha=m*.15;
 const deps=(f.sp?1:0)+f.k0+f.k1+f.k2+(f.par?1:0);
 // 住民税の所得割が非課税になるライン
 let nontax=deps>0?35*(deps+1)+10+32:45;
 if(f.hit||f.sho===3)nontax=Math.max(nontax,135);
 if(inc<=nontax)return {cap:0,nontax:true};
 // 住民税・所得税の所得控除（万円）
 const pR=f.par===2?38:f.par===1?33:0, pI=f.par===2?48:f.par===1?38:0;
 const shR=[0,26,53,26][f.sho], shI=[0,27,75,27][f.sho];
 const dR=43+(f.sp?33:0)+f.k1*33+f.k2*45+pR+(f.hit?30:0)+shR;
 // 所得税の基礎控除（2026年分）：62万円＋特例（合計所得489万円以下は42万円、それより上は5万円）。住民税は43万円のまま
 const kisoI=62+(inc<=489?42:5);
 const dI=kisoI+(f.sp?38:0)+f.k1*38+f.k2*63+pI+(f.hit?35:0)+shI;
 const tR=Math.max(0,inc-sha-dR),tI=Math.max(0,inc-sha-dI);
 const r=tI<=0?0:tI<=195?.05:tI<=330?.1:tI<=695?.2:.23;
 const wari=tR*.1;// 住民税所得割（万円）
 const cap=wari*.2/(.9-r*1.021)+.2;
 return {cap:Math.floor(cap*10)*1000,nontax:false};
}
let shown=null,raf=0;
function countTo(v){
 const el=$('#lim');cancelAnimationFrame(raf);
 if(calm()||shown===null){shown=v;el.textContent=yen(v);return}
 const from=shown,t0=performance.now();
 const tick=t=>{const k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);const n=Math.round((from+(v-from)*e)/1000)*1000;el.textContent=yen(n);if(k<1)raf=requestAnimationFrame(tick);else{shown=v;el.textContent=yen(v)}};
 raf=requestAnimationFrame(tick);
}
function step(k){return `<button type="button" data-d="-1" aria-label="減らす">−</button><output>${F[k]}</output><button type="button" data-d="1" aria-label="増やす">＋</button>`}
function calc(){
 if(document.activeElement!==$('#incN'))$('#incN').value=F.inc;
 document.querySelectorAll('.step').forEach(s=>s.innerHTML=step(s.dataset.k));
 const {cap,nontax}=limitCalc(F);
 countTo(cap);
 const gift=Math.floor(cap*.3),mx=Math.max(cap,10000);
 $('#bars').innerHTML=cap?[['上限',cap,'var(--p)'],['控除される額',Math.max(0,cap-2000),'color-mix(in srgb,var(--p) 55%,#fff)'],['返礼品（最大）',gift,'var(--a)'],['自己負担',2000,'var(--hl)']].map(([l,n,c])=>`<div class="bar"><span>${l}</span><i style="width:${Math.max(2,n/mx*100)}%;background:${c};transition:width .4s"></i><span>${yen(n)}円</span></div>`).join(''):'';
 const m=$('#msg');
 if(nontax)m.textContent='この条件だと住民税（所得割）がかからないため、ふるさと納税をしても得はありません。無理にやらなくて大丈夫です。';
 else if(gift<=2000)m.textContent='上限が小さく、返礼品の価値が自己負担の2,000円とほぼ同じです。今年はメリットがほとんどありません。';
 else m.textContent=`実質2,000円で、最大${yen(gift)}円相当の返礼品。迷ったら上限の8割（${yen(Math.floor(cap*.8/1000)*1000)}円）くらいまでが安全です。`;
 st.f=F;save();
}
$('#inc').value=F.inc;$('#sp').value=F.sp;$('#par').value=F.par;$('#sho').value=F.sho;$('#hit').checked=F.hit;
$('#inc').addEventListener('input',e=>{F.inc=+e.target.value;calc()});
// 年収を数字で入れる（100〜800万円に収める。入力中は書き換えない）
$('#incN').addEventListener('input',e=>{const v=Math.round(+e.target.value);if(v>=100&&v<=800){F.inc=v;$('#inc').value=v;calc()}});
$('#incN').addEventListener('change',e=>{F.inc=Math.min(800,Math.max(100,Math.round(+e.target.value)||F.inc));$('#incN').value=F.inc;$('#inc').value=F.inc;calc()});
// 新卒1年目の年収：月給×働いた月数（入社月〜12月）＋ボーナス＋1〜3月のバイト代
const y1=()=>{const m=+$('#y1m').value||0,s=Math.min(12,Math.max(1,Math.round(+$('#y1s').value)||4)),b=+$('#y1b').value||0,pt=+$('#y1p').value||0;
 const mon=13-s,v=Math.round(m*mon+b+pt);$('#y1out').innerHTML=`${m}万円 × ${mon}か月 ＋ ${b}万円 ＋ ${pt}万円 ＝ <b>約${v}万円</b>`+(v<100?'（このアプリは100万円から計算します）':'');return v};
['y1m','y1s','y1b','y1p'].forEach(id=>$('#'+id).addEventListener('input',y1));y1();
$('#y1go').addEventListener('click',()=>{const v=y1();F.inc=Math.min(800,Math.max(100,v));$('#inc').value=F.inc;$('#incN').value=F.inc;calc();$('.res').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'})});
['sp','par','sho'].forEach(id=>$('#'+id).addEventListener('change',e=>{F[id]=+e.target.value;calc()}));
$('#hit').addEventListener('change',e=>{F.hit=e.target.checked;calc()});
document.querySelector('.calc').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.closest('.step').dataset.k;F[k]=Math.min(5,Math.max(0,F[k]+ +b.dataset.d));calc()});
calc();
}

/* ---------- 用語・出典 ---------- */
$('#srcList').innerHTML=Object.values(SRC).map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('');
$('#glList').innerHTML=Object.values(G).sort((a,b)=>a[0].localeCompare(b[0],'ja')).map(([n,d])=>`<div><dt>${esc(n)}</dt><dd>${esc(d)}</dd></div>`).join('');

/* ---------- 起動 ---------- */
startQuiz('all');meter();
route(location.hash.slice(1)||'learn');
}
