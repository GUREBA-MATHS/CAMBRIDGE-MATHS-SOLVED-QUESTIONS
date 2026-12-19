/* ---- hata bildirimi: Google Form on-doldurma adresi.
   {REF} yerine sorunun referansi konur. Bos birakilirsa buton gorunmez. ---- */
const REPORT='https://docs.google.com/forms/d/e/1FAIpQLSfUrfP-0gKjM_a5YMM8PHrbRiKkgJQ6Hm5vXnlw2-YMR4bzlA/viewform?usp=pp_url&entry.2109400878={REF}';

/* ---- LaTeX + figure rendering: same rules as the printed book ---- */
const DOL='\u0001';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ---- GoatCounter: video button clicks are counted as events.
   Name: video-<paper>-<season><year>-q<question>, e.g. video-0580-12-fm21-q18b ---- */
const GC_SEASON={'feb/march':'fm','may/june':'mj','oct/nov':'on'};
function gcName(it){
  const m=String(it.src||'').match(/^(\d{4})\/(\d+)\s*·\s*([A-Za-z/]+)\s+(\d{4})\s*·\s*Question\s*(.*)$/);
  if(m) return 'video-'+m[1]+'-'+m[2]+'-'+(GC_SEASON[m[3].toLowerCase()]||m[3].toLowerCase().replace(/[^a-z]/g,''))+m[4].slice(2)+'-q'+m[5].toLowerCase().replace(/[^a-z0-9]/g,'');
  const id=String(it.url||'').match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  return 'video-'+(id?id[1]:String(it.src||'').toLowerCase().replace(/[^a-z0-9]+/g,'-'));
}
/* cards are drawn after count.js loads, so bind the new buttons again */
function gcBind(){ if(window.goatcounter&&window.goatcounter.bind_events) window.goatcounter.bind_events(); }
function tex(s){
  if(!s) return '';
  let out='';
  const parts=String(s).replace(/\\\$/g,DOL).split(/(\$\$[^$]*\$\$|\$[^$]*\$)/g);
  for(const p of parts){
    if(p.startsWith('$$')&&p.endsWith('$$')&&p.length>3){
      try{out+=katex.renderToString(p.slice(2,-2).split(DOL).join('\\$'),{displayMode:true,throwOnError:false});}
      catch(e){out+=esc(p);}
    }else if(p.startsWith('$')&&p.endsWith('$')&&p.length>1){
      try{out+=katex.renderToString(p.slice(1,-1).split(DOL).join('\\$'),{displayMode:false,throwOnError:false});}
      catch(e){out+=esc(p);}
    }else out+=esc(p).split(DOL).join('$');
  }
  return out.replace(/&lt;(\/?(?:br|b|span|sup|sub|i|em)(?:\s[^&<>]*?)?)\s*\/?&gt;/gi,
      (m,g)=>'<'+g.replace(/&quot;/g,'"')+'>')
    .replace(/&amp;(nbsp|amp|lt|gt|deg|times|divide|minus|hellip|mdash|ndash|rarr|larr|le|ge|ne|plusmn|sup2|sup3|frac12|frac14|frac34|#\d{2,5}|#x[0-9a-f]{2,5});/gi,'&$1;');
}
function fig(c,cap){
  if(!c) return '';
  const isTbl=/^\s*<table/i.test(c);
  const body=isTbl? c.replace(/>([^<>]+)</g,(m,t)=>'>'+tex(t)+'<') : c;
  return `<div class="fig ${isTbl?'ftbl':'fsvg'}">${body}${cap?`<div class="fcap">${cap}</div>`:''}</div>`;
}
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/* ---- book page ---- */
async function initBook(){
  const p=new URLSearchParams(location.search), sl=p.get('b');
  const books=await (await fetch('data/books.json')).json();
  const meta=books.find(b=>b.slug===sl)||books[0];
  document.title=meta.title+' · '+meta.sub.replace('Cambridge ','');
  document.getElementById('bh').textContent=meta.title;
  document.getElementById('bsub').textContent=meta.sub;
  const items=await (await fetch('data/'+meta.slug+'.json')).json();
  items.forEach((it,i)=>{it._i=i+1; it._hay=((it.title||'')+' '+(it.prompt||'')+' '+(it.src||'')).toLowerCase();});

  const main=document.getElementById('main'), side=document.getElementById('side');
  const io=new IntersectionObserver(es=>{
    for(const e of es) if(e.isIntersecting){ hydrate(e.target); io.unobserve(e.target); }
  },{rootMargin:'700px 0px'});

  function hydrate(el){
    const it=items[+el.dataset.i];
    el.querySelector('.prompt').innerHTML=tex(it.prompt);
    const qf=el.querySelector('.slot-qfig'); if(qf) qf.innerHTML=fig(it.qfig);
    const sol=el.querySelector('.sol');
    sol.innerHTML='<ol>'+it.steps.map(s=>'<li>'+tex(s)+'</li>').join('')+'</ol>'+fig(it.afig,'Answer');
    el.classList.remove('ph');
  }
  function card(it,idx){
    let vid;
    const due=it.soon&&it.soon!=='soon'?Date.parse(it.soon+' 00:00:00'):NaN;
    const live=!isNaN(due)&&due<=Date.now();
    if(it.soon&&!live) vid=`<span class="btn btn-vid off" title="This video is scheduled and goes live on that date"><img class="bi" src="img/gureba-mark.png" alt="">Video ${it.soon==='soon'?'coming soon':'from '+esc(it.soon)}</span>`;
    else if(it.url) vid=`<a class="btn btn-vid" href="${it.url}" target="_blank" rel="noopener" data-goatcounter-click="${esc(gcName(it))}" data-goatcounter-title="${esc((it.src||'')+(it.title?' \u00b7 '+it.title:''))}"><img class="bi" src="img/gureba-mark.png" alt="">Watch solution</a>`;
    else vid=`<span class="btn btn-vid off"><img class="bi" src="img/gureba-mark.png" alt="">No video yet</span>`;
    return `<article class="q ph" data-i="${idx}">
      <div class="qh"><span class="qn">${it._i}</span><span class="qt">${esc(it.title||'')}</span>
      ${it.marks?`<span class="qm">${it.marks} mark${it.marks>1?'s':''}</span>`:''}</div>
      <div class="src">${esc(it.src||'')}</div>
      <div class="prompt"></div>${it.qfig?'<div class="slot-qfig"></div>':''}
      <div class="acts"><button class="btn btn-sol">Show solution</button>${vid}
        ${REPORT?`<a class="rep" target="_blank" rel="noopener" href="${REPORT.replace('{REF}',encodeURIComponent(meta.title+' \u00b7 '+(it.src||'')+' \u00b7 '+(it.title||'')))}">Report a problem</a>`:''}</div>
      <div class="sol" hidden></div></article>`;
  }
  function render(q){
    const show=q? items.filter(it=>it._hay.includes(q)) : items;
    document.getElementById('cnt').textContent=
      show.length+(q?' of '+items.length:'')+' questions';
    if(!show.length){ main.innerHTML='<p class="empty">No question matches that search.</p>'; side.innerHTML=''; return; }
    let html='', nav='', last=null;
    for(const it of show){
      if(it.grup!==last){
        last=it.grup; const id='g-'+slugify(last);
        html+=`<h2 class="sec" id="${id}">${esc(last)}</h2>`;
        const n=show.filter(x=>x.grup===last).length;
        nav+=`<a href="#${id}">${esc(last)} <em>${n}</em></a>`;
      }
      html+=card(it,items.indexOf(it));
    }
    main.innerHTML=html;
    side.innerHTML='<div class="st">Sections</div>'+nav;
    main.querySelectorAll('.q').forEach(el=>io.observe(el));
    gcBind();
    spy();
  }
  main.addEventListener('click',e=>{
    const b=e.target.closest('.btn-sol'); if(!b) return;
    const sol=b.closest('.q').querySelector('.sol');
    sol.hidden=!sol.hidden; b.textContent=sol.hidden?'Show solution':'Hide solution';
  });
  let t; document.getElementById('q').addEventListener('input',e=>{
    clearTimeout(t); const v=e.target.value.trim().toLowerCase();
    t=setTimeout(()=>render(v),180);
  });
  function spy(){
    const hs=[...main.querySelectorAll('h2.sec')], as=[...side.querySelectorAll('a')];
    if(!hs.length) return;
    const on=()=>{ let k=0;
      hs.forEach((h,i)=>{ if(h.getBoundingClientRect().top<140) k=i; });
      as.forEach((a,i)=>a.classList.toggle('on',i===k)); };
    document.removeEventListener('scroll',window._spy);
    window._spy=on; document.addEventListener('scroll',on,{passive:true}); on();
  }
  render('');
  const want=parseInt(p.get('i'),10);
  if(!isNaN(want)){
    const el=main.querySelector(`.q[data-i="${want}"]`);
    if(el){ hydrate(el); io.unobserve(el); el.classList.add('hit');
      setTimeout(()=>el.scrollIntoView({block:'center'}),60); }
  }
}

/* ---- site geneli arama ---- */
async function initSearch(){
  const books=await (await fetch('data/books.json')).json();
  const bmap={}; books.forEach(b=>bmap[b.slug]=b);
  const box=document.getElementById('q'), out=document.getElementById('res'),
        cnt=document.getElementById('cnt');
  let idx=null;
  const q0=new URLSearchParams(location.search).get('q')||'';
  box.value=q0;
  async function load(){ if(!idx) idx=await (await fetch('data/search.json')).json(); return idx; }
  function run(s){
    s=s.trim().toLowerCase();
    if(s.length<2){ out.innerHTML='<p class="empty">Type at least two letters.</p>'; cnt.textContent=''; return; }
    const words=s.split(/\s+/);
    const hit=idx.filter(r=>{ const h=(r[2]+' '+r[3]+' '+r[4]+' '+r[5]).toLowerCase();
                              return words.every(w=>h.includes(w)); });
    cnt.textContent=hit.length.toLocaleString('en')+' of 8,485 questions';
    if(!hit.length){ out.innerHTML='<p class="empty">Nothing matches that search.</p>'; return; }
    const mark=t=>{ let o=esc(t); for(const w of words){
        o=o.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>'); } return o; };
    out.innerHTML=hit.slice(0,300).map(r=>{
      const b=bmap[r[0]]||{title:r[0],sub:''};
      return `<a class="sr" href="book.html?b=${r[0]}&i=${r[1]}">
        <div class="srt">${mark(r[2])}</div>
        <div class="srp">${mark(r[4])}</div>
        <div class="srm">${esc(b.title)} \u00b7 ${esc(r[5])} \u2014 ${esc(r[3])}</div></a>`;}).join('')
      +(hit.length>300?`<p class="empty">Showing the first 300 of ${hit.length}. Add another word to narrow it.</p>`:'');
  }
  let t; box.addEventListener('input',()=>{ clearTimeout(t); t=setTimeout(async()=>{
      await load(); run(box.value);
      history.replaceState(null,'','search.html?q='+encodeURIComponent(box.value)); },200); });
  out.innerHTML='<p class="empty">Loading the question index\u2026</p>';
  await load();
  if(q0) run(q0); else out.innerHTML='<p class="empty">Search by topic, question title, or paper \u2014 try <b>vectors</b>, <b>0580/42</b> or <b>compound interest</b>.</p>';
  box.focus();
}

/* ---- index page ---- */
async function initIndex(){
  const books=await (await fetch('data/books.json')).json();
  const groups=[['Cambridge IGCSE Mathematics 0580 · Core','IGCSE 0580 — Core'],
                ['Cambridge IGCSE Mathematics 0580 · Extended','IGCSE 0580 — Extended'],
                ['Cambridge AS & A Level Mathematics 9709','AS & A Level 9709']];
  let html='';
  for(const [sub,label] of groups){
    const bs=books.filter(b=>b.sub===sub);
    if(!bs.length) continue;
    html+=`<h2>${label}</h2><div class="grid">`+bs.map(b=>
      `<a class="bk" href="book.html?b=${b.slug}"><h3><img class="bi" src="img/gureba-mark.png" alt="">${b.title}</h3>
       <div class="m">${b.sections} section${b.sections>1?'s':''}</div>
       <div class="n">${b.n.toLocaleString('en')} solved questions →</div></a>`).join('')+'</div>';
  }
  document.getElementById('shelf').innerHTML=html;
  document.getElementById('tq').textContent=
    books.reduce((a,b)=>a+b.n,0).toLocaleString('en');
  document.getElementById('tb').textContent=books.length;
}
