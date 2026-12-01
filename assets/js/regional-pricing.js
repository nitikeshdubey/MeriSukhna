/* Display estimates in the visitor's currency. CAD and INR are source amounts. */
window.packagePriceText = () => 'Confirm on WhatsApp';
(() => {
  const countryCurrencies = {CA:'CAD',IN:'INR',US:'USD',GB:'GBP',AU:'AUD',NZ:'NZD',DE:'EUR',FR:'EUR',IE:'EUR',IT:'EUR',ES:'EUR',NL:'EUR',AE:'AED',SG:'SGD',MY:'MYR',PK:'PKR',SA:'SAR',QA:'QAR'};
  const supported = ['CAD','INR','USD','GBP','AUD','EUR','NZD','AED','SGD','MYR','PKR','SAR','QAR'];
  const state = {currency:'CAD',cadRate:1,inrRate:null,ready:false,date:null};
  let manualSelection = false;
  const format = value => new Intl.NumberFormat(undefined,{style:'currency',currency:state.currency,currencyDisplay:'code',maximumFractionDigits:2}).format(value);
  const price99 = value => Math.ceil(value / 10) * 10 - 0.01;
  const update = () => {
    document.querySelectorAll('[data-service-fee]').forEach(el => { el.textContent = state.cadRate == null ? 'CAD $79.99 (conversion unavailable)' : format(price99(79.99 * state.cadRate)); });
    document.querySelectorAll('[data-currency-code]').forEach(el => { el.textContent = state.currency; });
    document.querySelectorAll('[data-currency-select]').forEach(el => { el.value = state.currency; });
    document.querySelectorAll('[data-offer-value]').forEach(el => { el.textContent = state.inrRate == null ? 'INR 5,000 (local value pending)' : format(price99(5000 * state.inrRate)); });
    document.querySelectorAll('[data-fx-status]').forEach(el => { el.textContent = !state.ready ? 'Checking exchange rates…' : state.cadRate == null || state.inrRate == null ? 'Conversion unavailable. Source amounts remain CAD 79.99 and INR 5,000; confirm your quote on WhatsApp.' : `Indicative exchange rates${state.date ? ' dated '+state.date : ''}. Final payable amount confirmed on WhatsApp.`; });
    window.dispatchEvent(new Event('regional-prices-ready'));
  };
  window.MeriCurrency = {
    state, format,
    fromCAD: value => state.cadRate == null ? null : price99(value * state.cadRate),
    fromINR: value => state.inrRate == null ? null : value * state.inrRate,
    price99,
    async select(currency, manual = false) {
      if (manual) manualSelection = true;
      if (!supported.includes(currency)) return;
      const previous = state.currency;
      if(previous !== currency) window.dispatchEvent(new CustomEvent('regional-currency-changing',{detail:{previous,currency}}));
      state.currency = currency; state.ready = false; state.date = null;
      state.cadRate = currency === 'CAD' ? 1 : null;
      state.inrRate = currency === 'INR' ? 1 : null;
      update();
      try {
        const pairs = await Promise.all(['CAD','INR'].map(async base => {
          if (base === currency) return 1;
          const response = await fetch(`https://api.frankfurter.dev/v2/rate/${base}/${currency}`,{signal:AbortSignal.timeout(8000)});
          if (!response.ok) throw Error('Exchange rate unavailable');
          const data = await response.json();
          if (!Number.isFinite(data.rate) || data.rate <= 0) throw Error('Invalid exchange rate');
          if(state.currency===currency && /^\d{4}-\d{2}-\d{2}$/.test(data.date||'')) state.date=data.date;
          return data.rate;
        }));
        if (state.currency !== currency) return;
        [state.cadRate,state.inrRate] = pairs;
      } catch (_) { if (state.currency !== currency) return; }
      state.ready = true;
      update();
    }
  };
  document.addEventListener('change', event => {
    if (event.target.matches('[data-currency-select]')) { manualSelection = true; window.MeriCurrency.select(event.target.value); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    update();
    fetch('https://ipapi.co/json/',{signal:AbortSignal.timeout(5000)})
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { const detected=countryCurrencies[data.country_code] || data.currency; if (!manualSelection) window.MeriCurrency.select(supported.includes(detected)?detected:'CAD'); })
      .catch(() => { if (!manualSelection) window.MeriCurrency.select('CAD'); });
  });
})();
