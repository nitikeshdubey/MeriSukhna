/* Browser convenience gate. The site shows by default; it is hidden only when the
   country lookup positively returns a restricted country. A failed lookup never
   blocks a visitor. Prices are not shown: every request is quoted on WhatsApp. */
(() => {
  const restricted = new Set(['IN', 'PK', 'AF', 'BD']);
  const root = document.documentElement;
  const ownScript = document.currentScript?.src;
  window.packagePriceText = () => 'Personal quote on WhatsApp';
  async function staffPreview() {
    try {
      if (!window.MS_API?.recovery && !sessionStorage.getItem('ms-session-v1')) return false;
      const assetBase = new URL('.', ownScript);
      for (const file of ['backend-config.js', 'backend.js']) {
        if (file === 'backend-config.js' && window.MS_BACKEND || file === 'backend.js' && window.MS_API) continue;
        await new Promise((resolve, reject) => { const script = document.createElement('script'); script.src = new URL(file, assetBase); script.onload = resolve; script.onerror = reject; document.head.append(script); });
      }
      if (!window.MS_API.user && !window.MS_API.recovery) return false;
      return await MS_API.rpc('ms_is_staff', {}) === true;
    } catch { return false; }
  }
  function block() {
    root.classList.add('region-blocked');
    root.classList.remove('region-allowed');
    const gate = document.getElementById('regionGate');
    if (!gate) return;
    const heading = document.createElement('p'); heading.className = 'region-gate-title'; heading.textContent = 'Service unavailable in your region';
    const text = document.createElement('p'); text.textContent = 'MERI SUKHNA is for families living outside India, Pakistan, Afghanistan and Bangladesh.';
    gate.replaceChildren(heading, text);
  }
  async function json(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new Error('Service unavailable');
    return response.json();
  }
  async function countryCode() {
    try { const saved = JSON.parse(sessionStorage.getItem('ms-country-v3')); if (saved && Date.now() - saved.time < 3600000 && /^[A-Z]{2}$/.test(saved.code)) return saved.code; } catch {}
    let code = '';
    try { const geo = await json('https://ipapi.co/json/'); code = geo.country_code || ''; } catch {}
    if (!/^[A-Z]{2}$/.test(code)) { try { const geo = await json('https://ipwho.is/'); code = geo.success === true ? geo.country_code || '' : ''; } catch {} }
    if (!/^[A-Z]{2}$/.test(code)) return '';
    try { sessionStorage.setItem('ms-country-v3', JSON.stringify({ time: Date.now(), code })); } catch {}
    return code;
  }
  async function start() {
    root.classList.add('region-allowed');
    if (location.protocol === 'file:') return;
    const code = await countryCode();
    if (restricted.has(code) && !await staffPreview()) block();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
