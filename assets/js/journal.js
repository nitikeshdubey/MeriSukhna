'use strict';
const journalSearch=document.getElementById('journalSearch');
if(journalSearch){const cards=[...document.querySelectorAll('#historyLibrary [data-journal-card]')],status=document.getElementById('journalResults'),empty=document.getElementById('journalEmpty');journalSearch.addEventListener('input',()=>{const query=journalSearch.value.trim().toLocaleLowerCase();let count=0;for(const card of cards){card.hidden=!card.textContent.toLocaleLowerCase().includes(query);if(!card.hidden)count++;}status.textContent=count+' '+(count===1?'history':'histories')+' to explore';empty.hidden=count!==0;});}

const preview=document.getElementById('journalPreview');
if(preview&&typeof preview.showModal==='function'){
 const close=preview.querySelector('.journal-preview-close');
 let opener;
 document.querySelectorAll('.journal-hub .journal-card').forEach(card=>{
  const link=card.querySelector('a'),image=card.querySelector('img'),cover=image||card.querySelector('.journal-text-cover');
  if(!link||!cover)return;
  const media=document.createElement('div');media.className='journal-card-media';
  cover.before(media);media.append(cover);
  if(image){
   const direction=event=>{
    const rect=media.getBoundingClientRect(),x=event.clientX-rect.left-rect.width/2,y=event.clientY-rect.top-rect.height/2;
    return Math.abs(x/rect.width)>Math.abs(y/rect.height)?(x<0?'left':'right'):(y<0?'top':'bottom');
   };
   media.addEventListener('pointerenter',event=>{if(event.pointerType==='touch')return;media.dataset.direction=direction(event);getComputedStyle(media,'::after').transform;media.classList.add('is-hovered');});
   media.addEventListener('pointerleave',event=>{media.dataset.direction=direction(event);media.classList.remove('is-hovered');});
  }
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();opener=link;
   const destination=preview.querySelector('.journal-preview-link');
   destination.href=link.href;
   preview.querySelector('#journalPreviewTitle').textContent=card.querySelector('h3').textContent;
   preview.querySelector('.journal-preview-summary').textContent=card.querySelector('.journal-card-copy p').textContent;
   const picture=preview.querySelector('.journal-preview-image');
   picture.hidden=!image;
   if(image){picture.src=image.src.replace('-small.webp','.webp');picture.alt=image.alt;}
   else picture.removeAttribute('src');
   const start=card.getBoundingClientRect();
   preview.showModal();close.focus();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const end=preview.getBoundingClientRect();
    preview.animate([{transform:`translate(${start.x+start.width/2-end.x-end.width/2}px,${start.y+start.height/2-end.y-end.height/2}px) scale(${Math.min(start.width/end.width,1)})`,opacity:.4},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});
   }
  });
 });
 close.addEventListener('click',()=>preview.close());
 preview.addEventListener('click',event=>{if(event.target===preview)preview.close();});
 preview.addEventListener('close',()=>opener?.focus());
}
