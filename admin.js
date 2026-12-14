/* Admin Panel: edits data/content.json and publishes it to your GitHub repository (which GitHub Pages serves). */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var PBK=120000,enc=new TextEncoder(),dec=new TextDecoder();
var PG={index:'Home page',about:'About page',services:'Services page',portfolio:'Portfolio page',gallery:'Gallery page',contact:'Contact page'};
var THEMES={charcoal:['Charcoal Orange','#18191c','#202228','#ff6a1a','#2f8bff'],midnight:['Midnight Blue','#0b1220','#121b2e','#0ea5e9','#6366f1'],purple:['Slate Purple','#1a1824','#232131','#8b5cf6','#ec4899'],emerald:['Emerald Dark','#0e1a16','#15251f','#059669','#f5b83d']};
var ICON_KEYS=['helpdesk','cloud','network','shield','server','device','mail','user'];
var NAV=[['home','Dashboard'],['h','Pages (edit text)'],['t:index','Home page'],['t:about','About page'],['t:services','Services page'],['t:portfolio','Portfolio page'],['t:gallery','Gallery page'],['t:contact','Contact page'],['t:global','Footer (all pages)'],
 ['h','Features'],['services','Services & prices'],['projects','Portfolio projects'],['gallery','Work gallery'],['extras','Learning & certifications'],['awards','Awards & achievements'],['skills','Skill bars'],['brands','Brands'],['contact','Contact & social'],['images','Images & files'],['theme','Colour themes'],
 ['h','Settings'],['connect','Publish to live site'],['account','Account & password']];
var A=null,C=null,PUB='',D={},pw='',TOKEN='',GH=loadGH(),cur='home',tm;
/* ---------- crypto helpers ---------- */
function hex2b(h){return new Uint8Array(h.match(/../g).map(function(x){return parseInt(x,16)}))}
function b2hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')}
function pbk(p,salt){return crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:PBK},k,256)})}
function aes(bits,usage){return crypto.subtle.importKey('raw',bits,'AES-GCM',false,[usage])}
function encToken(t,p){var s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return pbk(p,s).then(function(b){return aes(b,'encrypt')}).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,enc.encode(t))}).then(function(d){return{s:b2hex(s),iv:b2hex(iv),d:b2hex(d)}})}
function decToken(o,p){return pbk(p,hex2b(o.s)).then(function(b){return aes(b,'decrypt')}).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:hex2b(o.iv)},k,hex2b(o.d))}).then(function(d){return dec.decode(d)})}
function b64(str){var b=enc.encode(str),s='';for(var i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)}
/* ---------- GitHub connection ---------- */
function loadGH(){try{var g=JSON.parse(localStorage.getItem('dk-gh'));if(g)return g}catch(e){}
 var h=location.hostname,o='',r='';if(/\.github\.io$/.test(h)){o=h.split('.')[0];var seg=location.pathname.split('/')[1];r=seg&&!/\.html$/.test(seg)?seg:o+'.github.io'}
 return{owner:o,repo:r,branch:'main',enc:null}}
function saveGH(){localStorage.setItem('dk-gh',JSON.stringify(GH))}
function api(method,path,body){return fetch('https://api.github.com/repos/'+GH.owner+'/'+GH.repo+'/contents/'+path+(method==='GET'?'?ref='+encodeURIComponent(GH.branch):''),{method:method,headers:{Authorization:'Bearer '+TOKEN,Accept:'application/vnd.github+json'},body:body?JSON.stringify(Object.assign({branch:GH.branch},body)):undefined})}
function ghErr(s,j){return new Error(s===401?'GitHub rejected the token. Create a new one and reconnect.':s===403?'GitHub says no permission. The token needs "Contents: Read and write" for this repository.':s===404?'Repository or branch not found. Check the owner, repository and branch names.':'GitHub error '+s+': '+((j&&j.message)||''))}
function put(path,content64,msg){return api('GET',path).then(function(r){if(r.status===404)return null;if(!r.ok)return r.json().then(function(j){throw ghErr(r.status,j)});return r.json()}).then(function(j){var b={message:msg,content:content64};if(j&&j.sha)b.sha=j.sha;return api('PUT',path,b)}).then(function(r){if(!r.ok)return r.json().then(function(j){throw ghErr(r.status,j)});return r.json()})}
/* ---------- status, draft, publish ---------- */
function st(m,c){var s=$('#st');s.textContent=m;s.className=c||''}
function saveDraft(){try{localStorage.setItem('dk-draft',JSON.stringify(C))}catch(e){st('This browser is full. Publish now to free space.','warn')}}
function dirty(){st('Unpublished changes. Press Save & Publish.','warn');clearTimeout(tm);tm=setTimeout(saveDraft,300)}
function walk(o,fn){for(var k in o){var v=o[k];if(typeof v==='string'&&v.indexOf('data:')===0)fn(o,k,v);else if(v&&typeof v==='object')walk(v,fn)}}
function uploadData(){var list=[];walk(C,function(o,k,v){list.push([o,k,v])});var seq=Promise.resolve();
 list.forEach(function(it){seq=seq.then(function(){var m=it[2].match(/^data:([\w\/+.-]+);base64,(.*)$/);if(!m)return;var ext=m[1]==='application/pdf'?'pdf':'jpg',name='assets/uploads/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'.'+ext;st('Uploading '+name.split('/').pop()+'…');return put(name,m[2],'Upload '+name).then(function(){it[0][it[1]]='./'+name})})});return seq}
function publish(){saveDraft();
 if(!TOKEN){st('Saved as a preview on this browser. Connect GitHub to make it live.','warn');go('connect');return Promise.resolve()}
 st('Publishing…');
 return uploadData().then(function(){st('Publishing content…');return put('data/content.json',b64(JSON.stringify(C,null,1)),'Update site content from Admin Panel')}).then(function(){PUB=JSON.stringify(C);saveDraft();st('Published. Your live site updates in about 1 to 2 minutes.')}).catch(function(e){st(e.message||'Could not publish','bad')})}
function logout(){pw='';TOKEN='';$('#app').hidden=true;$('#login').hidden=false}
/* ---------- form helpers ---------- */
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function F(label,val,set,o){o=o||{};var w=el('<label class="fld"><span></span>'+(o.area?'<textarea rows="'+(o.rows||3)+'"></textarea>':'<input>')+'</label>');w.firstChild.textContent=label;var i=w.lastChild;if(o.type)i.type=o.type;i.value=val==null?'':val;i.addEventListener('input',function(){set(i.value);dirty()});return w}
function L(label,arr,set){return F(label,(arr||[]).join('\n'),function(v){set(v.split('\n').map(function(x){return x.trim()}).filter(Boolean))},{area:1,rows:3})}
function SEL(label,o,key,opts){var w=el('<label class="fld"><span></span><select></select></label>'),s=w.lastChild;w.firstChild.textContent=label;opts.forEach(function(p){var op=document.createElement('option');op.value=p[0];op.textContent=p[1];s.appendChild(op)});s.value=o[key];s.onchange=function(){o[key]=s.value;dirty()};return w}
function readFile(file,max){return new Promise(function(res,rej){
 if(file.type==='application/pdf'){if(file.size>4e6)return rej(new Error('The PDF must be under 4 MB.'));var r=new FileReader();r.onload=function(){res(r.result)};r.readAsDataURL(file);return}
 var url=URL.createObjectURL(file),im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);var x=c.getContext('2d');x.fillStyle='#18191c';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.85))};im.onerror=function(){rej(new Error('That file is not a picture I can read.'))};im.src=url})}
function IMG(label,get,set,accept){var w=el('<div class="imgf"><span class="lab"></span><div class="pv"></div><input type="file" accept="'+(accept||'image/png,image/jpeg,image/webp,image/gif')+'"> <button class="rb" type="button">Remove</button></div>');w.firstChild.textContent=label;var pv=w.children[1],isPdf=function(u){return /^data:application\/pdf|\.pdf$/.test(u)};
 function draw(){var u=get();pv.style.backgroundImage=u&&!isPdf(u)?'url("'+u+'")':'none';pv.textContent=u?(isPdf(u)?'File chosen':''):'Using placeholder'}
 draw();w.children[2].addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;readFile(f,1400).then(function(u){set(u);draw();dirty()}).catch(function(x){st(x.message,'bad')})});
 w.children[3].addEventListener('click',function(){set('');draw();dirty()});return w}
function sect(title,sub){var v=$('#view');v.innerHTML='';v.appendChild(el('<div><h2></h2><p class="sub"></p></div>'));v.firstChild.children[0].textContent=title;v.firstChild.children[1].textContent=sub||'';
 if(A&&A.isDefault)v.appendChild(el('<div class="warnbox"><b>Change the default login.</b> You are still using admin / Admin@123. Open "Account &amp; password" and set your own before the site goes live.</div>'));return v}
function item(title,fields,onRemove){var d=el('<details class="card"><summary></summary><div class="in"></div></details>');d.firstChild.textContent=title;fields.forEach(function(f){d.lastChild.appendChild(f)});
 if(onRemove){var b=el('<button class="rb rm" type="button">Remove</button>');b.onclick=function(){if(confirm('Remove this? It disappears from the live site after you publish.')){onRemove();dirty();go(cur)}};d.lastChild.appendChild(b)}return d}
function addBtn(t,fn){var b=el('<button class="btn sm" type="button"></button>');b.textContent=t;b.onclick=function(){fn();dirty();go(cur)};return b}
var n0=0,uid=function(){return 'i'+Date.now().toString(36)+(n0++)};
/* ---------- views ---------- */
var V={};
V.home=function(){var v=sect('Dashboard','Pick what you want to change, then press Save & Publish at the top.');
 v.appendChild(el('<span class="chip2 '+(TOKEN?'ok2':'no')+'">'+(TOKEN?'Connected to GitHub: changes go live when you publish':'Not connected: changes are previews only')+'</span>'));
 var g=el('<div class="dash"></div>'),desc={services:'Add, remove and price services',projects:'Add or remove projects and thumbnails',gallery:'Photos and videos for the gallery',extras:'TryHackMe and certifications',awards:'Add or remove achievements',skills:'Skill names and levels',brands:'Names in the sliding row',contact:'Email, WhatsApp, LinkedIn, GitHub',images:'Profile photos, thumbnails, resume',theme:'Change colours on every page',connect:'Connect GitHub so changes go live',account:'Change username and password'};
 NAV.filter(function(n){return n[0]!=='home'&&n[0]!=='h'}).forEach(function(n){var b=el('<button class="card" type="button"><b></b><span></span></button>');b.children[0].textContent=n[1];b.children[1].textContent=desc[n[0]]||'Edit the wording on this page';b.onclick=function(){go(n[0])};g.appendChild(b)});v.appendChild(g)};
V.text=function(p){var v=sect(p==='global'?'Footer (all pages)':PG[p]+' text','Edit any wording below. Leave a box unchanged to keep the original.');
 var items=p==='global'?(D.index||[]).filter(function(x){return x.k.indexOf('global.')===0}):(D[p]||[]).filter(function(x){return x.k.indexOf('global.')!==0});
 items.forEach(function(x){var long=x.def.length>60;v.appendChild(F((x.tag==='stat'?'Number: ':x.tag+': ')+x.def.slice(0,45)+(x.def.length>45?'…':''),C.text[x.k]!=null?C.text[x.k]:x.def,function(val){if(val===x.def)delete C.text[x.k];else C.text[x.k]=val},{area:long,rows:long?4:1}))})};
V.services=function(){var v=sect('Services & prices','Each service shows on the Services page; titles and short lines also show on the Home page.');
 C.services.forEach(function(s,i){v.appendChild(item(s.title||'New service',[F('Title',s.title,function(x){s.title=x}),F('Starting price (shown as "Starting at …")',s.price,function(x){s.price=x}),F('Short line (Home page)',s.short,function(x){s.short=x}),F('Description',s.desc,function(x){s.desc=x},{area:1,rows:4}),F('Proof point',s.proof,function(x){s.proof=x},{area:1}),SEL('Icon',s,'icon',ICON_KEYS.map(function(k){return[k,k]}))],function(){C.services.splice(i,1)}))});
 v.appendChild(addBtn('Add a service',function(){C.services.push({icon:'cloud',title:'New service',short:'',desc:'',proof:'',price:'$'})}))};
V.projects=function(){var v=sect('Portfolio projects','Each project appears on the Portfolio page. The first six also appear in Featured work on the Home page.');
 C.projects.forEach(function(p,i){v.appendChild(item(p.title||'New project',[IMG('Thumbnail image',function(){return p.img},function(u){p.img=u}),F('Title',p.title,function(x){p.title=x}),F('One-line description (on the card)',p.line,function(x){p.line=x},{area:1,rows:2}),
  F('What was the project?',p.what,function(x){p.what=x},{area:1}),F('Why I did it',p.why,function(x){p.why=x},{area:1}),F('Objective',p.obj,function(x){p.obj=x},{area:1}),L('Tools and technologies (one per line)',p.tools,function(x){p.tools=x}),
  F('What I actually did',p.did,function(x){p.did=x},{area:1,rows:4}),F('Skills I developed',p.skills,function(x){p.skills=x},{area:1}),F('Outcome',p.out,function(x){p.out=x},{area:1}),F('Real-world relevance',p.rel,function(x){p.rel=x},{area:1}),L('Evidence (one per line)',p.ev,function(x){p.ev=x}),
  F('GitHub repository link',p.github,function(x){p.github=x}),F('Screenshots link',p.shots,function(x){p.shots=x}),F('Write-up link',p.writeup,function(x){p.writeup=x}),F('Demo link',p.demo,function(x){p.demo=x}),F('Technical documentation link',p.docs,function(x){p.docs=x})],function(){C.projects.splice(i,1)}))});
 v.appendChild(addBtn('Add a project',function(){C.projects.push({id:uid(),g:'g'+(C.projects.length%6+1),img:'',title:'New project',line:'',what:'',why:'',obj:'',tools:[],did:'',skills:'',out:'',rel:'',ev:[],github:'',shots:'',writeup:'',demo:'',docs:''})}))};
V.gallery=function(){var v=sect('Work gallery','Photos and videos on the Gallery page. For videos, paste a YouTube or Vimeo link, or the path of an MP4 you added to assets/videos on GitHub.');
 C.gallery.forEach(function(g,i){v.appendChild(item((g.type==='video'?'[Video] ':'')+g.title,[SEL('Category',g,'cat',[['net','Networking & Firewalls'],['cloud','Cloud & M365 Admin'],['hw','Hardware & Deployment']]),SEL('Type',g,'type',[['image','Image'],['video','Video']]),F('Title',g.title,function(x){g.title=x}),F('One-sentence result',g.desc,function(x){g.desc=x},{area:1,rows:2}),
  IMG('Image / video thumbnail',function(){return g.img},function(u){g.img=u}),F('YouTube / Vimeo link (for videos)',g.link,function(x){g.link=x}),F('Or MP4 path (e.g. ./assets/videos/demo.mp4)',g.video,function(x){g.video=x})],function(){C.gallery.splice(i,1)}))});
 v.appendChild(addBtn('Add a gallery item',function(){C.gallery.push({id:uid(),cat:'net',type:'image',title:'New item',desc:'',img:'',video:'',link:''})}))};
V.extras=function(){var v=sect('Learning & certifications','Shown on the Portfolio page under Practical Learning and Certifications.');var l=C.learning;
 v.appendChild(item('Practical learning (TryHackMe and others)',[F('Rooms / labs completed',l.rooms,function(x){l.rooms=x}),F('Profile link',l.profile,function(x){l.profile=x}),L('Areas covered (one per line)',l.areas,function(x){l.areas=x}),F('Other hands-on learning',l.other,function(x){l.other=x},{area:1}),
  F('Selected write-ups (one per line: title | link)',(l.wr||[]).map(function(w){return w.t+' | '+w.u}).join('\n'),function(x){l.wr=x.split('\n').filter(function(s){return s.trim()}).map(function(s){var a=s.split('|');return{t:a[0].trim(),u:(a[1]||'').trim()}})},{area:1,rows:4})]));
 C.certs.forEach(function(c,i){v.appendChild(item('Certification: '+c.n,[IMG('Badge image',function(){return c.badge},function(u){c.badge=u}),F('Name',c.n,function(x){c.n=x}),SEL('Status',c,'status',[['Earned','Earned'],['In progress','In progress']]),F('Why I completed it',c.why,function(x){c.why=x},{area:1}),L('Areas covered (one per line)',c.a,function(x){c.a=x}),F('Certificate link',c.u,function(x){c.u=x})],function(){C.certs.splice(i,1)}))});
 v.appendChild(addBtn('Add a certification',function(){C.certs.push({n:'New certification',badge:'',status:'Earned',why:'',a:[],u:''})}))};
V.awards=function(){var v=sect('Awards & achievements','Shown in their own section on the About page. Remove all of them to hide the section.');
 C.awards.forEach(function(a,i){v.appendChild(item(a.title||'New award',[F('Title',a.title,function(x){a.title=x}),F('Issuer or company',a.issuer,function(x){a.issuer=x}),F('Year',a.year,function(x){a.year=x}),F('Short description',a.desc,function(x){a.desc=x},{area:1})],function(){C.awards.splice(i,1)}))});
 v.appendChild(addBtn('Add an award or achievement',function(){C.awards.push({id:uid(),title:'New achievement',issuer:'',year:String(new Date().getFullYear()),desc:''})}))};
V.skills=function(){var v=sect('Skill bars','Shown on the About page. Write one skill per line as: name | level (a number from 0 to 100).');
 C.skills.forEach(function(g,gi){v.appendChild(item(g[0],[F('Group title',g[0],function(x){g[0]=x}),F('Skills',g[1].map(function(k){return k[0]+' | '+k[1]}).join('\n'),function(x){g[1]=x.split('\n').filter(function(s){return s.trim()}).map(function(s){var a=s.split('|');return[a[0].trim(),Math.max(0,Math.min(100,parseInt(a[1],10)||50))]})},{area:1,rows:6})],function(){C.skills.splice(gi,1)}))});
 v.appendChild(addBtn('Add a skill group',function(){C.skills.push(['New group',[['New skill',70]]])}))};
V.brands=function(){var v=sect('Brands','The names in the sliding row on the Home page.');v.appendChild(L('Brand names (one per line)',C.brands,function(x){C.brands=x}))};
V.contact=function(){var v=sect('Contact & social','Updates the Contact page, the footer and every button on every page.');var k=C.contact;
 [['Email address','email'],['Phone number shown on the site (e.g. +971 56 726 7011)','phone'],['WhatsApp number (digits with country code, e.g. +971567267011)','whatsapp'],['LinkedIn link','linkedin'],['GitHub link (leave empty to hide the icon)','github']].forEach(function(f){v.appendChild(F(f[0],k[f[1]],function(x){k[f[1]]=x}))})};
V.images=function(){var v=sect('Images & files','Choose a picture, then press Save & Publish. Pictures are resized automatically.');
 v.appendChild(IMG('Profile photo (Home page)',function(){return C.images.hero},function(u){C.images.hero=u}));v.appendChild(IMG('Profile photo (About page)',function(){return C.images.about},function(u){C.images.about=u}));
 v.appendChild(IMG('Resume (PDF, under 4 MB)',function(){return C.resume},function(u){C.resume=u},'application/pdf'));
 v.appendChild(el('<h2 style="font-size:1.4rem;margin:1.5rem 0 .75rem">Project thumbnails</h2>'));C.projects.forEach(function(p){v.appendChild(IMG(p.title,function(){return p.img},function(u){p.img=u}))});
 v.appendChild(el('<h2 style="font-size:1.4rem;margin:1.5rem 0 .75rem">Gallery thumbnails</h2>'));C.gallery.forEach(function(g){v.appendChild(IMG(g.title,function(){return g.img},function(u){g.img=u}))});
 v.appendChild(el('<h2 style="font-size:1.4rem;margin:1.5rem 0 .75rem">Certification badges</h2>'));C.certs.forEach(function(c){v.appendChild(IMG(c.n,function(){return c.badge},function(u){c.badge=u}))})};
V.theme=function(){var v=sect('Colour themes','Click a theme. It is published straight away and recolours every page of the live site.');var g=el('<div class="themes"></div>');
 Object.keys(THEMES).forEach(function(k){var t=THEMES[k],b=el('<button class="theme'+(C.theme===k?' on':'')+'" type="button"><div class="sw"><i style="background:'+t[1]+'"></i><i style="background:'+t[2]+'"></i><i style="background:'+t[3]+'"></i><i style="background:'+t[4]+'"></i></div></button>');b.appendChild(document.createTextNode(t[0]+(C.theme===k?' (active)':'')));
  b.onclick=function(){C.theme=k;document.documentElement.dataset.theme=k;publish().then(function(){go('theme')})};g.appendChild(b)});v.appendChild(g)};
V.connect=function(){var v=sect('Publish to live site','GitHub Pages is a static host, so this panel publishes by saving your changes into your GitHub repository. Do this once.');
 v.appendChild(el('<span class="chip2 '+(TOKEN?'ok2':'no')+'">'+(TOKEN?'Connected':'Not connected')+'</span>'));
 v.appendChild(el('<ol class="steps"><li>On github.com open <b>Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token</b>.</li><li>Under <b>Repository access</b> choose <b>Only select repositories</b> and pick this website\'s repository.</li><li>Under <b>Permissions, Repository permissions</b> set <b>Contents</b> to <b>Read and write</b>. Generate and copy the token.</li><li>Fill in the boxes below and press <b>Connect and test</b>. The token is encrypted with your admin password and kept only in this browser.</li></ol>'));
 var t={tok:''};
 v.appendChild(F('GitHub username (owner)',GH.owner,function(x){GH.owner=x.trim()}));v.appendChild(F('Repository name',GH.repo,function(x){GH.repo=x.trim()}));v.appendChild(F('Branch',GH.branch,function(x){GH.branch=x.trim()||'main'}));v.appendChild(F('Access token',t.tok,function(x){t.tok=x.trim()},{type:'password'}));
 var m=el('<p class="err" role="alert"></p>'),b=el('<button class="btn sm" type="button">Connect and test</button>'),d=el('<button class="rb" type="button" style="margin-left:.5rem">Disconnect</button>');
 b.onclick=function(){if(!t.tok){m.textContent='Paste your token first.';return}TOKEN=t.tok;m.style.color='';m.textContent='Testing…';
  fetch('https://api.github.com/repos/'+GH.owner+'/'+GH.repo,{headers:{Authorization:'Bearer '+TOKEN,Accept:'application/vnd.github+json'}}).then(function(r){if(!r.ok)return r.json().then(function(j){throw ghErr(r.status,j)});return encToken(TOKEN,pw)}).then(function(e){GH.enc=e;saveGH();m.style.color='#5be08f';m.textContent='Connected. You can now press Save & Publish.';st('Connected to GitHub.')}).catch(function(x){TOKEN='';m.style.color='#ff7a70';m.textContent=x.message})};
 d.onclick=function(){TOKEN='';GH.enc=null;saveGH();go('connect')};v.appendChild(b);v.appendChild(d);v.appendChild(m)};
V.account=function(){var v=sect('Account & password','Change the login for this panel. You must be connected to GitHub (Publish to live site) first, because the new login is saved to your repository.');var a={current:'',username:A.user,password:''};
 v.appendChild(F('Current password',a.current,function(x){a.current=x},{type:'password'}));v.appendChild(F('New username',a.username,function(x){a.username=x}));v.appendChild(F('New password (8+ characters)',a.password,function(x){a.password=x},{type:'password'}));
 var m=el('<p class="err" role="alert"></p>'),b=el('<button class="btn sm" type="button">Change login</button>');
 var bad=function(t){m.style.color='#ff7a70';m.textContent=t};
 b.onclick=function(){if(!TOKEN)return bad('Connect to GitHub first (Publish to live site), then change your login.');if(a.username.length<3)return bad('Username must be at least 3 characters.');if(a.password.length<8)return bad('New password must be at least 8 characters.');if(a.password==='Admin@123')return bad('Please choose a different password from the default one.');
  pbk(a.current,hex2b(A.salt)).then(function(h){if(b2hex(h)!==A.hash)throw new Error('Current password is wrong.');var s=crypto.getRandomValues(new Uint8Array(16));return pbk(a.password,s).then(function(nh){return{user:a.username,salt:b2hex(s),hash:b2hex(nh),isDefault:false}})})
   .then(function(na){return put('data/admin.json',b64(JSON.stringify(na)),'Change admin login').then(function(){return encToken(TOKEN,a.password)}).then(function(e){A=na;pw=a.password;GH.enc=e;saveGH();m.style.color='#5be08f';m.textContent='Login changed. Use the new details next time.'})}).catch(function(x){bad(x.message)})};
 v.appendChild(b);v.appendChild(m)};
/* ---------- routing / boot ---------- */
function go(k){cur=k;document.querySelectorAll('#side button').forEach(function(b){b.classList.toggle('on',b.dataset.k===k)});if(k.indexOf('t:')===0)V.text(k.slice(2));else V[k]();window.scrollTo(0,0)}
function loadDefs(){return Promise.all(Object.keys(PG).map(function(p){return fetch('./'+p+'.html',{cache:'no-cache'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html'),a=[];
 d.querySelectorAll('[data-t],[data-t-num]').forEach(function(e){var n=e.hasAttribute('data-t-num');a.push({k:e.getAttribute(n?'data-t-num':'data-t'),tag:n?'stat':e.tagName.toLowerCase(),def:n?(e.dataset.to+(e.dataset.suffix||'')):e.textContent.trim()})});D[p]=a})}))}
function boot(){$('#login').hidden=true;$('#app').hidden=false;st('Loading…');
 var tk=GH.enc?decToken(GH.enc,pw).then(function(t){TOKEN=t}).catch(function(){TOKEN=''}):Promise.resolve();
 Promise.all([fetch('./data/content.json',{cache:'no-cache'}).then(function(r){return r.text()}),loadDefs(),tk]).then(function(a){PUB=a[0];var draft=null;try{draft=localStorage.getItem('dk-draft')}catch(e){}
  C=JSON.parse(draft||PUB);['text','images','contact','learning'].forEach(function(k){C[k]=C[k]||{}});['services','projects','certs','awards','brands','gallery','skills'].forEach(function(k){C[k]=C[k]||[]});C.learning.areas=C.learning.areas||[];C.learning.wr=C.learning.wr||[];
  var s=$('#side');s.innerHTML='';NAV.forEach(function(n){if(n[0]==='h'){s.appendChild(el('<h5>'+n[1]+'</h5>'));return}var b=el('<button type="button"></button>');b.textContent=n[1];b.dataset.k=n[0];b.onclick=function(){go(n[0])};s.appendChild(b)});
  document.documentElement.dataset.theme=C.theme||'charcoal';
  st(draft&&draft!==JSON.stringify(JSON.parse(PUB))?'Unpublished changes restored. Press Save & Publish.':'','warn');go('home')}).catch(function(e){st('Could not load the site data (is the "data" folder uploaded?): '+e.message,'bad')})}
$('#save').onclick=publish;$('#out').onclick=logout;
$('#lf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,er=$('#lerr');er.textContent='';
 if(!(window.crypto&&crypto.subtle)){er.textContent='This page must be opened from a web address (https://...). Open your GitHub Pages address, or use the start-local file in the website folder.';return}
 fetch('./data/admin.json',{cache:'no-cache'}).then(function(r){if(!r.ok){var x=new Error('http');x.status=r.status;throw x}return r.json()}).then(function(a){return pbk(f.p.value,hex2b(a.salt)).then(function(h){if(f.u.value!==a.user||b2hex(h)!==a.hash)throw new Error('Wrong username or password.');A=a;pw=f.p.value;f.p.value='';boot()})})
  .catch(function(x){var m=x.message;
   if(m==='Wrong username or password.')er.textContent=m;
   else if(location.protocol==='file:')er.textContent='You opened admin.html as a file on your computer, and browsers block that. Double-click start-local-windows.bat (or start-local-mac.command) in the website folder, or open the page from your GitHub Pages address.';
   else if(x.status===404)er.textContent='The file data/admin.json is missing on your site. Upload the whole "data" folder to your GitHub repository, then reload this page.';
   else er.textContent='Could not load the login data. Check your internet connection and reload the page.'})});
})();
