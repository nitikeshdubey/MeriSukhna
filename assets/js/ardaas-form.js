(() => {
  const form = document.getElementById('ardaasForm');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const prices = {
    'Sri Harmandir Sahib (Golden Temple) · Amritsar': {akhand:15000,sukhmani:5000,sehaj:10000},
    'Gurudwara Manji Sahib · Alamgir, Ludhiana': {akhand:13000,sukhmani:3100,sehajHome:7100},
    'Gurdwara Bowli Sahib · Goindwal Sahib': {akhand:13000,sukhmani:3100}
  };
  const money = window.MeriCurrency;
  let currencyConfirmed=true;
  const model=window.MeriPricing;
  const invalidateReview=()=>{ $('quoteReview').hidden=true; };
  window.addEventListener('regional-currency-changing',event=>{
    if($('degAmount').value||$('donationAmount').value){currencyConfirmed=false;$('currencyNotice').hidden=false;$('currencyNoticeText').textContent=`You entered amounts in ${event.detail.previous}. Review or edit them, then confirm the amounts in ${event.detail.currency}.`;}
    invalidateReview();
  });
  $('confirmCurrency').addEventListener('click',()=>{currencyConfirmed=true;$('currencyNotice').hidden=true;});
  const showAmount = id => {
    const value = $(id).value;
    $(id + 'Preview').textContent = value ? money.format(Number(value)) : '';
  };
  const selectedPrice = () => {
    const listing = prices[$('gurdwara').value];
    return $('home').checked ? (listing?.[$('paath').value + 'Home'] ?? null) : (listing?.[$('paath').value] ?? null);
  };
  const render = () => {
    $('otherPlaceWrap').hidden = $('gurdwara').value !== 'Other';
    $('otherPlace').required = $('gurdwara').value === 'Other';
    for (const [toggle,section,input] of [['deg','degFields','degAmount'],['donation','donationFields','donationAmount']]) {
      $(section).hidden = !$(toggle).checked;
      $(input).required = $(toggle).checked;
      if (!$(toggle).checked) $(input).setCustomValidity('');
    }
    $('donationType').required = $('donation').checked;
    $('home').disabled = !$('paath').value;
    if ($('home').disabled) $('home').checked = false;
    $('homeFields').hidden = !$('home').checked;
    $('paathPrice').hidden = !$('paath').value;
    const base = selectedPrice();
    const converted = base == null ? null : money.fromINR(base);
    $('paathPrice').textContent = !$('paath').value ? '' :
      converted == null ? 'Paath price: Confirm on WhatsApp. A separate 10% Paath service charge applies to the confirmed Gurudwara price.' :
      `Paath price estimate: ${money.format(converted)} Gurudwara price + ${money.format(converted * .10)} Paath service charge (10%) = ${money.format(converted * 1.10)}. Subject to confirmation on WhatsApp.`;
    showAmount('degAmount');showAmount('donationAmount');
    const result=model.estimate({fee:money.fromCAD(79.99),deg:$('deg').checked?model.amount($('degAmount').value)||0:0,donation:$('donation').checked?model.amount($('donationAmount').value)||0:0,paath:converted,hasPaath:!!$('paath').value,home:$('home').checked});
    $('summaryCosts').replaceChildren();
    const total=document.createElement('p');total.className='subtotal';total.textContent=`Known subtotal: ${money.format(result.known)}`;$('summaryCosts').append(total);
    if($('paath').value&&converted!=null){const line=document.createElement('p');line.textContent=`Paath base ${money.format(converted)} + 10% ${money.format(result.paathFee)}`;$('summaryCosts').append(line);}
    if(result.pending.length){const pending=document.createElement('p');pending.textContent='Quote pending: '+result.pending.join('; ');$('summaryCosts').append(pending);}
    const place = $('gurdwara').value === 'Other' ? $('otherPlace').value : $('gurdwara').value;
    $('summaryPlace').textContent = place || 'Choose a Gurudwara Sahib';
    $('summaryPaath').textContent = $('paath').selectedOptions[0].textContent;
    $('summaryHome').hidden = !$('home').checked;
    $('summaryDeg').textContent = $('deg').checked ? `Deg / Karah Prashad: ${money.format(Number($('degAmount').value || 0))}` : '';
    $('summaryDonation').textContent = $('donation').checked ? `Donation / seva (${ $('donationType').value || 'choose purpose'}): ${money.format(Number($('donationAmount').value || 0))}` : '';
  };
  form.addEventListener('input', event => {
    if (event.target.matches('[data-digits]')) event.target.value = event.target.value.replace(/\D/g,'').slice(0,9);
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    invalidateReview();render();
  });
  form.addEventListener('change',()=>{invalidateReview();render();});
  window.addEventListener('regional-prices-ready',()=>{invalidateReview();render();});
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    for(const id of ['degAmount','donationAmount']){$(id).setCustomValidity($(id).required&&model.amount($(id).value)==null?'Enter a whole-number amount greater than zero.':'');}
    $('otherPlace').setCustomValidity($('otherPlace').required&&!$('otherPlace').value.trim()?'Enter your Gurudwara name.':'');
    if (!form.reportValidity()) return;
    if(!currencyConfirmed){$('confirmCurrency').focus();return;}
    const s = money.state;
    const place = $('gurdwara').value === 'Other' ? $('otherPlace').value.trim() : $('gurdwara').value;
    const fee = money.fromCAD(79.99);
    const base = selectedPrice();
    const paathCost = base == null ? null : money.fromINR(base);
    const lines = [
      'Sat Sri Akal Ji, I would like to arrange Ardaas with Meri Sukhna.',
      `Gurudwara Sahib: ${place}`,
      `Currency shown: ${s.currency}`,
      `Coordination service charge: CAD 79.99${fee == null ? ' (local conversion to confirm)' : ` (approximately ${money.format(fee)})`}`,
      $('paath').value ? `Paath: ${$('paath').selectedOptions[0].textContent}` : 'Paath: none requested',
      $('paath').value ? paathCost == null ? 'Paath price: confirm on WhatsApp; separate 10% Paath service charge applies.' : `Paath: ${money.format(paathCost)} Gurudwara price + ${money.format(paathCost * .1)} (10% separate service charge), estimate ${money.format(paathCost * 1.1)}; please confirm.` : '',
      $('deg').checked ? `Deg / Karah Prashad contribution: ${money.format(Number($('degAmount').value))}` : '',
      $('donation').checked ? `Donation / seva for ${$('donationType').value}: ${money.format(Number($('donationAmount').value))}` : '',
      $('home').checked ? 'Please quote the full at-home arrangement: list setup, materials and collection as the arrangement base, then its separate 50% charge. Show the Paath base and 10% fee separately; do not add a fee to another fee.' : '',
      $('notes').value.trim() ? `Ardaas request / preferred date: ${$('notes').value.trim()}` : '',
      `Please confirm availability, an itemised final quote and one complimentary Rumala Sahib on my first seva (worth up to ${money.fromINR(5000)==null?'INR 5,000':money.format(money.price99(money.fromINR(5000)))}). This is an included item, not a bill deduction.`
    ];
    const message=lines.filter(Boolean).join('\n');$('quoteMessage').textContent=message;$('openWhatsapp').href='https://wa.me/917717534949?text='+encodeURIComponent(message);$('quoteReview').hidden=false;$('quoteReviewTitle').focus();
  });
  $('copyRequest').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('quoteMessage').textContent);$('copyFeedback').textContent='Request copied. Paste it into WhatsApp and review before sending.';}catch{$('copyFeedback').textContent='Select and copy the request text above, then send it to +91 77175 34949.';}});
  $('editRequest').addEventListener('click',()=>{invalidateReview();$('gurdwara').focus();});
  const key='ms-ardaas-choices-v1';
  const fields=['gurdwara','deg','degAmount','donation','donationType','donationAmount','paath','home'];
  $('saveRequestDraft').addEventListener('click',()=>{try{const choices={};fields.forEach(id=>choices[id]=$(id).type==='checkbox'?$(id).checked:$(id).value);localStorage.setItem(key,JSON.stringify({at:Date.now(),currency:money.state.currency,choices}));$('draftFeedback').textContent='Choices saved for 30 days on this device. Your notes and other Gurudwara name were not saved.';}catch{$('draftFeedback').textContent='This browser could not save your choices.';}});
  $('restoreRequestDraft').addEventListener('click',()=>{try{const data=JSON.parse(localStorage.getItem(key));if(!data||Date.now()-data.at>30*86400000)throw Error();fields.forEach(id=>{const field=$(id),value=data.choices[id];if(field.type==='checkbox')field.checked=value===true;else if(field.tagName==='SELECT'){if([...field.options].some(o=>o.value===value))field.value=value;}else field.value=/^\d{0,9}$/.test(value||'')?value:'';});money.select(data.currency,true);invalidateReview();render();$('draftFeedback').textContent='Choices restored. Review your currency, amounts and availability before sending.';}catch{$('draftFeedback').textContent='No recent saved choices were found.';}});
  $('clearRequestDraft').addEventListener('click',()=>{try{localStorage.removeItem(key);$('draftFeedback').textContent='Saved choices cleared.';}catch{$('draftFeedback').textContent='Could not clear saved choices in this browser.';}});
  const params=new URLSearchParams(location.search),place=params.get('gurdwara');if(place&&[...$('gurdwara').options].some(o=>o.value===place))$('gurdwara').value=place;
  if(params.get('home')==='1'){$('paath').value='sukhmani';$('home').checked=true;}
  render();
})();
