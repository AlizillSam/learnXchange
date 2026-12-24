import {tracks} from './data/learnxchangeData.js';
import * as pages from './pages.js?v=1.3.1';
import * as accounts from './accounts.js';
import * as ui from './platform-ui.js?v=1.3.1';
const WA='923040254101',app=document.querySelector('#app');
let currentUser=null,pendingConnect=null;
const logo=`<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0b5e5e"/><stop offset=".65" stop-color="#138a8a"/><stop offset="1" stop-color="#e6c48b"/></linearGradient><linearGradient id="lb" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#8fd3be"/><stop offset="1" stop-color="#ead09e"/></linearGradient></defs><circle cx="50" cy="50" r="44" fill="none" stroke="#7fd1b977"/><path d="M12 24h22l54 52H66z" fill="url(#la)" stroke="#e6c48b"/><path d="M12 76h22l54-52H66z" fill="url(#lb)" stroke="#e6c48b"/><circle cx="84" cy="16" r="2" fill="#e6c48b"/></svg>`;
const routeLink=(n,p,c='')=>`<a ${c?`class="${c}"`:''} href="${p}" data-route>${n}</a>`;
function header(){return '<div class="announcement" id="announcement">✦ LearnXchange · Explore skills and connect with peers<button class="btn btn-outline btn-small offer-trigger" data-spotlight>Learning Spotlight</button><button aria-label="Dismiss announcement" data-dismiss>×</button></div><div class="nav-wrap"><nav class="nav shell"><a class="brand" href="/" data-route>'+logo+'<span>LearnXchange</span></a><button class="mobile-search" data-open-search aria-label="Open search">⌕</button><button class="menu-toggle" aria-label="Open menu" data-menu>☰</button><div class="navlinks" id="navlinks">'+routeLink('Home','/')+routeLink('Skill Hub','/skill-hub')+routeLink('Co-Pair','/co-pair')+'<details><summary>Explore ▾</summary><div class="dropdown">'+routeLink('Skill tracks','/skills')+routeLink('Campus exchanges','/exchanges')+routeLink('Pricing','/pricing')+routeLink('FAQ','/faq')+'</div></details>'+ui.searchBox()+ui.profileNav(currentUser)+'</div></nav></div>'}
function footer(){return '<footer class="footer"><div class="shell"><div class="footer-grid"><div><a class="brand" href="/" data-route>'+logo+'<span>LearnXchange</span></a><p>Every student has something to teach and something to learn.</p><a class="tag" target="_blank" rel="noopener" href="https://wa.me/'+WA+'">WhatsApp</a></div><div><h4>Explore</h4>'+routeLink('Skill Hub','/skill-hub')+routeLink('Co-Pair','/co-pair')+routeLink('Skill tracks','/skills')+routeLink('Campus exchanges','/exchanges')+'</div><div><h4>LearnXchange</h4>'+routeLink('About','/about')+routeLink('Pricing','/pricing')+routeLink('FAQ','/faq')+routeLink('Safety & Honor Code','/safety')+routeLink('Contact','/contact')+(currentUser?routeLink('My account','/account'):'')+'</div><div><h4>Campus newsletter</h4><p>Get community updates.</p><form class="form" data-form="newsletter"><div class="field"><label>Email address<input name="email" type="email" required placeholder="you@iobm.edu.pk"></label></div><button class="btn btn-outline">Subscribe via WhatsApp</button></form></div></div><div class="footer-bottom"><span>© 2026 LearnXchange. All rights reserved.</span>'+routeLink('Privacy & safety','/safety')+'</div></div></footer><button class="offers-float" data-spotlight>✦ Learning Spotlight</button><a class="whatsapp" target="_blank" rel="noopener" href="https://wa.me/'+WA+'">☏ WhatsApp</a>'}
function route(){const base=window.LX_BASE||'/',hash=location.hash;if(hash.startsWith('#/')){const u=new URL(hash.slice(1),location.origin);return {path:u.pathname,search:u.search}}let p=location.pathname;if(p.startsWith(base))p='/'+p.slice(base.length);if(p==='/index.html')p='/';return {path:p||'/',search:location.search}}
function pageFor(){const {path,search}=route(),p=path.replace(/\/$/,'')||'/',q=new URLSearchParams(search);
 if(p==='/')return ['Home',pages.home()];
 if(p==='/skill-hub'||p==='/marketplace')return ['Skill Hub',ui.skillHub(currentUser)];
 if(p==='/co-pair')return ['Co-Pair',ui.coPair(currentUser,q.get('member'),q.get('skill'))];
 if(p==='/search')return ['Search',ui.searchPage(q.get('q')||'')];
 if(p==='/account')return ['My account',ui.accountPage(currentUser)];
 if(p==='/wallet')return ['Wallet',ui.walletPage(currentUser)];
 const fixed={'/skills':pages.skillsHub,'/pricing':pages.pricing,'/about':pages.about,'/contact':pages.contact,'/exchanges':pages.exchangesPage,'/faq':pages.faqPage,'/safety':pages.safety};
 if(fixed[p])return [p.slice(1),fixed[p]()];
 const m=p.match(/^\/skills\/([^/]+)(?:\/([^/]+))?$/);if(m){const t=tracks.find(x=>x.id===m[1]);if(t){if(!m[2])return [t.title,pages.trackPage(t)];const sub=t.subs.find(x=>x[0]===m[2]);if(sub)return [sub[1],pages.subskillPage(t,sub)]}}
 return ['Page not found','<div class="shell page-head"><h1>Page not found</h1>'+routeLink('Go home','/')+'</div>'];
}
function decorateLinks(){document.querySelectorAll('a[data-route]').forEach(a=>{const p=a.getAttribute('href');if(p?.startsWith('/')&&!p.includes('#/'))a.href=(window.LX_BASE||'/')+'#'+p})}
function render(){currentUser=accounts.current();const [title,body]=pageFor();document.title=title+' | LearnXchange';app.innerHTML=header()+'<main>'+body+'</main>'+footer();decorateLinks();if(sessionStorage.getItem('lx-banner-dismissed'))document.querySelector('#announcement')?.classList.add('hidden');startTimers();animateStats()}
function go(path){let p=path;if(p.includes('#/'))p=p.slice(p.indexOf('#/')+1);if(!p.startsWith('/'))return;document.querySelectorAll('.modal-backdrop').forEach(x=>x.remove());history.pushState({},'',(window.LX_BASE||'/')+'#'+p);render();window.scrollTo(0,0)}
function startTimers(){const cutoff=new Date('2027-01-15T00:00:00+05:00');function tick(){let ms=Math.max(0,cutoff-Date.now()),d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),formatted=`${String(d).padStart(2,'0')}d ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;document.querySelectorAll('[data-countdown],[data-promo-countdown]').forEach(x=>x.textContent=formatted);document.querySelectorAll('[data-exchange-timer]').forEach(x=>{let end=new Date(x.dataset.date+'T00:00:00+05:00').getTime()+Number(x.dataset.days)*86400000,remain=end-Date.now();if(remain<=0){x.textContent='Completed';x.nextElementSibling?.classList.add('hidden');x.closest('.exchange')?.querySelector('.credit-pill')?.replaceChildren('Completed · +2 Credits Released');return}let days=Math.floor(remain/86400000),hh=Math.floor(remain%86400000/3600000),mm=Math.floor(remain%3600000/60000),ss=Math.floor(remain%60000/1000);x.textContent=days?`${days}d ${String(hh).padStart(2,'0')}h ${String(mm).padStart(2,'0')}m ${String(ss).padStart(2,'0')}s`:`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`})}tick();clearInterval(window.lxTimer);window.lxTimer=setInterval(tick,1000)}
function animateStats(){document.querySelectorAll('[data-counter]').forEach(el=>{const end=Number(el.dataset.counter),suffix=el.dataset.suffix||'',start=performance.now(),duration=1200;const frame=now=>{const progress=Math.min(1,(now-start)/duration),value=Math.round(end*(1-Math.pow(1-progress,3)));el.textContent=value.toLocaleString()+suffix;if(progress<1)requestAnimationFrame(frame)};if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=end.toLocaleString()+suffix}else requestAnimationFrame(frame)})}
function showModal(title,content){
 const previous=document.activeElement;
 document.querySelectorAll('.modal-backdrop').forEach(x=>x.remove());
 const layer=document.createElement('div');layer.className='modal-backdrop';
 layer.innerHTML='<section class="modal" role="dialog" aria-modal="true" aria-label="'+ui.esc(title)+'"><button type="button" class="modal-close" aria-label="Close dialog" data-close>×</button><div class="eyebrow">LearnXchange · IoBM students</div><h2 style="font:600 29px var(--serif);margin:10px 30px 18px 0">'+ui.esc(title)+'</h2>'+content+'</section>';
 const close=()=>{pendingConnect=null;layer.remove();if(previous?.isConnected)previous.focus()};
 layer.closeDialog=close;document.body.append(layer);
 layer.addEventListener('click',ev=>{if(ev.target===layer||ev.target.closest('[data-close]'))close()});
 layer.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();close()}if(ev.key==='Tab'){
  const items=[...layer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])')].filter(x=>x.getClientRects().length);
  if(!items.length)return;const first=items[0],last=items[items.length-1];
  if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}
 }});
 (layer.querySelector('input:not([type="hidden"])')||layer.querySelector('[data-close]')).focus();return layer;
}
function toast(message){document.querySelector('.toast')?.remove();const node=document.createElement('div');node.className='toast';node.textContent=message;document.body.append(node);setTimeout(()=>node.remove(),3200)}
function waOpen(message){const url=`https://wa.me/${WA}?text=${encodeURIComponent(message.slice(0,3500))}`;window.open(url,'_blank','noopener,noreferrer')}
function spotlightModal(){
 showModal('Learning Spotlight','<p>Explore practical skills and find a peer to learn with.</p><div class="offer-grid"><article class="offer-card"><span class="badge">Skill discovery</span><h3>Explore learning tracks</h3><p>Browse Excel, coding, design and communication skills.</p><a class="btn btn-primary btn-small" data-route href="/skills">Explore tracks</a></article><article class="offer-card"><span class="badge">Peer learning</span><h3>Find a learning partner</h3><p>Discover members whose skills match your interests.</p><a class="btn btn-outline btn-small" data-route href="/co-pair">Open Co-Pair</a></article></div>');decorateLinks();
}
function scheduleSpotlight(){
 const key='lx-learning-spotlight-shown-v1';
 if(sessionStorage.getItem(key))return;
 const present=()=>{if(sessionStorage.getItem(key))return;if(document.querySelector('.modal-backdrop')){setTimeout(present,800);return}
  try{spotlightModal();sessionStorage.setItem(key,'1')}catch(e){console.error('Learning Spotlight could not open',e)}
 };
 setTimeout(present,2200);
}
function authModal(mode='login'){showModal(mode==='signup'?'Create your account':'Log in to LearnXchange',ui.authContent(mode));decorateLinks()}
function connect(id){if(!currentUser){pendingConnect=id;authModal();return}const target=accounts.directory().find(u=>u.id===id);if(target)showModal('Connect with '+target.name,ui.connectContent(target))}
function settings(){if(currentUser)showModal('Account settings',ui.settingsContent(currentUser))}
function error(form,e){const el=form.querySelector('.form-error');if(el){el.textContent=e.message;el.classList.remove('hidden')}else toast(e.message)}
document.addEventListener('click',ev=>{
 const target=ev.target;
 const routeLinkEl=target.closest('[data-route]');if(routeLinkEl){if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();go(routeLinkEl.getAttribute('href'));return}
 if(target.closest('[data-spotlight]')){spotlightModal();sessionStorage.setItem('lx-learning-spotlight-shown-v1','1');return}
 if(target.closest('[data-auth]')){authModal(target.closest('[data-auth]').dataset.auth);return}
 if(target.closest('[data-auth-switch]')){document.querySelector('.modal-backdrop')?.remove();authModal(target.closest('[data-auth-switch]').dataset.authSwitch);return}
 if(target.closest('[data-logout]')){accounts.logout();pendingConnect=null;render();if(['/wallet','/account'].includes(route().path))go('/');toast('Logged out');return}
 if(target.closest('[data-settings]')){document.querySelector('.modal-backdrop')?.remove();settings();return}
 if(target.closest('[data-connect]')){connect(target.closest('[data-connect]').dataset.connect);return}
 const req=target.closest('[data-request]');if(req){try{accounts.respond(req.dataset.request,req.dataset.action);render();toast('Request updated')}catch(e){toast(e.message)}return}
 if(target.closest('[data-dismiss]')){document.querySelector('#announcement')?.classList.add('hidden');sessionStorage.setItem('lx-banner-dismissed','1');return}
 if(target.closest('[data-open-search]')){document.querySelector('#navlinks')?.classList.add('open');document.querySelector('#global-query')?.focus();return}
 if(target.closest('[data-menu]')){document.querySelector('#navlinks')?.classList.toggle('open');return}
 if(target.closest('[data-simulate]')){const el=document.querySelector('[data-simstatus]');if(el)el.textContent='Umer teaches Digital Marketing → +2 credits → learns Excel from Sonia → −2 credits';return}
 if(target.closest('[data-book]')){const skill=target.closest('[data-book]').dataset.book,workshop=tracks.find(t=>t.id==='campus-workshops')?.subs.some(s=>s[1]===skill);
  if(workshop){showModal('Ask about a campus service','<p>Send an inquiry about '+ui.esc(skill)+' via WhatsApp.</p><form class="form" data-form="service" data-service="'+ui.esc(skill)+'"><div class="field"><label>Your message<textarea name="message" required placeholder="Tell us what you need"></textarea></label></div><button class="btn btn-primary">Continue to WhatsApp</button></form>')}else go('/co-pair?skill='+encodeURIComponent(skill));return}
 if(target.closest('[data-match]')){const x=target.closest('[data-match]').dataset.match;showModal('Request a similar match','<p>Request a session like <b>'+ui.esc(x)+'</b>.</p><form class="form" data-form="match"><div class="field"><label>What would you like to learn?<input name="skill" required></label></div><div class="field"><label>Your email or WhatsApp<input name="contact" required></label></div><button class="btn btn-primary">Send via WhatsApp</button></form>');return}
 if(ev.target.closest('[data-contact-tab]')){let isStudent=ev.target.closest('[data-contact-tab]').dataset.contactTab==='student';document.querySelectorAll('[data-contact-tab]').forEach(x=>x.classList.toggle('active',(x.dataset.contactTab==='student')===isStudent));document.querySelector('#studentPanel')?.classList.toggle('hidden',!isStudent);document.querySelector('#partnerPanel')?.classList.toggle('hidden',isStudent);return}
 if(ev.target.closest('[data-price-mode]')){let semester=ev.target.closest('[data-price-mode]').dataset.priceMode==='semester';document.querySelectorAll('[data-price-mode]').forEach(x=>x.classList.toggle('active',(x.dataset.priceMode==='semester')===semester));document.querySelectorAll('[data-price]').forEach(x=>x.textContent=(Number(x.dataset.price)*(semester?4:1)).toLocaleString());document.querySelectorAll('[data-price-suffix]').forEach(x=>x.textContent=semester?' / 4-month semester':' / month');return}
 if(target.closest('[data-close]'))document.querySelector('.modal-backdrop')?.remove();
});
document.addEventListener('input',ev=>{
 if(ev.target.matches('[data-member-filter]')){document.querySelector('[data-member-grid]').innerHTML=ui.filterMembers(ev.target.value);return}
 if(ev.target.id==='global-query'){const box=document.querySelector('#search-suggestions'),q=ev.target.value;box.innerHTML=ui.suggestions(q);box.classList.toggle('hidden',!q.trim());ev.target.setAttribute('aria-expanded',String(!!q.trim()));decorateLinks()}
});
document.addEventListener('focusout',ev=>{if(ev.target.closest('.global-search'))setTimeout(()=>{if(!document.activeElement?.closest('.global-search')){document.querySelector('#search-suggestions')?.classList.add('hidden');document.querySelector('#global-query')?.setAttribute('aria-expanded','false')}},150)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){document.querySelector('.modal-backdrop')?.closeDialog?.();document.querySelector('#search-suggestions')?.classList.add('hidden');document.querySelector('#global-query')?.setAttribute('aria-expanded','false')}});
document.addEventListener('submit',async ev=>{
 const form=ev.target;if(form.matches('[data-global-search]')){ev.preventDefault();const q=new FormData(form).get('q');go('/search?q='+encodeURIComponent(q));return}
 if(!form.matches('form[data-form]'))return;ev.preventDefault();const kind=form.dataset.form,fd=new FormData(form),profile=Object.fromEntries(fd.entries());
 if(['account-auth','profile','connect','password'].includes(kind)){const submit=form.querySelector('[type="submit"],button:not([type])');if(submit)submit.disabled=true;try{
  if(kind==='account-auth'){if(form.dataset.mode==='signup')await accounts.signup(profile,String(fd.get('password')||''));else await accounts.login(fd.get('email'),String(fd.get('password')||''));document.querySelector('.modal-backdrop')?.remove();render();toast('Logged in');if(pendingConnect){const id=pendingConnect;pendingConnect=null;connect(id)}else go('/account')}
  else if(kind==='profile'){accounts.updateProfile(profile);document.querySelector('.modal-backdrop')?.remove();render();toast('Profile saved')}
  else if(kind==='password'){await accounts.changePassword(String(fd.get('oldPassword')||''),String(fd.get('newPassword')||''));form.reset();form.querySelector('.form-error')?.classList.add('hidden');toast('Password updated')}
  else {accounts.sendRequest(form.dataset.target,String(fd.get('skill')||'').trim(),String(fd.get('message')||''));document.querySelector('.modal-backdrop')?.remove();go('/account');toast('Connection request sent')}
 }catch(e){error(form,e)}finally{if(submit)submit.disabled=false}return}
 let msg='';
if(kind==='student'){let email=String(fd.get('email')||'').trim();if(!/^[^\s@]+@[^\s@]+\.edu\.pk$/i.test(email)){form.querySelector('[name=email]').setCustomValidity('Please use a university .edu.pk email address.');form.reportValidity();form.querySelector('[name=email]').setCustomValidity('');return}let phone=String(fd.get('phone')||'').replace(/[\s()-]/g,'');if(!/^(\+?92|0)?3\d{9}$/.test(phone)){form.querySelector('[name=phone]').setCustomValidity('Enter a Pakistani mobile number, such as +92 300 1234567.');form.reportValidity();form.querySelector('[name=phone]').setCustomValidity('');return}let file=form.querySelector('[name=file]')?.files?.[0];msg=`LEARNXCHANGE STUDENT REGISTRATION\nName: ${fd.get('name')}\nUniversity email: ${email}\nWhatsApp: ${fd.get('phone')}\nDegree & semester: ${fd.get('degree')}\nSkills to learn: ${[...form.querySelector('[name=learn]').selectedOptions].map(x=>x.value).join(', ')}\nSkills to teach: ${[...form.querySelector('[name=teach]').selectedOptions].map(x=>x.value).join(', ')||'None listed'}\nPortfolio/certificate filename: ${file?.name||'Not attached'}\nHonor Code accepted: ${fd.has('honor')?'Yes':'No'}`}
 else if(kind==='partner')msg=`LEARNXCHANGE PARTNERSHIP / INQUIRY\nContact: ${fd.get('name')}\nOrganization: ${fd.get('organization')}\nEmail: ${fd.get('email')}\nPhone / WhatsApp: ${fd.get('phone')}\nInquiry type: ${fd.get('inquiry')}\nMessage: ${fd.get('message')}`;
 else if(kind==='newsletter')msg=`LEARNXCHANGE NEWSLETTER SIGNUP\nEmail: ${fd.get('email')}`;
 else if(kind==='exit')msg=`LEARNXCHANGE ACCESS REQUEST\nUniversity email: ${fd.get('email')}`;
 else if(kind==='service')msg='LEARNXCHANGE CAMPUS SERVICE INQUIRY\nService: '+form.dataset.service+'\nMessage: '+fd.get('message');
 else if(kind==='match')msg=`LEARNXCHANGE MATCH REQUEST\nSkill exchange: ${form.closest('.modal')?.querySelector('b')?.textContent||'Similar exchange'}\nWant to learn: ${fd.get('skill')}\nContact: ${fd.get('contact')}`;
 if(msg){waOpen(msg);if(kind==='student'||kind==='partner')form.innerHTML='<div class="success"><b>Your message is ready in WhatsApp.</b><br>Review it and tap Send to complete your request.</div>';else form.innerHTML='<div class="success">WhatsApp opened with your message. Review it and tap Send to complete.</div>'}
});
window.addEventListener('storage',ev=>{if(ev.key==='lx-accounts-v1')render()});
window.addEventListener('popstate',render);window.addEventListener('hashchange',render);
accounts.initialize().then(()=>{render();scheduleSpotlight()}).catch(e=>{render();toast(e.message)});
