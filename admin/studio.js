(()=>{
const el=id=>document.getElementById(id),studio=el('editor');
const isStudio=()=>location.pathname.endsWith('/studio.html');
const base=new URL('./',location.href);
function apply(){const active=isStudio();studio.classList.toggle('studio-full',active);document.body.classList.toggle('studio-lock',active);document.body.classList.toggle('studio-route',active);el('focusmode').textContent='العودة للإدارة';if(active){studio.scrollTop=0;window.scrollTo(0,0);}}
function open(){if(!isStudio())history.pushState(null,'',new URL('studio.html',base));apply();}
function close(){if(isStudio())history.pushState(null,'',base);apply();window.scrollTo(0,0);}
window.QalbioStudio={open,close};
function fresh(e){e?.preventDefault();if(isStudio()&&(el('title').value||el('body').innerText.trim())&&!confirm('بدء مقال جديد؟ قد تفقد التعديلات غير المحفوظة.'))return;reset();el('msg').textContent='';open();}
for(const id of ['new','quicknew','newstudio'])el(id).onclick=fresh;
for(const a of document.querySelectorAll('nav a[href="studio.html"]'))a.onclick=fresh;
el('focusmode').onclick=el('backstudio').onclick=()=>{if((el('title').value||el('body').innerText.trim())&&!confirm('العودة إلى الإدارة؟ قد تفقد التعديلات غير المحفوظة.'))return;close()};
el('libraryback').onclick=()=>{el('backstudio').click();if(!isStudio())el('library').scrollIntoView()};
el('navpreview').onclick=()=>el('livepreview').click();el('pickcover').onclick=()=>el('image').click();
for(const [id,status] of [['draftsave','draft'],['publishnow','published']])el(id).onclick=()=>{if(status==='published'&&!confirm('نشر المحتوى للزوار؟'))return;el('status').value=status;el('status').dispatchEvent(new Event('change'));el('form').requestSubmit(el('form').querySelector('button.gold'))};
for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{document.querySelectorAll('[data-panel]').forEach(x=>x.classList.toggle('selected',x===b));const target={content:'title',seo:'seotitle',language:'language'}[b.dataset.panel];el(target).focus();el(target).scrollIntoView({block:'nearest'})};
window.addEventListener('popstate',apply);apply();
})();
