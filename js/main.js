const COMPONENTS=['header','home','destinations','booking','about','contact','footer'];
let cs=0,slides=[],dots=[],heroTimer=null,curStep=1,currentBase=550000,currentMultiplier=1;
const money=n=>Math.round(n).toLocaleString('fr-FR')+' FCFA';

async function loadComponents(){
  await Promise.all(COMPONENTS.map(async name=>{
    const slot=document.querySelector(`[data-component="${name}"]`);
    if(!slot)return;
    const res=await fetch(`components/${name}.html`,{cache:'no-cache'});
    slot.innerHTML=await res.text();
  }));
}

function nav(p){
  document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
  const pg=document.getElementById('page-'+p);
  if(pg){pg.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
  document.querySelectorAll('[data-p]').forEach(a=>a.classList.toggle('act',a.dataset.p===p));
  setTimeout(initRv,200);
}

function toggleMenu(){
  document.getElementById('mob-menu')?.classList.toggle('open');
  document.getElementById('mob-ov')?.classList.toggle('show');
  document.getElementById('ham')?.classList.toggle('open');
}

function goSlide(n){
  if(!slides.length)return;
  slides[cs]?.classList.remove('on'); dots[cs]?.classList.remove('on');
  cs=n; slides[cs]?.classList.add('on'); dots[cs]?.classList.add('on');
}

function initHero(){
  slides=[...document.querySelectorAll('.hero-slide')];
  dots=[...document.querySelectorAll('.hero-dot')];
  if(heroTimer)clearInterval(heroTimer);
  if(slides.length)heroTimer=setInterval(()=>goSlide((cs+1)%slides.length),5500);
}

function initRv(){
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('in');
        e.target.querySelectorAll?.('[data-t]').forEach(animNum);
        io.unobserve(e.target);
      }
    });
  },{threshold:.13});
  document.querySelectorAll('.rv,.rv-l,.rv-r').forEach(el=>{if(!el.classList.contains('in'))io.observe(el);});
  document.querySelectorAll('[data-t]').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight&&!el.dataset.an)animNum(el);});
}

function animNum(el){
  if(el.dataset.an)return;el.dataset.an=1;
  const t=+el.dataset.t,s=el.dataset.s||'',d=2200,t0=performance.now();
  (function run(now){
    const p=Math.min((now-t0)/d,1),e=1-Math.pow(1-p,3);
    el.textContent=Math.round(e*t).toLocaleString()+s;
    if(p<1)requestAnimationFrame(run);
  })(performance.now());
}

function filt(c,btn){
  document.querySelectorAll('.fb').forEach(b=>b.classList.remove('on'));btn.classList.add('on');
  document.querySelectorAll('.dfc').forEach(card=>{
    const show=c==='all'||card.dataset.c===c;
    card.style.display=show?'block':'none';
    if(show)card.style.animation='pgIn .4s ease';
  });
}

function nxtStep(s){
  document.getElementById('bp'+s)?.classList.remove('on');
  document.getElementById('bs'+s)?.classList.remove('act');
  document.getElementById('bs'+s)?.classList.add('done');
  curStep=s+1;
  document.getElementById('bp'+curStep)?.classList.add('on');
  document.getElementById('bs'+curStep)?.classList.add('act');
  updSum();
  if(curStep===4){
    const ref=Math.floor(1000+Math.random()*9000);
    document.getElementById('bref').textContent=ref;
    generateQr(`MBOA-2026-${ref}|${document.getElementById('s-pkg')?.textContent}|${document.getElementById('s-price')?.textContent}`);
    cacheTicket(ref);
  }
  document.querySelector('.book-card')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function pvStep(s){
  document.getElementById('bp'+s)?.classList.remove('on');
  document.getElementById('bs'+s)?.classList.remove('act');
  curStep=s-1;
  document.getElementById('bp'+curStep)?.classList.add('on');
  document.getElementById('bs'+curStep)?.classList.remove('done');
  document.getElementById('bs'+curStep)?.classList.add('act');
}
function selPkg(el,name,price){
  document.querySelectorAll('.pkg').forEach(p=>p.classList.remove('sel'));
  el.classList.add('sel'); currentBase=Number(price)||Number(el.dataset.base)||550000;
  document.getElementById('s-pkg').textContent=name; updSum();
}
function seasonMultiplier(date){
  if(!date)return {label:'Standard',mult:1};
  const d=new Date(date),m=d.getMonth()+1,day=d.getDate();
  const summer=(m===6&&day>=15)||m===7||m===8||(m===9&&day<=15);
  const holidays=(m===12&&day>=15)||(m===1&&day<=10);
  return (summer||holidays)?{label:'Haute saison',mult:1.25}:{label:'Standard',mult:1};
}
function updSum(){
  const d=document.getElementById('b-dest'); if(d&&d.value)document.getElementById('s-dest').textContent=d.value||'À définir';
  const a=document.getElementById('b-ad'),c=document.getElementById('b-ch');
  if(a)document.getElementById('s-trav').textContent=a.value+' adulte(s)'+(c&&c.value!=='0'?', '+c.value+' enfant(s)':'');
  const ar=document.getElementById('b-ar'),de=document.getElementById('b-de');
  if(ar&&de&&ar.value&&de.value){
    const diff=Math.max(1,Math.round((new Date(de.value)-new Date(ar.value))/86400000));
    document.getElementById('s-dur').textContent=diff+' jour(s)';
  }
  const season=seasonMultiplier(ar?.value); currentMultiplier=season.mult;
  const multText='x'+currentMultiplier.toFixed(2);
  const sm=document.getElementById('season-mult'); if(sm)sm.textContent=multText;
  const ss=document.getElementById('s-season'); if(ss)ss.textContent=`${season.label} ${multText}`;
  const pay=document.querySelector('input[name="payment"]:checked')?.value||'MTN MoMo';
  const sp=document.getElementById('s-pay'); if(sp)sp.textContent=pay;
  const price=document.getElementById('s-price'); if(price)price.textContent=money(currentBase*currentMultiplier);
}

function generateQr(text){
  const el=document.getElementById('ticket-qr'); if(!el)return;
  let cells='';
  for(let y=0;y<9;y++)for(let x=0;x<9;x++){
    const on=((text.charCodeAt((x+y)%text.length)+x*7+y*11)%3)!==0;
    if(on)cells+=`<rect x="${x*10}" y="${y*10}" width="8" height="8"/>`;
  }
  el.innerHTML=`<svg viewBox="0 0 90 90" role="img" aria-label="QR code ticket"><rect width="90" height="90" fill="#fff"/><g fill="#0D2B1B">${cells}</g></svg>`;
}
function cacheTicket(ref){
  const payload={ref:`MBOA-2026-${ref}`,package:document.getElementById('s-pkg')?.textContent,price:document.getElementById('s-price')?.textContent,createdAt:new Date().toISOString()};
  localStorage.setItem('mboa-last-ticket',JSON.stringify(payload));
}
function downloadTicket(){
  const ref=document.getElementById('bref')?.textContent||'0000';
  const html=`<html><head><title>Ticket MBOA-2026-${ref}</title><style>body{font-family:Arial;padding:32px} .card{border:1px solid #ddd;padding:24px;border-radius:16px;max-width:520px} h1{color:#0D2B1B}</style></head><body><div class="card"><h1>Mboa Insider</h1><p>Référence : MBOA-2026-${ref}</p><p>Formule : ${document.getElementById('s-pkg')?.textContent}</p><p>Total : ${document.getElementById('s-price')?.textContent}</p><p>Présentez ce ticket et son QR code au départ. Utilisez Imprimer > Enregistrer en PDF.</p></div><script>print()<\/script></body></html>`;
  const w=window.open('','_blank'); w.document.write(html); w.document.close();
}

function contSubmit(){const btn=document.getElementById('c-btn');btn.disabled=true;btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Envoi en cours…';setTimeout(()=>{btn.style.display='none';document.getElementById('c-ok').style.display='block';},1600);}
function nlSubmit(btn){const inp=document.getElementById('nl-input');if(inp&&inp.value.includes('@')){btn.textContent='Merci !';btn.style.background='var(--g)';inp.value='';}else{inp&&(inp.style.borderColor='red');setTimeout(()=>inp&&(inp.style.borderColor=''),1500);}}
function initTheme(){
  const saved=localStorage.getItem('mboa-theme'); if(saved==='dark')document.body.classList.add('theme-dark');
  const btn=document.getElementById('theme-toggle');
  const sync=()=>{const dark=document.body.classList.contains('theme-dark');btn?.querySelector('i')?.classList.toggle('fa-sun',dark);btn?.querySelector('i')?.classList.toggle('fa-moon',!dark);const s=btn?.querySelector('span');if(s)s.textContent=dark?'Jour':'Nuit';};
  btn?.addEventListener('click',()=>{document.body.classList.toggle('theme-dark');localStorage.setItem('mboa-theme',document.body.classList.contains('theme-dark')?'dark':'light');sync();}); sync();
}
function initPwa(){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});
  const note=document.createElement('div');note.className='offline-note';note.textContent='Mode hors ligne actif : guides et tickets restent disponibles.';document.body.appendChild(note);
  const update=()=>note.classList.toggle('show',!navigator.onLine); window.addEventListener('online',update);window.addEventListener('offline',update);update();
}
function bindBooking(){
  ['b-ar','b-de','b-ad','b-ch','b-dest'].forEach(id=>document.getElementById(id)?.addEventListener('change',updSum));
  document.querySelectorAll('input[name="payment"]').forEach(el=>el.addEventListener('change',updSum)); updSum();
}

document.addEventListener('DOMContentLoaded',async()=>{
  try{await loadComponents();}catch(e){console.error('Component load failed',e)}
  window.addEventListener('scroll',()=>document.getElementById('navbar')?.classList.toggle('sc',scrollY>60),{passive:true});
  window.addEventListener('scroll',initRv,{passive:true});
  initTheme(); initHero(); bindBooking(); initPwa();
  setTimeout(()=>{document.getElementById('loader')?.classList.add('hide');setTimeout(initRv,300);},900);
});

Object.assign(window,{nav,toggleMenu,goSlide,filt,nxtStep,pvStep,selPkg,contSubmit,nlSubmit,downloadTicket});
