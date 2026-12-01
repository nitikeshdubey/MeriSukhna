/* Display estimates in the visitor's currency. CAD and INR are source amounts. */
document.documentElement.classList.add('region-allowed');
window.packagePriceText = () => 'Confirm on WhatsApp';
(() => {
  const countryCurrencies = {CA:'CAD',IN:'INR',US:'USD',GB:'GBP',AU:'AUD',NZ:'NZD',DE:'EUR',FR:'EUR',IE:'EUR',IT:'EUR',ES:'EUR',NL:'EUR',AE:'AED',SG:'SGD',MY:'MYR',PK:'PKR',SA:'SAR',QA:'QAR'};
  const supported = ['CAD','INR','USD','GBP','AUD','EUR','NZD','AED','SGD','MYR','PKR','SAR','QAR'];
  const state = {currency:'CAD',cadRate:1,inrRate:null,ready:false};
  let manualSelection = false;
  const format = value => new Intl.NumberFormat(undefined,{style:'currency',currency:state.currency,maximumFractionDigits:2}).format(value);
  const update = () => {
    document.querySelectorAll('[data-service-fee]').forEach(el => { el.textContent = state.cadRate == null ? 'CAD $79.99 (conversion unavailable)' : format(79.99 * state.cadRate); });
    document.querySelectorAll('[data-currency-code]').forEach(el => { el.textContent = state.currency; });
    document.querySelectorAll('[data-currency-select]').forEach(el => { el.value = state.currency; });
    window.dispatchEvent(new Event('regional-prices-ready'));
  };
  window.MeriCurrency = {
    state, format,
    fromCAD: value => state.cadRate == null ? null : value * state.cadRate,
    fromINR: value => state.inrRate == null ? null : value * state.inrRate,
    async select(currency) {
      if (!supported.includes(currency)) return;
      state.currency = currency;
      state.cadRate = currency === 'CAD' ? 1 : null;
      state.inrRate = currency === 'INR' ? 1 : null;
      update();
      try {
        const pairs = await Promise.all(['CAD','INR'].map(async base => {
          if (base === currency) return 1;
          const response = await fetch(`https://api.frankfurter.dev/v2/rate/${base}/${currency}`);
          if (!response.ok) throw Error('Exchange rate unavailable');
          const data = await response.json();
          if (!Number.isFinite(data.rate) || data.rate <= 0) throw Error('Invalid exchange rate');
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
    fetch('https://ipapi.co/json/')
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (!manualSelection) window.MeriCurrency.select(countryCurrencies[data.country_code] || data.currency || 'CAD'); })
      .catch(() => { if (!manualSelection) window.MeriCurrency.select('CAD'); });
  });
})();
