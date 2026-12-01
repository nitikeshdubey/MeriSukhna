(() => {
 document.querySelectorAll('h1,h2').forEach(el=>{if(el.childElementCount===0)el.textContent=el.textContent.replace(/\.$/,'');});
 const details=[...document.querySelectorAll('main details')];
 if(location.pathname.includes('faq')&&details.length){
  const shell=document.createElement('div');shell.className='faq-search-shell';
  const label=document.createElement('label');label.textContent='Search the FAQs';label.htmlFor='faqSearch';
  const search=document.createElement('input');search.type='search';search.id='faqSearch';search.className='faq-search';search.placeholder='Try pricing, recording or cancellation';
  const status=document.createElement('p');status.setAttribute('role','status');status.className='empty-help';
  const anchor=details[0];shell.append(label,search,status);anchor.before(shell);
  search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();let count=0;details.forEach(d=>{d.hidden=!d.textContent.toLowerCase().includes(q);if(!d.hidden)count++;});status.textContent=count?`${count} answers found`:'No matching answer. Try another word or contact us on WhatsApp.';});
 }
})();
