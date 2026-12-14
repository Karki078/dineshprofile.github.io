/* =====================================================================
   DINESH KARKI PORTFOLIO - script.js
   Your content lives in data/content.json and is edited from admin.html.
   Everything here is the site logic; you do not need to edit this file.
   ===================================================================== */
(function(){
'use strict';
var PREVIEW=/[?&]preview=1/.test(location.search);
function getData(){
 if(PREVIEW){var d=null;try{d=JSON.parse(localStorage.getItem('dk-draft'))}catch(e){}
  if(d){var b=document.createElement('div');b.className='pvbar';b.textContent='Preview: unpublished changes, only visible on this browser';document.body.appendChild(b);return Promise.resolve(d)}}
 return fetch('./data/content.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()});
}
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var page=document.body.dataset.page,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bgs(u){return u?' style="background-image:url(\''+esc(u)+'\');background-size:cover;background-position:center"':''}
function off(u){return !u||u==='#'}
function tags(a){return(a||[]).map(function(x){return '<span class="tg">'+esc(x)+'</span>'}).join('')}
var ICONS={
 helpdesk:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M17 20c0 1-2 2-5 2"/>',
 cloud:'<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/><path d="m9.5 13.5 2 2 3.5-4"/>',
 network:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5l-5.5 5.5M12 11.5l5.5 5.5"/>',
 shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M9 11h6M9 14.5h6"/>',
 server:'<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01"/>',
 device:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8M10 17h4"/>'};
function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[k]||ICONS.cloud)+'</svg>'}


getData().then(start).catch(function(e){console.error(e);var p=document.createElement('p');p.className='ldfail';p.textContent='The site content could not be loaded. Please open the site from its web address (not by double-clicking the file).';document.body.insertBefore(p,document.body.firstChild)});
function start(D){
/* ---------- theme, text and images from data/content.json ---------- */
var THEMES={charcoal:1,midnight:1,purple:1,emerald:1},root=document.documentElement;
root.dataset.theme=THEMES[D.theme]?D.theme:'charcoal';
try{localStorage.setItem('dk-theme',root.dataset.theme)}catch(e){}
var T=D.text||{},IM=D.images||{};
$$('[data-t]').forEach(function(e){if(T[e.dataset.t]!=null)e.textContent=T[e.dataset.t]});
$$('[data-t-num]').forEach(function(e){var v=T[e.dataset.tNum],m=v&&String(v).match(/^([\d.]+)(.*)$/);if(m){e.dataset.to=m[1];e.dataset.dec=(m[1].split('.')[1]||'').length;e.dataset.suffix=m[2]}});
$$('img[data-img]').forEach(function(i){var u=IM[i.dataset.img];if(u)i.src=u});
if(PREVIEW)$$('a[href^="./"]').forEach(function(a){var h=a.getAttribute('href');if(/\.html/.test(h))a.setAttribute('href',h.replace(/(\.html)/,'$1?preview=1'))});

/* ---------- contact details (edit them once in SITE_DATA.contact) ---------- */
var K=D.contact,dg=function(v){return String(v||'').replace(/\D/g,'')};
$$('a[data-c="email"]').forEach(function(a){a.href='mailto:'+K.email});
$$('[data-ct="email"]').forEach(function(e){e.textContent=K.email});
$$('[data-ct="phone"]').forEach(function(e){e.textContent=K.phone});
$$('a[data-c="tel"]').forEach(function(a){a.href='tel:+'+dg(K.phone)});
$$('a[data-c="wa"]').forEach(function(a){a.href='https://wa.me/'+dg(K.whatsapp)});
$$('a[data-c="linkedin"]').forEach(function(a){a.href=K.linkedin});
$$('a[data-c="github"]').forEach(function(a){if(K.github)a.href=K.github;else a.hidden=true});
$$('a[data-c="resume"]').forEach(function(a){a.href=D.resume||'./assets/Dinesh-Resume.pdf'});

/* ---------- shared bits ---------- */
var nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
addEventListener('scroll',function(){nav.classList.toggle('solid',scrollY>30)},{passive:true});
burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
$('#yr').textContent=new Date().getFullYear();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
function modal(){return {pm:$('#pm'),lb:$('#lb')}}

/* ---------- HOME ---------- */
if(page==='home'){
 $('.services').innerHTML=D.services.map(function(s){return '<article class="card rv">'+svg(s.icon)+'<h3>'+esc(s.title)+'</h3><p>'+esc(s.short)+'</p></article>'}).join('');
 $('.work').innerHTML=D.projects.slice(0,6).map(function(p){return '<a href="./portfolio.html#project-'+esc(p.id)+'" class="tile rv"><span class="bg '+esc(p.g)+'"'+bgs(p.img)+'></span><span class="cap"><b>'+esc(p.title)+'</b>'+esc(p.line)+'</span></a>'}).join('');
 var mt=$('#mt');mt.innerHTML=D.brands.map(function(b){return '<span>'+esc(b)+'</span>'}).join('');mt.innerHTML+=mt.innerHTML;
 var track=$('.track'),slides=$$('.slide'),dots=$('#dots'),i=0,timer;
 slides.forEach(function(_,n){var d=document.createElement('i');d.addEventListener('click',function(){go(n,true)});dots.appendChild(d)});
 function go(n,user){i=(n+slides.length)%slides.length;track.style.transform='translateX(-'+i*100+'%)';$$('i',dots).forEach(function(d,k){d.classList.toggle('on',k===i)});if(user)restart()}
 function restart(){clearInterval(timer);if(!reduce)timer=setInterval(function(){go(i+1)},6000)}
 $('#prev').onclick=function(){go(i-1,true)};$('#next').onclick=function(){go(i+1,true)};go(0);restart();
}

/* ---------- SERVICES ---------- */
if(page==='services'){
 $('.svcgrid').innerHTML=D.services.map(function(s){return '<article class="card svc rv">'+svg(s.icon)+'<h3>'+esc(s.title)+'</h3><p>'+esc(s.desc)+'</p>'+(s.proof?'<p class="proof"><b>Proof:</b> '+esc(s.proof)+'</p>':'')+'<div class="price"><span>Starting at</span><strong>'+esc(s.price)+'</strong></div><a class="rb" href="./contact.html">Get a quote</a></article>'}).join('')}

/* ---------- ABOUT ---------- */
if(page==='about'){
 var n=0;$('#skills').innerHTML=D.skills.map(function(g){return '<article class="card rv"><h3>'+esc(g[0])+'</h3>'+g[1].map(function(k){return '<div class="sr"><span>'+esc(k[0])+'</span><div class="bar" role="img" aria-label="'+esc(k[0])+' skill level"><i style="--w:'+k[1]+'%;transition-delay:'+(.25+(n++%5)*.12)+'s"></i></div></div>'}).join('')+'</article>'}).join('');
 $('#awards').innerHTML=D.awards.map(function(a){return '<article class="card rv">'+svg('trophy')+'<h3>'+esc(a.title)+'</h3><p class="sm">'+esc([a.issuer,a.year].filter(Boolean).join(' · '))+'</p><p>'+esc(a.desc)+'</p></article>'}).join('');
 $('#awardsSec').hidden=!D.awards.length}

/* ---------- PORTFOLIO ---------- */
if(page==='portfolio'){
 var P=D.projects,L=D.learning,C=D.certs;
 $('#projGrid').innerHTML=P.map(function(p,i){return '<button class="tile pc" data-i="'+i+'" aria-label="Open project: '+esc(p.title)+'"><span class="bg '+esc(p.g)+'"'+bgs(p.img)+'></span><span class="cap"><b>'+esc(p.title)+'</b>'+esc(p.line)+'</span></button>'}).join('');
 $('#learnBox').innerHTML='<div class="card"><h3>TryHackMe</h3><p class="big">'+esc(L.rooms)+'</p><p>Rooms completed</p><a class="rb'+(off(L.profile)?' off':'')+'" href="'+esc(L.profile||'#')+'" target="_blank" rel="noopener"'+(off(L.profile)?' aria-disabled="true"':'')+'>View profile</a></div>'+
  '<div class="card"><h3>Areas covered</h3><div class="tags">'+tags(L.areas)+'</div><p class="sm">'+esc(L.other)+'</p></div>'+
  '<div class="card"><h3>Selected write-ups</h3><ul class="ev">'+L.wr.map(function(w){return '<li><a class="'+(off(w.u)?'off':'')+'" href="'+esc(w.u||'#')+'">'+esc(w.t)+'</a></li>'}).join('')+'</ul></div>';
 $('#certGrid').innerHTML=C.map(function(c){return '<article class="card pc"><img class="badge" src="'+esc(c.badge)+'" alt="" width="72" height="72"><span class="tg samp">'+esc(c.status)+'</span><h3>'+esc(c.n)+'</h3><p><b>Why:</b> '+esc(c.why)+'</p><div class="tags">'+tags(c.a)+'</div><a class="rb'+(off(c.u)?' off':'')+'" href="'+esc(c.u||'#')+'" target="_blank" rel="noopener">Certificate link</a></article>'}).join('');
 var tabs=$$('#tabs button'),ind=$('#ind'),ids={projects:'p-projects',learning:'p-learning',certs:'p-certs'};
 function moveInd(b){ind.style.width=b.offsetWidth+'px';ind.style.transform='translateX('+b.offsetLeft+'px)'}
 function reveal(panel){$$('.pc,.learn .card',panel).forEach(function(el,i){el.classList.remove('in');el.classList.add('rv');el.style.transitionDelay=(i*.09)+'s';io.observe(el)})}
 function show(k,push){tabs.forEach(function(b){var on=b.dataset.tab===k;b.setAttribute('aria-selected',on);if(on)moveInd(b)});
  Object.keys(ids).forEach(function(x){var el=document.getElementById(ids[x]);el.hidden=x!==k;if(x===k){el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap');reveal(el)}});
  if(push)history.replaceState(null,'','#'+k)}
 tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.tab,true)})});
 addEventListener('resize',function(){moveInd($('#tabs [aria-selected=true]'))});
 show(ids[location.hash.slice(1)]?location.hash.slice(1):'projects');
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){moveInd($('#tabs [aria-selected=true]'))});
 var pm=$('#pm');
 var blk=function(h,t){return '<div class="blk"><h4>'+h+'</h4><p>'+esc(t)+'</p></div>'};
 var openP=function(i){var p=P[i],b=function(k,l){var u=p[k];return '<a class="rb'+(off(u)?' off':'')+'" href="'+esc(u||'#')+'" target="_blank" rel="noopener"'+(off(u)?' aria-disabled="true" title="Link not added yet"':'')+'>'+l+'</a>'};
  $('#pmBody').innerHTML='<div class="pimg '+esc(p.g)+'"'+bgs(p.img)+'></div><div class="pin"><h2 id="pmT">'+esc(p.title)+'</h2><p class="lede">'+esc(p.line)+'</p><div class="bgrid">'+blk('What was the project?',p.what)+blk('Why I did it',p.why)+blk('Objective',p.obj)+blk('What I actually did',p.did)+blk('Skills I developed',p.skills)+blk('Outcome',p.out)+blk('Real-world relevance',p.rel)+'<div class="blk"><h4>Tools and technologies</h4><div class="tags">'+tags(p.tools)+'</div></div></div><div class="blk"><h4>Evidence</h4><ul class="ev">'+p.ev.map(function(e){return '<li>'+esc(e)+'</li>'}).join('')+'</ul></div><div class="rbs">'+b('github','GitHub repository')+b('shots','Screenshots')+b('writeup','Write-up')+b('demo','Demo')+b('docs','Technical documentation')+'</div></div>';
  pm.showModal();pm.scrollTop=0};
 $('#projGrid').addEventListener('click',function(e){var c=e.target.closest('.pc');if(c)openP(+c.dataset.i)});
 $('#pmX').onclick=function(){pm.close()};pm.addEventListener('click',function(e){if(e.target===pm)pm.close()});
 var hm=location.hash.match(/^#project-(.+)$/);if(hm){var ix=P.map(function(q){return q.id}).indexOf(hm[1]);if(ix>=0)openP(ix)}
}

/* ---------- GALLERY ---------- */
if(page==='gallery'){
 var G=D.gallery,CAT={net:'Networking & Firewalls',cloud:'Cloud & M365 Admin',hw:'Hardware & Deployment'};
 var YT=/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/,VM=/vimeo\.com\/(?:video\/)?(\d+)/;
 var embed=function(u){var m=(u||'').match(YT);if(m)return 'https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1&rel=0';m=(u||'').match(VM);return m?'https://player.vimeo.com/video/'+m[1]+'?autoplay=1':''};
 var thumb=function(it){if(it.img)return it.img;var m=(it.link||'').match(YT);return m?'https://img.youtube.com/vi/'+m[1]+'/hqdefault.jpg':''};
 var PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
 $('#gGrid').innerHTML=G.map(function(it,n){var t=thumb(it),v=it.type==='video';return '<button type="button" class="gc rv" data-i="'+n+'" aria-label="Open '+esc(it.title)+'"><span class="gm">'+(t?'<img src="'+esc(t)+'" alt="" loading="lazy">':'<span class="gph g'+(n%6+1)+' a'+(n%3)+'"></span>')+(v?'<span class="play">'+PLAY+'</span><span class="vb">Video</span>':'')+'</span><span class="gb"><span class="tg">'+esc(CAT[it.cat]||'Other')+'</span><b>'+esc(it.title)+'</b><span>'+esc(it.desc)+'</span></span></button>'}).join('');
 var cards=$$('.gc'),gt=$$('#gtabs button'),gi=$('#gind'),vis=[];
 var match=function(it,f){return f==='all'||(f==='video'?it.type==='video':it.cat===f)};
 var mv=function(b){gi.style.width=b.offsetWidth+'px';gi.style.transform='translateX('+b.offsetLeft+'px)'};
 var showG=function(f){vis=[];var k=0;gt.forEach(function(b){var on=b.dataset.f===f;b.setAttribute('aria-selected',on);if(on)mv(b)});
  cards.forEach(function(c,n){var ok=match(G[n],f);c.hidden=!ok;c.classList.remove('in');if(ok){vis.push(n);c.style.transitionDelay=(k++%9*.07)+'s';io.observe(c)}});$('#gEmpty').hidden=vis.length>0};
 gt.forEach(function(b){b.addEventListener('click',function(){showG(b.dataset.f)})});
 addEventListener('resize',function(){mv($('#gtabs [aria-selected=true]'))});
 showG('all');if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){mv($('#gtabs [aria-selected=true]'))});
 var lb=$('#lb'),body=$('#lbBody'),pos=0;
 var media=function(it){var t=thumb(it);
  if(it.type==='video'){if(it.video)return '<video controls autoplay playsinline preload="metadata" src="'+esc(it.video)+'"'+(t?' poster="'+esc(t)+'"':'')+'></video>';var e=embed(it.link);if(e)return '<iframe src="'+esc(e)+'" title="'+esc(it.title)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';return '<div class="lbph">No video has been added to this item yet.</div>'}
  return t?'<img src="'+esc(t)+'" alt="'+esc(it.title)+'">':'<div class="lbph">Image coming soon.</div>'};
 var openG=function(p){pos=p;var it=G[vis[p]];body.innerHTML='<div class="lbm">'+media(it)+'</div><div class="lbc"><span class="tg">'+esc(CAT[it.cat]||'Other')+'</span><h3>'+esc(it.title)+'</h3><p>'+esc(it.desc)+'</p>'+(it.type!=='video'&&it.img?'<a class="rb" href="'+esc(it.img)+'" target="_blank" rel="noopener">Open full size</a>':'')+'</div>';
  if(!lb.open)lb.showModal();$('#lbP').hidden=$('#lbN').hidden=vis.length<2};
 var step=function(d){openG((pos+d+vis.length)%vis.length)};
 $('#gGrid').addEventListener('click',function(e){var c=e.target.closest('.gc');if(c)openG(vis.indexOf(+c.dataset.i))});
 $('#lbX').onclick=function(){lb.close()};$('#lbP').onclick=function(){step(-1)};$('#lbN').onclick=function(){step(1)};
 lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
 lb.addEventListener('keydown',function(e){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
 lb.addEventListener('close',function(){body.innerHTML=''});
}

/* ---------- CONTACT (Formspree) ---------- */
if(page==='contact'){
 var cb=$('#copy'),cm=$('#copied');
 cb.addEventListener('click',function(){var done=function(t){cm.textContent=t;setTimeout(function(){cm.textContent=''},2500)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(K.email).then(function(){done('Email copied')},function(){done(K.email)});else done(K.email)});
 var f=$('#cf'),m=$('#fmsg');
 f.addEventListener('submit',function(e){
  e.preventDefault();m.style.color='';
  if(!f.checkValidity()){f.reportValidity();return}
  var act=f.getAttribute('action');
  if(/YOUR_FORM_ID/.test(act)){m.style.color='#ff9a8f';m.textContent='This form is not connected yet. Please email me directly at '+K.email+'.';return}
  m.textContent='Sending…';
  fetch(act,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(r){
   if(!r.ok)throw 0;f.reset();m.style.color='#5be08f';m.textContent='Thank you! Your message was sent. I will reply soon.'}).catch(function(){m.style.color='#ff9a8f';m.textContent='Sorry, the message could not be sent. Please email me at '+K.email+'.'})})
}

/* ---------- reveal on scroll (runs last, after content is built) ---------- */
$$('.rv').forEach(function(el){var sibs=$$('.rv',el.parentElement).filter(function(s){return s.parentElement===el.parentElement});if(!el.style.transitionDelay)el.style.transitionDelay=(sibs.indexOf(el)%8*.1)+'s';io.observe(el)});
function count(el){var to=parseFloat(el.dataset.to),dec=+el.dataset.dec||0,suf=el.dataset.suffix||'',t0=null,d=1800;
 if(reduce){el.textContent=to.toFixed(dec)+suf;return}
 (function step(t){t0=t0||t;var p=Math.min((t-t0)/d,1),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(step)})(performance.now())}
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});
$$('.num').forEach(function(n){co.observe(n)});
}
})();
