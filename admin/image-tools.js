const SmartImage=(()=>{
 const maxInput=20*1024*1024, maxOutput=1048576;
 async function prepare(file,{cover=true,position='center'}={}){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>maxInput)throw Error('اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 20MB');
  const url=URL.createObjectURL(file);try{
   const img=new Image();img.src=url;await img.decode();const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h||w*h>80000000)throw Error('أبعاد الصورة كبيرة جدًا أو الصورة تالفة');
   const c=document.createElement('canvas');let sx=0,sy=0,sw=w,sh=h;
   if(cover){const r=1200/630;if(w/h>r){sw=h*r;sx=(w-sw)*(position==='left'?0:position==='right'?1:.5)}else{sh=w/r;sy=(h-sh)*(position==='top'?0:position==='bottom'?1:.5)}c.width=1200;c.height=630}else{const scale=Math.min(1,1200/w,2400/h);c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))}
   const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';ctx.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);
   for(const q of [.88,.78,.68,.55,.42,.3]){const b=await new Promise(r=>c.toBlob(r,'image/webp',q));if(b?.type==='image/webp'&&b.size<=maxOutput)return new File([b],'qalbio-'+(cover?'cover':'image')+'.webp',{type:b.type});}throw Error('تعذر ضغط الصورة إلى الحجم المطلوب');
  }finally{URL.revokeObjectURL(url)}
 }
 return {prepare};
})();
