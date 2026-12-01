(() => {
  const blocked = new Set(['IN', 'PK', 'AF', 'BD']);
  const root = document.documentElement;
  async function client() {
    if(window.MS_API) return;
    for(const file of ['backend-config.js','backend.js']) await new Promise((resolve,reject) => {
      const script=document.createElement('script'); script.src='/assets/js/'+file;
      script.onload=resolve; script.onerror=reject; document.head.append(script);
    });
  }
  async function staff() {
    try { await client(); return !!window.MS_API?.user && await MS_API.rpc('ms_is_staff', {}) === true; }
    catch { return false; }
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const gate = document.createElement('div');
    gate.id = 'regionGate';
    gate.setAttribute('role', 'status');
    const initial = document.createElement('h1'); initial.textContent='Checking availability'; gate.append(initial);
    document.body.prepend(gate);
    function show(title, message) {
      gate.replaceChildren();
      const h = document.createElement('h1'), p = document.createElement('p');
      h.textContent = title; p.textContent = message; gate.append(h,p);
      const retry = document.createElement('button'); retry.textContent = 'Try again'; retry.onclick = () => location.reload(); gate.append(retry);
      const form = document.createElement('form');
      const email = document.createElement('input'), password = document.createElement('input'), submit = document.createElement('button'), status = document.createElement('p');
      email.type='email'; email.required=true; email.autocomplete='username'; email.placeholder='Staff email'; email.setAttribute('aria-label','Staff email');
      password.type='password'; password.required=true; password.autocomplete='current-password'; password.placeholder='Password'; password.setAttribute('aria-label','Password');
      submit.textContent='Staff sign-in'; status.setAttribute('role','status'); form.append(email,password,submit,status); gate.append(form);
      form.onsubmit=async event => {event.preventDefault(); submit.disabled=true; try {await client(); await MS_API.login(email.value.trim(),password.value); password.value=''; if(!await staff()) throw Error('This account does not have staff access'); root.classList.add('region-allowed');} catch(e) {status.textContent=e.message;} finally {submit.disabled=false;}};
    }
    try {
      const response = await fetch('https://ipapi.co/json/', {signal:AbortSignal.timeout(7000)});
      if(!response.ok) throw Error('Region unavailable');
      const data = await response.json();
      if(!/^[A-Z]{2}$/.test(data.country_code||'')) throw Error('Region unavailable');
      if(blocked.has(data.country_code)) {
        if(await staff()) root.classList.add('region-allowed');
        else show('Service unavailable in your region','Meri Sukhna serves families living outside India, Pakistan, Afghanistan and Bangladesh.');
      } else root.classList.add('region-allowed');
    } catch { if(await staff()) root.classList.add('region-allowed'); else show('Could not verify your region','Please retry to check service availability.'); }
  });
})();
