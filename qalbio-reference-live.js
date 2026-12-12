(()=>{'use strict';
const $=x=>document.querySelector(x), all=x=>[...document.querySelectorAll(x)], make=(t,c,v)=>{const n=document.createElement(t);if(c)n.className=c;if(v)n.textContent=v;return n};
const stories=$('#stories'), gallery=$('#gallery'), messages=$('.messages'), search=$('.search input');let cat='الكل', items=[], cardPage=0, messagePage=0, articlePage=0, heroIndex=0;
const link=x=>x.local_url||'/article/?id='+encodeURIComponent(x.id), category=x=>x.qalbio_categories?.name||'قلبيو';
const image=x=>{if(x.local_url)return x.image_url;try{const u=new URL(x.image_url);if(u.protocol==='https:')return u.href}catch{}return '/royal/articles.webp'};
const status=make('p','live-status');status.setAttribute('role','status');stories.after(status);status.hidden=true;
function saveButton(b,id){b.type='button';b.setAttribute('aria-label','حفظ المقال على هذا الجهاز');let saved=false;try{saved=localStorage.getItem('qalbio-save:'+id)==='1'}catch{}const sync=()=>{b.textContent=saved?'♥':'♧';b.setAttribute('aria-pressed',String(saved))};sync();b.onclick=()=>{saved=!saved;try{localStorage.setItem('qalbio-save:'+id,saved?'1':'0')}catch{}sync()}}
function tile(x){const n=make('article','article');n.dataset.cat=category(x);const a=make('a'),im=make('img'),body=make('div'),r=make('a','read','اقرأ المزيد ←'),b=make('button','save');a.href=r.href=link(x);im.loading='lazy';im.decoding='async';im.alt=x.title;im.src=image(x);a.append(im);body.append(make('h3','',x.title),make('p','',x.excerpt||''),r,b);saveButton(b,x.id);n.append(a,body);return n}
const fallback=[...stories.children];const fallbackCards=[...gallery.children],fallbackMessages=[...messages.children];const normalize=t=>(t||'').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[^\p{L}\p{N}]/gu,'');function combine(rows,local,limit,title){const seen=new Set(rows.map(x=>normalize(x.title)));return [...rows,...local.filter(n=>{const key=normalize(title(n));if(seen.has(key))return false;seen.add(key);return true})].slice(0,limit)};const localTitle=n=>n.querySelector('h3')?.textContent||n.querySelector('img')?.alt||'';fallback[0].querySelectorAll('a').forEach(a=>a.href='/articles/celebrations.html');fallback[0].querySelector('h3').textContent='كيف تختار رسالة تهنئة صادقة؟';fallback[0].querySelector('p').textContent='ابدأ باسم الشخص، ثم اذكر المناسبة وما تعنيه لك.';fallback[0].querySelector('img').src='/royal/occasion.webp';const localArticles=[{"id": "/articles/life.html", "local_url": "/articles/life.html", "title": "عادات صغيرة ليوم أكثر هدوءًا", "excerpt": "خصص دقائق لترتيب أولوياتك صباحًا. اترك وقتًا للاستراحة بين المهام، وجرّب المشي أو القراءة بعيدً…", "image_url": "/royal/life-story.webp", "type": "article", "qalbio_categories": {"name": "الحياة"}}, {"id": "/articles/family.html", "local_url": "/articles/family.html", "title": "كيف نصنع وقتًا جميلًا مع العائلة؟", "excerpt": "ابدأ بوقت قصير بلا هواتف. اسأل كل فرد عن أجمل لحظة في يومه، واستمع دون مقاطعة. يمكن لوجبة مشترك…", "image_url": "/royal/family-story.webp", "type": "article", "qalbio_categories": {"name": "العائلة"}}, {"id": "/articles/love.html", "local_url": "/articles/love.html", "title": "التقدير في تفاصيل الحياة", "excerpt": "تظهر المحبة في الإصغاء والاهتمام واحترام الوقت والاختلاف.…", "image_url": "/royal/love-story.webp", "type": "article", "qalbio_categories": {"name": "الحب"}}, {"id": "/articles/parents.html", "local_url": "/articles/parents.html", "title": "كلمات امتنان للوالدين", "excerpt": "لا تنتظر مناسبة خاصة لتقول شكرًا. اتصل بوالديك واسألهما عن يومهما، واعرض مساعدة عملية. اختر ذكر…", "image_url": "/royal/family.webp", "type": "article", "qalbio_categories": {"name": "الوالدان"}}, {"id": "/articles/faith.html", "local_url": "/articles/faith.html", "title": "الدعاء للوالدين", "excerpt": "رب ارحمهما كما ربياني صغيرًا. (الإسراء: 24)…", "image_url": "/royal/faith-story.webp", "type": "article", "qalbio_categories": {"name": "الدين"}}, {"id": "/articles/culture.html", "local_url": "/articles/culture.html", "title": "كيف نجعل القراءة عادة يومية؟", "excerpt": "اختر كتابًا يثير فضولك وضعه في مكان قريب. ابدأ بصفحات قليلة في وقت ثابت.…", "image_url": "/royal/articles.webp", "type": "article", "qalbio_categories": {"name": "الثقافة"}}, {"id": "/articles/celebrations.html", "local_url": "/articles/celebrations.html", "title": "كيف تختار رسالة تهنئة صادقة؟", "excerpt": "ابدأ باسم الشخص، ثم اذكر المناسبة وما تعنيه لك. أضف أمنية تناسب حياته بدل العبارات العامة. الرس…", "image_url": "/royal/occasion.webp", "type": "article", "qalbio_categories": {"name": "المناسبات"}}];for(const x of localArticles){if(!fallback.some(n=>normalize(localTitle(n))===normalize(x.title))){fallback.push(tile(x));}}const filtersRoot=$('.filters');for(const c of new Set(localArticles.map(category))){if(![...filtersRoot.children].some(a=>a.textContent.trim()===c)){const a=make('a','',c);a.href='#articles';filtersRoot.append(a)}};function render(){const q=search.value.trim().toLowerCase();const match=(c,t)=>(cat==='الكل'||c===cat)&&normalize(t).toLowerCase().includes(normalize(q).toLowerCase());const rows=items.filter(x=>x.type==='article'&&match(category(x),(x.title||'')+' '+(x.excerpt||'')));const local=fallback.filter(n=>match(n.dataset.cat,n.textContent));const merged=combine(rows,local,Infinity,localTitle);const page=merged.slice(articlePage*6,articlePage*6+6);stories.replaceChildren(...page.map(x=>x instanceof Element?x:tile(x)));status.hidden=merged.length!==0;status.textContent='لا توجد مقالات مطابقة.';articleNav.hidden=merged.length<=6;articleNext.disabled=(articlePage+1)*6>=merged.length;articlePrev.disabled=articlePage===0}
function controls(root,prev,next){const c=make('div','gallery-controls'),p=make('button','','›'),n=make('button','','‹');p.type=n.type='button';p.setAttribute('aria-label','السابق');n.setAttribute('aria-label','التالي');p.onclick=prev;n.onclick=next;c.append(p,n);if(root===gallery||root===messages){const frame=make('div','carousel-frame');root.before(frame);frame.append(root,c);c.classList.add('side-controls')}else root.after(c);return [c,p,n]}
const [articleNav,articlePrev,articleNext]=controls(stories,()=>{articlePage=Math.max(0,articlePage-1);render()},()=>{articlePage++;render()});articleNav.hidden=true;
const [cardNav,cardPrev,cardNext]=controls(gallery,()=>{cardPage=Math.max(0,cardPage-1);drawCards()},()=>{cardPage++;drawCards()});cardNav.hidden=true;
const [messageNav,messagePrev,messageNext]=controls(messages,()=>{messagePage=Math.max(0,messagePage-1);drawMessages()},()=>{messagePage++;drawMessages()});messageNav.hidden=true;
function drawCards(){const rows=items.filter(x=>['card','prayer'].includes(x.type));const list=combine(rows,fallbackCards,Infinity,localTitle);gallery.replaceChildren(...list.slice(cardPage*3,cardPage*3+3).map(x=>{if(x instanceof Element)return x;const a=make('a'),im=make('img');a.href=link(x);im.loading='lazy';im.decoding='async';im.alt=x.title;im.src=image(x);a.append(im,make('span','card-category',category(x)));return a}));cardNav.hidden=list.length<=3;cardPrev.disabled=cardPage===0;cardNext.disabled=(cardPage+1)*3>=list.length}
function drawMessages(){const rows=items.filter(x=>x.type==='message');const list=combine(rows,fallbackMessages,Infinity,localTitle);messages.replaceChildren(...list.slice(messagePage*3,messagePage*3+3).map(x=>{if(x instanceof Element)return x;const d=make('div','message'),a=make('a');a.href=link(x);a.append(make('h3','',x.title),make('p','',x.excerpt||''),make('span','','♡'));d.append(a);return d}));messageNav.hidden=list.length<=3;messagePrev.disabled=messagePage===0;messageNext.disabled=(messagePage+1)*3>=list.length}
function selectCategory(value){cat=value;articlePage=0;all('.filters a').forEach(a=>a.classList.toggle('active',a.textContent.trim()===cat));render()}
function bindFilter(a){a.onclick=e=>{e.preventDefault();selectCategory(a.textContent.trim())}}all('.filters a').forEach(bindFilter);search.oninput=()=>{articlePage=0;render()};search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#articles').scrollIntoView()}};all('header nav a').forEach(a=>{if(['العائلة','الحب','الحياة','المناسبات','الثقافة'].includes(a.textContent.trim()))a.addEventListener('click',()=>selectCategory(a.textContent.trim()))});all('[data-footer-filter]').forEach(a=>a.addEventListener('click',()=>selectCategory(a.dataset.footerFilter)));all('.article .save').forEach(b=>saveButton(b,b.closest('.article').querySelector('h3').textContent));
async function load(){try{const rows=[];
const seenIds=new Set();
const batchSize=100;
let offset=0;
while(true){
    const batch=await Q.read(
        'qalbio_content',
        'select=id,title,excerpt,image_url,type,language,is_exclusive,published_at,qalbio_categories(name)&status=eq.published&language=eq.ar&order=published_at.desc.nullslast,id.desc&limit='+batchSize+'&offset='+offset
    );
    if(!Array.isArray(batch))throw Error('Invalid content batch');
    for(const item of batch){
        if(!seenIds.has(item.id)){
            seenIds.add(item.id);
            rows.push(item);
        }
    }
    if(batch.length<batchSize)break;
    offset+=batch.length;
}if(!Array.isArray(rows))throw Error('Invalid content');items=rows.filter(x=>x.id&&x.title);const filters=$('.filters');for(const c of new Set(items.filter(x=>x.type==='article').map(category))){if(!all('.filters a').some(a=>a.textContent.trim()===c)){const a=make('a','',c);a.href='#articles';bindFilter(a);filters.append(a)}}render();drawCards();drawMessages();const hero=$('.hero'),dots=$('.dots'),h=hero.querySelector('h1'),desc=hero.querySelector('.copy p'),cta=hero.querySelector('.copy a'),img=hero.querySelector('.photo');const initial={title:h.textContent,excerpt:desc.textContent,src:img.src,href:cta.getAttribute('href')};const slides=[initial,...items.filter(x=>x.type==='article'&&normalize(x.title)!==normalize(initial.title)).slice(0,3).map(x=>({title:x.title,excerpt:x.excerpt,src:image(x),href:link(x)}))];dots.replaceChildren(...slides.map((x,i)=>{const b=make('button');b.type='button';b.setAttribute('aria-label','عرض المقال '+(i+1));b.setAttribute('aria-current',String(i===0));b.onclick=()=>{heroIndex=i;h.textContent=x.title;desc.textContent=x.excerpt||'';img.src=x.src;cta.href=x.href;[...dots.children].forEach((k,j)=>k.setAttribute('aria-current',String(j===i)))};return b}));}catch(e){status.hidden=false;status.textContent='تعذر الاتصال بالمحتوى المباشر؛ تظهر معاينة التصميم الحالية.';console.warn('QALBIO preview:',e)}}render();drawCards();drawMessages();load();})();
/* QALBIO HERO AUTOPLAY V1 */
(()=>{
    let paused = false;
    const hero = document.querySelector('.hero');

    if (!hero) return;

    hero.addEventListener('mouseenter',()=>paused=true);
    hero.addEventListener('mouseleave',()=>paused=false);
    hero.addEventListener('touchstart',()=>paused=true,{passive:true});
    hero.addEventListener('touchend',()=>paused=false,{passive:true});
    hero.addEventListener('touchcancel',()=>paused=false);

    setInterval(()=>{
        if(paused || document.hidden) return;

        const dots = [...document.querySelectorAll('.dots button')];

        if(dots.length < 2) return;

        const current = dots.findIndex(
            b=>b.getAttribute('aria-current')==='true'
        );

        dots[(current+1)%dots.length].click();

    },5000);
})();