/* MVReader v2 — القارئ الموحّد لـ MangaVerse
   مانجا (عمودي/صفحات) • PDF • روايات (+قراءة صوتية TTS) • صوت
   ملف واحد بلا اعتمادات، معزول بـ Shadow DOM. أضِف: <script src="mv-reader.js" defer></script> */
(()=>{
if(window.MVReader&&window.MVReader.v>=2)return;
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/',PDFCDN='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
const LS={g(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const P=Object.assign({t:'dark',fs:20,lh:2,ff:'Tajawal',im:'scroll',w:820,pz:1,sp:1},LS.g('mvr_p',{}));
const fix=u=>u&&u.includes('raw.githubusercontent.com')?u.replace('raw.githubusercontent.com','cdn.jsdelivr.net/gh').replace('/main/','@main/').replace('/master/','@master/'):u;
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AUD=/\.(mp3|ogg|wav|m4a|aac)(\?|$)/i;
const I={x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
list:'<path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h12v2H3z"/>',aa:'<path d="M9 4 3 20h2.4l1.4-4h6.4l1.4 4H17L11 4zm-1.5 10 2.5-7 2.5 7zM18 10c-1.7 0-3 .9-3.2 2.4h1.8c.1-.5.6-.8 1.3-.8.8 0 1.2.4 1.2 1v.3l-1.9.3c-1.4.2-2.4.8-2.4 2.1 0 1.2 1 2 2.3 2 .9 0 1.6-.4 2-1V18H21v-4.4c0-2.2-1.2-3.6-3-3.6zm.5 6.4c-.7 0-1.1-.3-1.1-.8 0-.6.5-.9 1.3-1l1.3-.2v.4c0 .9-.7 1.6-1.5 1.6z"/>',
hp:'<path d="M12 3a9 9 0 0 0-9 9v7a2 2 0 0 0 2 2h2v-8H5v-1a7 7 0 0 1 14 0v1h-2v8h2a2 2 0 0 0 2-2v-7a9 9 0 0 0-9-9z"/>',
play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>',
prev:'<path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
next:'<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
b15:'<path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/>',f15:'<path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z"/>',
stop:'<path d="M6 6h12v12H6z"/>'};
const sv=(n,x)=>`<svg viewBox="0 0 24 24" ${x||''}>${I[n]}</svg>`;
const CSS=`:host{all:initial}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.r{--bg:#0d0a14;--fg:#efeaf6;--mut:#9a92ad;--card:#18131f;--line:#2b2336;--ac:#f5a623;--ac2:#ff5e7e;position:fixed;inset:0;background:var(--bg);color:var(--fg);font:15px/1.5 Tajawal,system-ui,sans-serif;direction:rtl;overflow:hidden;opacity:0;transition:opacity .25s}
.r.on{opacity:1}.r[data-t=sepia]{--bg:#f0e4cb;--fg:#3a2e1c;--mut:#8b7655;--card:#e7d9ba;--line:#d3c19a;--ac:#b4540c;--ac2:#a3223b}
.r[data-t=light]{--bg:#fbfaf8;--fg:#1a1722;--mut:#6c667a;--card:#fff;--line:#e4e0ea;--ac:#d9480f;--ac2:#c2255c}
.pbar{position:absolute;top:0;inset-inline:0;height:3px;z-index:30}.pbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ac),var(--ac2));transition:width .2s}
.bar{position:absolute;inset-inline:0;z-index:20;display:flex;align-items:center;gap:6px;padding:8px 10px;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .3s}
.top{top:0;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid var(--line)}
.bot{bottom:0;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--line)}
.r.hide .top{transform:translateY(-105%)}.r.hide .bot{transform:translateY(105%)}.r.hide .dock{bottom:16px}
.ib{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none}.ib:hover{background:var(--card)}.ib:disabled{opacity:.3;cursor:default}.ib:focus-visible,.chip:focus-visible,.ci:focus-visible{outline:2px solid var(--ac)}
.ib svg{width:22px;height:22px;fill:currentColor}
.ttl{flex:1;min-width:0}.ttl b{display:block;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ttl small{color:var(--mut);font-size:12px}
.stage{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;padding:60px 0 74px;overscroll-behavior:contain}
.strip{margin:auto}.pi{min-height:60vh;background:var(--card)}.pi.ok{min-height:0;background:none}.pi img{display:block;width:100%;user-select:none;-webkit-user-drag:none}
.pv{position:absolute;inset:0;overflow:auto;display:grid;place-items:center}.pv img{max-width:100%;max-height:100%;object-fit:contain;user-select:none}.pv.z{place-items:start}.pv.z img{max-width:none;max-height:none;width:230%}
.pdfw{margin:auto;padding:0 8px}.pp{margin:8px auto;background:#fff;box-shadow:0 2px 16px #0007}.pp canvas{display:block;width:100%;height:100%}
.nv{max-width:700px;margin:auto;padding:14px 22px 48px;font-family:var(--ff),'Noto Naskh Arabic',serif;font-size:var(--fs);line-height:var(--lh);text-align:justify}
.nv h2{font-size:1.3em;text-align:center;margin:14px 0 30px;color:var(--ac);font-weight:800}.nv p{margin:0 0 1em;padding:2px 6px;border-radius:8px;transition:background .3s}.nv p.on{background:color-mix(in srgb,var(--ac) 24%,transparent)}
.ap{max-width:420px;margin:auto;padding:16px 24px;display:flex;flex-direction:column;align-items:center;gap:18px;min-height:100%;justify-content:center}
.cv{width:min(66vw,270px);aspect-ratio:1;border-radius:26px;background:linear-gradient(135deg,var(--ac),var(--ac2)) center/cover;box-shadow:0 22px 50px #0008}
.ap h3{margin:0;text-align:center;font-size:19px;font-weight:800}.ap .tm{display:flex;width:100%;justify-content:space-between;font-size:12px;color:var(--mut);direction:ltr}
.big{width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,var(--ac),var(--ac2));color:#1a0f00;display:grid;place-items:center;box-shadow:0 8px 24px color-mix(in srgb,var(--ac) 45%,transparent)}.big svg{width:30px;height:30px;fill:currentColor}
.ctl{display:flex;align-items:center;gap:20px}.ctl .ib{width:48px;height:48px}.ctl .ib svg{width:28px;height:28px}
.row{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.chip{padding:6px 14px;border-radius:99px;border:1px solid var(--line);background:var(--card);font-size:13px}.chip.on{background:var(--ac);color:#1a0f00;border-color:var(--ac);font-weight:700}
input[type=range]{flex:1;accent-color:var(--ac);direction:ltr;height:28px;min-width:0}
.lbl{font-size:12px;color:var(--mut);min-width:62px;text-align:center;direction:ltr}
.drawer,.sheet{position:absolute;z-index:40;background:var(--card);border:1px solid var(--line);transition:transform .3s;box-shadow:0 10px 44px #000a}
.drawer{top:0;bottom:0;right:0;width:min(86vw,340px);transform:translateX(105%);overflow:auto;padding:14px}.drawer.on{transform:none}
.drawer h4{margin:6px 4px 12px;font-size:16px}.ci{display:flex;gap:10px;width:100%;text-align:right;padding:11px 12px;border-radius:12px;align-items:center}.ci:hover,.ci.on{background:var(--bg)}.ci.on{outline:1px solid var(--ac)}.ci small{margin-inline-start:auto;color:var(--mut)}
.sheet{bottom:0;inset-inline:0;margin:auto;max-width:520px;border-radius:22px 22px 0 0;transform:translateY(105%);padding:18px 18px max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:16px;max-height:76vh;overflow:auto}.sheet.on{transform:none}
.sheet label{font-size:13px;color:var(--mut);display:block;margin-bottom:7px}.sheet .row{justify-content:flex-start}.sheet .rg{display:flex;align-items:center;gap:10px}
.sw{width:42px;height:42px;border-radius:50%;border:2px solid var(--line)}.sw.on{border-color:var(--ac);box-shadow:0 0 0 2px var(--ac)}
.scrim{position:absolute;inset:0;z-index:35;background:#0009;display:none}.scrim.on{display:block}
.dock{position:absolute;z-index:25;bottom:80px;inset-inline:0;margin:auto;width:max-content;max-width:94vw;display:none;gap:6px;align-items:center;padding:6px 10px;border-radius:99px;background:var(--card);border:1px solid var(--line);box-shadow:0 8px 30px #0008;transition:bottom .3s}.dock.on{display:flex}
.toast{position:absolute;z-index:60;top:74px;inset-inline:0;margin:auto;width:max-content;max-width:88vw;padding:9px 16px;border-radius:12px;background:var(--fg);color:var(--bg);font-size:13px;opacity:0;pointer-events:none;transition:opacity .25s}.toast.on{opacity:1}
.ld{position:absolute;inset:0;display:none;place-items:center;z-index:10;color:var(--mut);text-align:center;pointer-events:none}.ld.on{display:grid}.ld a{pointer-events:auto;color:var(--ac)}
.sp{width:34px;height:34px;border:3px solid var(--line);border-top-color:var(--ac);border-radius:50%;animation:s 1s linear infinite;margin:0 auto 10px}@keyframes s{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
const TPL=`<style>${CSS}</style><div class="r" data-t="${P.t}"><div class="pbar"><i></i></div>
<header class="bar top"><button class="ib" data-a="close" aria-label="إغلاق">${sv('x')}</button><div class="ttl"><b></b><small></small></div>
<button class="ib" data-a="tts" aria-label="استماع" hidden>${sv('hp')}</button><button class="ib" data-a="ch" aria-label="الفصول" hidden>${sv('list')}</button><button class="ib" data-a="set" aria-label="الإعدادات">${sv('aa')}</button></header>
<main class="stage"></main><div class="ld"><div><div class="sp"></div><span></span></div></div>
<div class="dock"><button class="ib" data-a="dpp">${sv('pause')}</button><button class="chip" data-a="dsp"></button><button class="ib" data-a="dstop">${sv('stop')}</button></div>
<footer class="bar bot"><button class="ib" data-a="prev" aria-label="الفصل السابق">${sv('prev')}</button><span class="lbl"></span><input type="range" min="0" max="1000" value="0" aria-label="التقدم"><button class="ib" data-a="next" aria-label="الفصل التالي">${sv('next')}</button></footer>
<div class="scrim" data-a="scrim"></div><aside class="drawer"></aside><section class="sheet"></section><div class="toast"></div></div>`;
let host,root,R,stage,fill,seekEl,lblEl,ttlEl,subEl,drawer,sheet,toastEl,dock,ld,S=null,fontsOk=0,prevOv='',skipPop=0;
const $=s=>root.querySelector(s);
function build(){
 host=h('div');host.id='mvr-host';host.style.cssText='position:fixed;inset:0;z-index:2147483000;display:none';
 root=host.attachShadow({mode:'open'});root.innerHTML=TPL;
 R=$('.r');stage=$('.stage');fill=$('.pbar i');seekEl=$('input');lblEl=$('.lbl');ttlEl=$('.ttl b');subEl=$('.ttl small');drawer=$('.drawer');sheet=$('.sheet');toastEl=$('.toast');dock=$('.dock');ld=$('.ld');
 R.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b)});
 sheet.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)setP(b.dataset.k,b.dataset.v)});
 sheet.addEventListener('input',e=>{const b=e.target;if(b.dataset.k)setP(b.dataset.k,b.value,1)});
 seekEl.addEventListener('input',()=>S&&S.seek&&S.seek(+seekEl.value/1000));
 document.body.appendChild(host);
 document.addEventListener('keydown',key);
 addEventListener('popstate',()=>{if(skipPop){skipPop=0;return}if(S)close(1)});
}
function toast(t){toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>toastEl.classList.remove('on'),2200)}
function loading(on,t,link){ld.classList.toggle('on',!!on);ld.querySelector('span').innerHTML=t?esc(t)+(link?` <br><a href="${esc(link)}" target="_blank" rel="noopener">فتح الملف في تبويب جديد</a>`:''):''}
/* ───────── الفتح والإغلاق ───────── */
function open(o){
 o=o||{};if(!host)build();if(S)close(1,1);
 const chs=o.chapters&&o.chapters.length?o.chapters:null;
 S={o,chs,ci:Math.min(o.chapterIdx||0,chs?chs.length-1:0),pct:0,key:o.workId||o.title||'x',tok:0,tmr:[]};
 fonts();prevOv=document.body.style.overflow;document.body.style.overflow='hidden';
 host.style.display='block';R.classList.remove('hide');requestAnimationFrame(()=>R.classList.add('on'));
 try{history.pushState({mvr:1},'')}catch(e){}
 $('[data-a=ch]').hidden=!chs||chs.length<2;load();return S;
}
function close(fromPop,silent){
 if(!S)return;stop();LS.s(pk(),S.pct);const o=S.o;S=null;
 R.classList.remove('on');panel(0);host.style.display='none';stage.innerHTML='';document.body.style.overflow=prevOv;
 if(!fromPop&&history.state&&history.state.mvr){skipPop=1;history.back()}
 if(!silent&&o.onClose)try{o.onClose()}catch(e){}
}
function fonts(){if(fontsOk)return;fontsOk=1;const l=h('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;600&display=swap';document.head.appendChild(l)}
const pk=()=>'mvr_'+S.key+'_'+S.ci;
const cur=()=>S.chs?S.chs[S.ci]||{}:S.o;
function modeOf(c){
 if(c.mode)return c.mode;if(c.pages&&c.pages.length)return'images';
 if(c.novelText||c.novelContent||c.content)return'novel';
 const u=c.pdfUrl||c.fileUrl;if(u)return AUD.test(u)?'audio':'pdf';return c.audioUrl?'audio':'none';
}
function stop(){
 if(!S)return;S.tok++;stopTTS(1);
 if(S.au){S.au.pause();S.au.removeAttribute('src');S.au.load();S.au=null}
 S.tmr.forEach(clearTimeout);S.tmr=[];clearTimeout(S.pt);if(S.io)S.io.disconnect();S.io=null;stage.onscroll=stage.onclick=null;stage.ontouchstart=stage.ontouchend=null;
 if('mediaSession'in navigator)try{navigator.mediaSession.metadata=null}catch(e){}
}
/* ───────── تحميل المحتوى ───────── */
function load(){
 stop();const c=cur(),m=modeOf(c);S.m=m;S.seek=null;S.step=null;S.pct=0;
 stage.innerHTML='';stage.scrollTop=0;loading(0);dock.classList.remove('on');
 let p=LS.g(pk(),null);if(p==null)p=(!S.chs||S.o.savedPct&&S.ci===(S.o.chapterIdx||0))?(+S.o.savedPct||0):0;
 stage.style.overflowY=m==='images'&&P.im!=='scroll'?'hidden':'auto';
 stage.onclick=()=>m!=='audio'&&R.classList.toggle('hide');
 const t=c.title&&S.chs?c.title:S.o.title||c.title||'';ttlEl.textContent=t;
 subEl.textContent=({images:'مانجا',pdf:'ملف PDF',novel:'رواية',audio:'كتاب صوتي'})[m]||'';
 if(S.chs)subEl.textContent+=` • الفصل ${S.ci+1} من ${S.chs.length}`;
 $('[data-a=tts]').hidden=m!=='novel';
 $('footer').style.display=m==='audio'?'none':'';
 $('[data-a=prev]').hidden=$('[data-a=next]').hidden=!S.chs||S.chs.length<2;
 $('[data-a=prev]').disabled=S.ci<=0;$('[data-a=next]').disabled=!S.chs||S.ci>=S.chs.length-1;
 R.classList.remove('hide');prog(0,1);
 try{S.o.onChapter&&S.chs&&S.o.onChapter(S.ci)}catch(e){}
 ({images:imgs,pdf:pdf,novel:novel,audio:audio})[m]?({images:imgs,pdf:pdf,novel:novel,audio:audio})[m](c,p):loading(1,'لا يوجد محتوى لهذا العمل بعد.');
 if(p>3&&m!=='audio')toast('تم استئناف القراءة من حيث توقفت');
}
function prog(p,quiet){
 S.pct=Math.max(0,Math.min(100,p||0));fill.style.width=S.pct+'%';seekEl.value=S.pct*10;
 if(quiet)return;clearTimeout(S.pt);
 S.pt=setTimeout(()=>{if(!S)return;LS.s(pk(),S.pct);try{S.o.onProgress&&S.o.onProgress(S.pct,S.ci)}catch(e){}},800);
}
const lbl=t=>lblEl.textContent=t;
function scrollProg(label){
 stage.onscroll=()=>{const m=stage.scrollHeight-stage.clientHeight;prog(m>0?stage.scrollTop/m*100:100);label&&label(S.pct)};
 S.seek=v=>{stage.scrollTop=v*(stage.scrollHeight-stage.clientHeight)};
}
function restore(p){if(p<=0)return;const go=()=>{const m=stage.scrollHeight-stage.clientHeight;if(m>0)stage.scrollTop=p/100*m};[150,700,1600].forEach(d=>S.tmr.push(setTimeout(go,d)))}
/* ── مانجا ── */
function imgs(c,p){
 const pg=(c.pages||[]).map(fix),n=pg.length;
 if(P.im==='scroll'){
  const w=h('div','strip');w.style.maxWidth=P.w+'px';
  pg.forEach((u,i)=>{const d=h('div','pi'),im=new Image();im.alt='صفحة '+(i+1);im.draggable=false;im.loading=i<3?'eager':'lazy';im.decoding='async';
   im.onload=()=>d.classList.add('ok');im.onerror=()=>{d.classList.add('ok');d.style.minHeight='120px'};im.src=u;im.oncontextmenu=e=>e.preventDefault();d.appendChild(im);w.appendChild(d)});
  stage.appendChild(w);scrollProg(q=>lbl(`${Math.round(q/100*(n-1))+1} / ${n}`));lbl(`1 / ${n}`);restore(p);return;
 }
 let i=Math.round(p/100*(n-1))||0;const v=h('div','pv'),im=new Image();im.draggable=false;v.appendChild(im);stage.appendChild(v);
 const show=k=>{i=Math.max(0,Math.min(n-1,k));im.src=pg[i];v.scrollTop=v.scrollLeft=0;[1,2].forEach(d=>{if(pg[i+d])(new Image()).src=pg[i+d]});prog(n>1?i/(n-1)*100:100);lbl(`${i+1} / ${n}`)};
 const step=d=>{if(i+d>=n){if(!chap(1))toast('وصلت إلى آخر صفحة')}else if(i+d<0){if(!chap(-1))toast('هذه أول صفحة')}else show(i+d)};
 const rtl=P.im==='rtl';S.step=step;S.seek=x=>show(Math.round(x*(n-1)));show(i);
 stage.onclick=e=>{const x=e.clientX/innerWidth,l=x<.3,r=x>.7;if(!l&&!r)return R.classList.toggle('hide');step((rtl?l:r)?1:-1)};
 v.ondblclick=()=>v.classList.toggle('z');let tx=0;
 stage.ontouchstart=e=>{tx=e.touches[0].clientX};stage.ontouchend=e=>{if(v.classList.contains('z'))return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)step((rtl?d>0:d<0)?1:-1)};
}
/* ── PDF ── */
async function pdf(c,p){
 const t=S.tok,url=fix(c.pdfUrl||c.fileUrl);loading(1,'جاري تحميل الملف…');
 try{
  if(!window.pdfjsLib)await new Promise((a,b)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';s.onload=a;s.onerror=b;document.head.appendChild(s)});
  pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';
  const d=await pdfjsLib.getDocument({url,cMapUrl:PDFCDN+'cmaps/',cMapPacked:true,standardFontDataUrl:PDFCDN+'standard_fonts/'}).promise;
  if(t!==S.tok)return;const n=d.numPages,p1=await d.getPage(1),v1=p1.getViewport({scale:1});
  const W=Math.min(stage.clientWidth-16,900)*P.pz,w=h('div','pdfw');w.style.width=(W+16)+'px';
  const io=S.io=new IntersectionObserver(es=>es.forEach(async en=>{
   if(!en.isIntersecting)return;const el=en.target;io.unobserve(el);
   const pg=await d.getPage(+el.dataset.n);if(t!==S.tok)return;const sc=W/pg.getViewport({scale:1}).width,dpr=Math.min(devicePixelRatio||1,2.5),vp=pg.getViewport({scale:sc*dpr});
   const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;el.style.height=vp.height/dpr+'px';el.appendChild(cv);
   pg.render({canvasContext:cv.getContext('2d'),viewport:vp});
  }),{root:stage,rootMargin:'900px 0px'});
  for(let i=1;i<=n;i++){const e=h('div','pp');e.dataset.n=i;e.style.width=W+'px';e.style.height=W*v1.height/v1.width+'px';w.appendChild(e);io.observe(e)}
  stage.appendChild(w);loading(0);scrollProg(q=>lbl(`${Math.round(q/100*(n-1))+1} / ${n}`));lbl(`1 / ${n}`);restore(p);
 }catch(e){if(t===S.tok)loading(1,'تعذّر تحميل الملف (قد يكون السبب CORS أو رابط غير صالح).',url)}
}
/* ── رواية ── */
function novel(c,p){
 const txt=String(c.novelText||c.novelContent||c.content||''),a=h('article','nv');
 const title=S.chs&&c.title?c.title:'';if(title)a.appendChild(h('h2','',title));
 txt.split(/\n+/).map(s=>s.trim()).filter(Boolean).forEach(s=>a.appendChild(h('p','',s)));
 stage.appendChild(a);S.paras=[...a.querySelectorAll('p')];typo();
 scrollProg(q=>lbl(Math.round(q)+'%'));lbl('0%');restore(p);
 stage.onclick=()=>R.classList.toggle('hide');
}
const typo=()=>{const a=stage.querySelector('.nv');if(a){a.style.setProperty('--fs',P.fs+'px');a.style.setProperty('--lh',P.lh);a.style.setProperty('--ff',P.ff)}};
/* ── قراءة صوتية للنص (TTS) ── */
function tts(){
 if(!('speechSynthesis'in window))return toast('متصفحك لا يدعم القراءة الصوتية');
 if(S.tts)return stopTTS();
 const top=stage.scrollTop;let k=S.paras.findIndex(p=>p.offsetTop+p.offsetHeight>top+70);S.ti=Math.max(0,k);S.tts=1;S.pz=0;dock.classList.add('on');dockUI();speak();
}
function speak(){
 if(!S||!S.tts)return;const p=S.paras[S.ti];if(!p)return stopTTS();
 S.paras.forEach(x=>x.classList.remove('on'));p.classList.add('on');
 stage.scrollTo({top:p.offsetTop-stage.clientHeight/3,behavior:'smooth'});
 const id=S.sid=(S.sid||0)+1,u=new SpeechSynthesisUtterance(p.textContent);u.lang='ar-SA';u.rate=P.sp;
 const v=speechSynthesis.getVoices().find(v=>/^ar/i.test(v.lang));if(v)u.voice=v;
 u.onend=()=>{if(S&&S.tts&&S.sid===id&&!S.pz){S.ti++;speak()}};
 speechSynthesis.cancel();speechSynthesis.speak(u);
}
function stopTTS(quiet){
 if(!S)return;S.tts=0;S.sid=(S.sid||0)+1;try{speechSynthesis.cancel()}catch(e){}
 (S.paras||[]).forEach(x=>x.classList.remove('on'));if(!quiet)dock.classList.remove('on');
}
function dockUI(){$('[data-a=dpp]').innerHTML=sv(S.pz?'play':'pause');$('[data-a=dsp]').textContent='×'+P.sp}
/* ── صوت ── */
function audio(c,p){
 const src=fix(c.audioUrl||c.fileUrl||c.pdfUrl),a=S.au=new Audio();a.preload='metadata';a.src=src;a.playbackRate=P.sp;
 const w=h('div','ap'),cover=c.cover||S.o.cover||'';
 w.innerHTML=`<div class="cv"${cover?` style="background-image:url('${esc(cover).replace(/'/g,'%27')}')"`:''}></div><h3>${esc(S.o.title||c.title||'')}</h3>
 <input type="range" min="0" max="1000" value="0" style="width:100%"><div class="tm"><span class="t1">0:00</span><span class="t2">0:00</span></div>
 <div class="ctl"><button class="ib" data-a="a-15" aria-label="رجوع 15 ثانية">${sv('f15')}</button><button class="big" data-a="a-pp" aria-label="تشغيل">${sv('play')}</button><button class="ib" data-a="a+15" aria-label="تقدّم 15 ثانية">${sv('b15')}</button></div>
 <div class="row"><button class="chip" data-a="a-sp">×${P.sp}</button><button class="chip" data-a="a-sl">مؤقّت النوم</button></div>`;
 stage.appendChild(w);const rg=w.querySelector('input'),pp=w.querySelector('.big'),t1=w.querySelector('.t1'),t2=w.querySelector('.t2'),sp=w.querySelector('[data-a=a-sp]'),sl=w.querySelector('[data-a=a-sl]');
 const f=s=>{s=Math.max(0,s|0);return(s/60|0)+':'+String(s%60).padStart(2,'0')};
 S.ap={a,pp,sp,sl,rg};
 a.onloadedmetadata=()=>{t2.textContent=f(a.duration);if(p>1&&p<99)a.currentTime=p/100*a.duration;sess(c)};
 a.ontimeupdate=()=>{if(!a.duration)return;t1.textContent=f(a.currentTime);rg.value=a.currentTime/a.duration*1000;prog(a.currentTime/a.duration*100)};
 a.onplay=()=>pp.innerHTML=sv('pause');a.onpause=()=>pp.innerHTML=sv('play');
 a.onended=()=>{if(S.sleepEnd)return;if(!chap(1))toast('انتهى التسجيل')};
 a.onerror=()=>loading(1,'تعذّر تشغيل الملف الصوتي.',src);
 rg.oninput=()=>{if(a.duration)a.currentTime=rg.value/1000*a.duration};
}
function sess(c){
 if(!('mediaSession'in navigator))return;try{const a=S.ap.a;
  navigator.mediaSession.metadata=new MediaMetadata({title:S.o.title||c.title||'',artist:'MangaVerse',artwork:(c.cover||S.o.cover)?[{src:c.cover||S.o.cover,sizes:'512x512'}]:[]});
  navigator.mediaSession.setActionHandler('play',()=>a.play());navigator.mediaSession.setActionHandler('pause',()=>a.pause());
  navigator.mediaSession.setActionHandler('seekbackward',()=>a.currentTime-=15);navigator.mediaSession.setActionHandler('seekforward',()=>a.currentTime+=15);
 }catch(e){}
}
function sleep(){
 const o=[0,15,30,60,-1],i=(o.indexOf(S.sleep||0)+1)%o.length,v=o[i];S.sleep=v;S.sleepEnd=v===-1;S.tmr.forEach(clearTimeout);S.tmr=[];
 if(v>0)S.tmr.push(setTimeout(()=>{S.ap&&S.ap.a.pause();toast('أُوقف التشغيل (مؤقّت النوم)')},v*60000));
 S.ap.sl.textContent=v===0?'مؤقّت النوم':v===-1?'عند نهاية التسجيل':'إيقاف بعد '+v+' د';S.ap.sl.classList.toggle('on',v!==0);
}
/* ───────── الفصول والإعدادات ───────── */
function chap(d){
 if(!S.chs)return false;const n=S.ci+d;if(n<0||n>=S.chs.length)return false;
 LS.s(pk(),S.pct);S.ci=n;load();return true;
}
function panel(w){
 drawer.classList.toggle('on',w==='ch');sheet.classList.toggle('on',w==='set');$('.scrim').classList.toggle('on',!!w);
 if(w==='ch'){
  drawer.innerHTML='<h4>الفصول</h4>'+S.chs.map((c,i)=>{const q=LS.g('mvr_'+S.key+'_'+i,0);
   return`<button class="ci${i===S.ci?' on':''}" data-a="go" data-i="${i}"><span>${esc(c.title||'الفصل '+(i+1))}</span><small>${q>95?'✓ مكتمل':q>3?Math.round(q)+'%':''}</small></button>`}).join('');
  const on=drawer.querySelector('.on');if(on)on.scrollIntoView({block:'center'});
 }
 if(w==='set')sheetUI();
}
function sheetUI(){
 const ch=(k,v,t)=>`<button class="chip${P[k]==v?' on':''}" data-k="${k}" data-v="${v}">${t}</button>`;
 const rg=(k,min,max,st,t)=>`<div class="rg"><span class="lbl">${t}</span><input type="range" min="${min}" max="${max}" step="${st}" value="${P[k]}" data-k="${k}"></div>`;
 let x=`<div><label>المظهر</label><div class="row">${[['dark','#0d0a14'],['sepia','#f0e4cb'],['light','#fbfaf8']].map(([v,c])=>`<button class="sw${P.t===v?' on':''}" style="background:${c}" data-k="t" data-v="${v}" aria-label="${v}"></button>`).join('')}</div></div>`;
 if(S.m==='images')x+=`<div><label>طريقة القراءة</label><div class="row">${ch('im','scroll','عمودي (ويبتون)')}${ch('im','rtl','صفحات ← يمين لليسار')}${ch('im','ltr','صفحات → يسار لليمين')}</div></div>`+(P.im==='scroll'?`<div><label>عرض الصفحة</label>${rg('w',420,1100,20,P.w+'px')}</div>`:'<div><label>تكبير الصفحة</label><div class="row"><span style="color:var(--mut);font-size:13px">انقر مرتين على الصفحة للتكبير، وانقر على الحافتين للتنقّل</span></div></div>');
 if(S.m==='pdf')x+=`<div><label>التكبير</label><div class="row">${[.8,1,1.3,1.6].map(v=>ch('pz',v,Math.round(v*100)+'%')).join('')}</div></div>`;
 if(S.m==='novel')x+=`<div><label>الخط</label><div class="row">${[['Tajawal','تجوال'],['Amiri','أميري'],['Noto Naskh Arabic','نسخ']].map(([v,t])=>ch('ff',v,t)).join('')}</div></div><div><label>حجم الخط</label>${rg('fs',14,34,1,P.fs+'px')}</div><div><label>تباعد الأسطر</label>${rg('lh',1.4,2.8,.1,P.lh)}</div><div><label>سرعة القراءة الصوتية</label><div class="row">${[.75,1,1.25,1.5].map(v=>ch('sp',v,'×'+v)).join('')}</div></div>`;
 if(S.m==='audio')x+=`<div><label>سرعة التشغيل</label><div class="row">${[.75,1,1.25,1.5,2].map(v=>ch('sp',v,'×'+v)).join('')}</div></div>`;
 sheet.innerHTML=x;
}
const RELOAD={im:1,w:1,pz:1};
function setP(k,v,live){
 P[k]=isNaN(v)||k==='ff'||k==='t'||k==='im'?v:+v;LS.s('mvr_p',P);R.dataset.t=P.t;
 if(S.m==='novel')typo();
 if(k==='sp'){if(S.ap)S.ap.a.playbackRate=P.sp;if(S.tts){dockUI();speak()}}
 if(live){const l=sheet.querySelector(`[data-k=${k}]`).parentNode.querySelector('.lbl');if(l)l.textContent=k==='w'?P.w+'px':k==='fs'?P.fs+'px':P.lh;if(RELOAD[k]){clearTimeout(setP.t);setP.t=setTimeout(rl,350)}return}
 if(RELOAD[k])rl();sheetUI();
}
function rl(){LS.s(pk(),S.pct);load()}
/* ───────── الأحداث ───────── */
function act(a,b){
 const A=S&&S.ap;
 switch(a){
  case'close':return close();
  case'scrim':return panel(0);
  case'ch':return panel('ch');case'set':return panel('set');
  case'go':panel(0);return(S.ci=+b.dataset.i,load());
  case'prev':return chap(-1);case'next':return chap(1);
  case'tts':return tts();
  case'dpp':if(S.pz){S.pz=0;speak()}else{S.pz=1;speechSynthesis.cancel();S.sid++}return dockUI();
  case'dsp':P.sp=P.sp>=1.5?.75:P.sp+.25;LS.s('mvr_p',P);dockUI();if(!S.pz)speak();return;
  case'dstop':return stopTTS();
  case'a-pp':return A.a.paused?A.a.play().catch(()=>toast('اضغط تشغيل مرة أخرى')):A.a.pause();
  case'a-15':return A.a.currentTime-=15;case'a+15':return A.a.currentTime+=15;
  case'a-sp':P.sp=P.sp>=2?.75:P.sp>=1.5?2:P.sp+.25;LS.s('mvr_p',P);A.a.playbackRate=P.sp;A.sp.textContent='×'+P.sp;return;
  case'a-sl':return sleep();
 }
}
function key(e){
 if(!S)return;const k=e.key;
 if(k==='Escape'){drawer.classList.contains('on')||sheet.classList.contains('on')?panel(0):close()}
 else if(S.m==='images'&&S.step){const rtl=P.im==='rtl';if(k==='ArrowLeft')S.step(rtl?1:-1);else if(k==='ArrowRight')S.step(rtl?-1:1)}
 else if(S.m==='audio'&&S.ap){if(k===' '){e.preventDefault();act('a-pp')}else if(k==='ArrowLeft')S.ap.a.currentTime+=15;else if(k==='ArrowRight')S.ap.a.currentTime-=15}
}
/* ───────── الواجهة العامة + التوافق مع المنصة الحالية ───────── */
const API={v:2,open,close,isOpen:()=>!!S};
window.MVReader=API;
function hook(){
 window.MangaReaderOpen=o=>open(o);
 window.openNovelReader=(w,chs,i)=>open({mode:'novel',novelText:w&&w.novelContent,title:w&&w.title,workId:w&&w.id,cover:w&&w.coverUrl,chapters:chs&&chs.length?chs:null,chapterIdx:i||0});
}
hook();addEventListener('load',hook);
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a.wa-audio');if(!a)return;
 const u=a.href;if(!AUD.test(u)&&!/supabase/.test(u))return;
 e.preventDefault();e.stopPropagation();const w=window._wd||{};
 open({mode:'audio',audioUrl:u,title:w.title||'مقطع صوتي',cover:w.coverUrl,workId:(w.id||u)+'_audio'});
},true);
})();
