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
    const place = $('gurdwara').value === 'Other' ? $('otherPlace').value : $('gurdwara').value;
    $('summaryPlace').textContent = place || 'Choose a Gurudwara Sahib';
    $('summaryPaath').textContent = $('paath').selectedOptions[0].textContent;
    $('summaryHome').hidden = !$('home').checked;
    $('summaryDeg').textContent = $('deg').checked ? `Deg / Karah Prashad: ${money.format(Number($('degAmount').value || 0))}` : '';
    $('summaryDonation').textContent = $('donation').checked ? `Donation / seva (${ $('donationType').value || 'choose purpose'}): ${money.format(Number($('donationAmount').value || 0))}` : '';
  };
  form.addEventListener('input', event => {
    if (event.target.matches('[data-digits]')) event.target.value = event.target.value.replace(/\D/g,'').slice(0,9);
    render();
  });
  form.addEventListener('change',render);
  window.addEventListener('regional-prices-ready',render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    if (!form.reportValidity()) return;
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
      $('home').checked ? 'Please quote the full at-home Paath arrangement, including setup, materials and collection; add the 50% at-home arrangement charge to the full arrangement quote.' : '',
      $('notes').value.trim() ? `Ardaas request / preferred date: ${$('notes').value.trim()}` : '',
      'Please confirm availability, an itemised final quote and the first-seva Rumala Sahib offer (up to INR 5,000).'
    ];
    window.open('https://wa.me/917717534949?text=' + encodeURIComponent(lines.filter(Boolean).join('\n')), '_blank', 'noopener,noreferrer');
  });
  render();
})();
