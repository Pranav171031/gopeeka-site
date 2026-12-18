const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* body.static (homepage) = no scroll-triggered animation */
const STATIC=document.body.classList.contains('static');
const hd=$('header'),prog=$('.prog'),up=$('.top');

function par(){
  if(reduce||STATIC)return;
  $$('[data-par]').forEach(e=>{
    const r=e.parentElement.getBoundingClientRect();
    if(r.bottom< -100||r.top>innerHeight+100)return;
    const c=r.top+r.height/2-innerHeight/2;
    e.style.transform=`translate3d(0,${(c*+e.dataset.par).toFixed(1)}px,0)${e.dataset.sc?` scale(${e.dataset.sc})`:''}`;
  });
}

let tk=0;
/* Non-home pages always keep solid burgundy header so titles never hide under transparent bar */
const FORCE_SOLID = !document.body.classList.contains('static') || !!document.querySelector('.phead');
function on(){
  const solid = FORCE_SOLID || scrollY > 40;
  hd.classList.toggle('solid', solid);
  const m = document.documentElement.scrollHeight - innerHeight;
  if (prog) prog.style.transform = `scaleX(${m>0?Math.max(0.015,scrollY/m):0.015})`;
  if (up) up.classList.toggle('show', scrollY > 700);
  par();
}
addEventListener('scroll',()=>{if(!tk){tk=1;requestAnimationFrame(()=>{on();tk=0})}},{passive:true});
on();
/* Re-apply after BFCache / back-forward navigation so header never loses burgundy strip */
addEventListener('pageshow', () => { on(); });
addEventListener('load', () => { on(); });

up.onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});

const nav=$('nav.menu'),bb=$('.burger');
function menu(o){
  if(!nav||!bb) return;
  nav.classList.toggle('open',o);
  bb.textContent=o?'Close':'Menu';
  bb.setAttribute('aria-expanded', String(!!o));
  document.body.style.overflow=o?'hidden':'';
  document.documentElement.classList.toggle('menu-open', !!o);
}
if(bb) bb.onclick=()=>menu(!nav.classList.contains('open'));
/* Close menu only when navigating to a real link (not empty # or submenu toggle) */
if(nav) $$('a',nav).forEach(a=>a.addEventListener('click',(e)=>{
  const href = a.getAttribute('href') || '';
  if(!href || href === '#') return;
  /* allow submenu parent that is also a page link to navigate and close */
  menu(false);
}));
/* Escape closes mobile menu */
addEventListener('keydown', e => { if(e.key==='Escape' && nav && nav.classList.contains('open')) menu(false); });

/* More reliable IntersectionObserver – triggers earlier & more often */
const ioOpts={threshold:[0,0.05,0.12,0.2],rootMargin:'80px 0px 40px 0px'};
const io=window.IntersectionObserver?new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('on');
      if(e.target.dataset.to)count(e.target);
      io.unobserve(e.target);
    }
  });
},ioOpts):{observe:e=>e.classList.add('on'),unobserve(){}};

window.watchReveal=()=>{
  if(STATIC){$$('.rv,.ax,.irv').forEach(e=>e.classList.add('on'));return}
  $$('.rv:not(.on),.ax:not(.on),.irv:not(.on),.gen-grid:not(.on),[data-to]:not(.done)').forEach(e=>io.observe(e));
};
watchReveal();

function count(e){
  e.classList.add('done');
  const t=+e.dataset.to,s=performance.now(),d=1400;
  if(reduce){e.textContent=t;return}
  (function f(n){
    const k=Math.min(1,(n-s)/d),v=1-Math.pow(1-k,3);
    e.textContent=Math.round(t*v);
    if(k<1)requestAnimationFrame(f);
  })(s);
}

/* Video autoplay when in view */
const vio=new IntersectionObserver(es=>es.forEach(e=>{
  const v=e.target;
  if(e.isIntersecting)v.play().catch(()=>{});
  else v.pause();
}),{threshold:.2,rootMargin:'40px'});
$$('video[data-auto]').forEach(v=>vio.observe(v));

$$('.phone').forEach(p=>p.onclick=()=>{
  const v=$('video',p),t=$('.pp',p);
  if(v.paused){v.play();t.textContent='Tap to pause'}
  else{v.pause();t.textContent='Tap to play'}
});

/* contact form -> WhatsApp */
const q=$('form.q');
if(q)q.onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(q);
  const t=`Hello Gopeeka Jewels, I am ${f.get('n')}. I am interested in: ${f.get('i')}. ${f.get('m')||''}`;
  open('https://wa.me/919876543210?text='+encodeURIComponent(t),'_blank');
};

/* Robust image load fade-in */
function markLoaded(img){
  img.classList.add('loaded');
}
$$('img').forEach(img=>{
  if(img.complete && img.naturalWidth>0) markLoaded(img);
  else {
    img.addEventListener('load',()=>markLoaded(img),{once:true});
    img.addEventListener('error',()=>{
      img.style.opacity='0.35';
      img.alt=img.alt||'Image unavailable';
      markLoaded(img);
    },{once:true});
  }
});

/* Stronger fallback: force-reveal elements that are near or already in/near viewport */
function forceNear(){
  const h=innerHeight;
  $$('.ax:not(.on),.rv:not(.on),.irv:not(.on),[data-to]:not(.done)').forEach(e=>{
    const r=e.getBoundingClientRect();
    // generous window so content never stays invisible
    if(r.top < h*1.8 && r.bottom > -150){
      e.classList.add('on');
      if(e.dataset.to)count(e);
    }
  });
}
setTimeout(forceNear,300);
setTimeout(forceNear,900);
setTimeout(forceNear,2000);
setTimeout(forceNear,4000);
// also run after layout settles
addEventListener('load',()=>{forceNear();setTimeout(forceNear,600)});
let forceTk=0;
addEventListener('scroll',()=>{
  if(forceTk)return;
  forceTk=1;
  requestAnimationFrame(()=>{forceNear();forceTk=0});
},{passive:true});

/* Hide broken videos gracefully */
$$('video').forEach(v=>v.addEventListener('error',()=>{v.style.display='none'}));

/* "Visit us" chooser: WhatsApp / Instagram / Google Maps */
(function(){
  const b=$('#visitBtn'),s=$('#visitSheet');
  if(!b||!s)return;
  const open=()=>{s.hidden=false;document.body.style.overflow='hidden';requestAnimationFrame(()=>s.classList.add('on'));const f=$('.vs-opt',s);f&&f.focus({preventScroll:true})};
  const close=()=>{s.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{s.hidden=true},250);b.focus({preventScroll:true})};
  b.addEventListener('click',open);
  $$('[data-close]',s).forEach(e=>e.addEventListener('click',close));
  $$('.vs-opt',s).forEach(a=>a.addEventListener('click',()=>setTimeout(close,150)));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!s.hidden)close()});
})();
