(()=>{'use strict';
const base='https://qalbio.com';
function mount(root,data={}){
 if(!root||root.querySelector('.qalbio-share'))return;
 const id=new URLSearchParams(location.search).get('id')||location.hash.slice(1);
 const dynamic=/^\/(article\/?(?:index\.html)?|local-article\.html)$/.test(location.pathname);
 if(dynamic&&!/^[a-f0-9-]{36}$/i.test(id||''))return;
 const url=dynamic?base+'/article/?id='+encodeURIComponent(id):base+location.pathname;
 const title=data.title||root.querySelector('h1')?.textContent||document.title;
 const enc=encodeURIComponent,u=enc(url),t=enc(title);
 const channels=[['WhatsApp','واتساب','https://api.whatsapp.com/send?text='+enc(title+' '+url),'WA'],['Facebook','فيسبوك','https://www.facebook.com/sharer/sharer.php?u='+u,'f'],['Telegram','تيليغرام','https://t.me/share/url?url='+u+'&text='+t,'TG'],['X','إكس','https://twitter.com/intent/tweet?url='+u+'&text='+t,'X'],['LinkedIn','لينكد إن','https://www.linkedin.com/sharing/share-offsite/?url='+u,'in'],['Email','البريد الإلكتروني','mailto:?subject='+t+'&body='+enc(title+'\n'+url),'@']];
 function section(){const box=document.createElement('section');box.className='qalbio-share';box.setAttribute('aria-label','مشاركة المقال');const heading=document.createElement('div');heading.className='share-title';heading.textContent='شارك المقال مع من تحب';const bar=document.createElement('div');bar.className='share-actions';const status=document.createElement('p');status.className='share-status';status.setAttribute('role','status');
 function button(label,icon,fn){const b=document.createElement('button');b.type='button';b.className='share-action';b.setAttribute('aria-label',label);const i=document.createElement('span');i.className='share-icon';i.textContent=icon;b.append(i,document.createTextNode(label));b.addEventListener('click',fn);bar.append(b);return b;}
 async function copy(){try{await navigator.clipboard.writeText(url);status.textContent='تم نسخ رابط المقال';}catch{const field=document.createElement('input');field.value=url;field.readOnly=true;status.replaceChildren(field);field.focus();field.select();status.prepend('انسخ الرابط: ');}}
 for(const [name,label,href,icon] of channels){const a=document.createElement('a');a.className='share-action';a.dataset.channel=name;a.href=href;if(name!=='Email'){a.target='_blank';a.rel='noopener noreferrer';}a.setAttribute('aria-label',label);const i=document.createElement('span');i.className='share-icon';i.textContent=icon;a.append(i,document.createTextNode(label));bar.append(a);}
 button('نسخ الرابط','↗',copy);button('مشاركة أخرى','⋯',async()=>{if(navigator.share){try{await navigator.share({title,text:title,url});return}catch(e){if(e.name==='AbortError')return;}}await copy();status.append(' — يمكنك لصقه في إنستغرام أو ماسنجر.');});box.append(heading,bar,status);return box;}
 const h=root.querySelector('h1');if(h)h.after(section());else root.prepend(section());root.append(section());
}
window.QalbioSocial={mount};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{const root=document.querySelector('main.reading');if(root)mount(root);});else{const root=document.querySelector('main.reading');if(root)mount(root);}
})();
