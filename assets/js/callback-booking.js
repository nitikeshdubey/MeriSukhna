(() => {
  const section = document.getElementById('callbackBooking');
  const api = window.MS_API;
  if (!section || !api) return;
  const staff = section.dataset.view === 'staff';
  const content = section.querySelector('[data-callback-content]');
  const status = section.querySelector('[role=status]');
  const toggle = section.querySelector('button');
  const stamp = new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let generation = 0;

  function element(tag, text) {
    const node=document.createElement(tag);
    if(text!==undefined) node.textContent=text;
    return node;
  }
  function control(label,field){
    const wrap=element('label',label+' ');
    wrap.className='field';wrap.append(field);return wrap;
  }
  function options(values) {
    const select=element('select');
    for(const [value,title] of values) select.add(new Option(title,value));
    return select;
  }
  function action(text,perform){
    const button=element('button',text);button.type='button';button.className='ms-button secondary';
    button.onclick=async()=>{
      button.disabled=true;
      try{
        const message=await perform();await render();status.textContent=message;
      }catch(error){status.textContent=error.message;}
      finally{button.disabled=false;}
    };
    return button;
  }
  function booking(slots){
    const box=element('div');
    const choice=options(slots.map(s=>[s.slot_id,stamp.format(new Date(s.starts_at))+' · '+s.language]));
    const phone=element('input');phone.type='tel';phone.autocomplete='tel';phone.maxLength=24;
    const language=options([['English','English'],['Punjabi','Punjabi']]);
    function languages(){
      const slot=slots[choice.selectedIndex];language.value=slot.language==='Punjabi'?'Punjabi':'English';language.disabled=slot.language!=='Either';
    }
    choice.onchange=languages;languages();
    box.append(control('Available times · '+localZone,choice));
    if(!api.user){const link=element('a','Sign in to book a callback');link.href='/account#callbackBooking';box.append(link);return box;}
    box.append(control('Call language',language),control('Phone with country code',phone),action('Book this callback',async()=>{
      const number=phone.value.replace(/[ ()-]/g,'');
      if(!/^\+[1-9]\d{6,14}$/.test(number)){phone.focus();throw Error('Enter your phone number starting with + and the country code.');}
      await api.rpc('book_callback',{slot_id:choice.value,phone:number,language:language.value});
      return 'Callback booked. Your confirmed time is listed below.';
    }));
    return box;
  }
  function publisher(){
    const box=element('div'),time=element('input');time.type='datetime-local';
    const language=options(['Either','English','Punjabi'].map(v=>[v,v]));
    box.append(element('h3','Publish a 30-minute callback slot'),control('Start time · '+localZone,time),control('Available language',language),action('Publish slot',async()=>{
      const start=new Date(time.value);if(!Number.isFinite(start.getTime())||start<=new Date())throw Error('Choose a future date and time.');
      if(start.getUTCMinutes()%30!==0||start.getSeconds()!==0)throw Error('Choose a start time on a UTC half-hour boundary.');
      await api.rpc('publish_callback',{slot_time:start.toISOString(),language:language.value});return 'Slot published.';
    }));return box;
  }
  async function render(){
    const token=++generation;content.replaceChildren();status.textContent='Checking callback availability…';
    try{
      if(api.recovery)throw Error('Complete account recovery first.');
      if(staff&&(!api.user||!await api.rpc('ms_is_staff',{})))throw Error('Staff sign-in is required.');
      const slots=staff?[]:await api.rpc('callback_availability',{});
      const agenda=api.user?await api.rpc('callback_agenda',{staff_view:staff}):[];
      if(token!==generation)return;
      if(staff)content.append(publisher());
      else if(!agenda.some(s=>!s.cancelled&&new Date(s.starts_at)>new Date())){
        if(slots.length)content.append(booking(slots));
        else{const p=element('p','No bookable times are available. '),link=element('a','Request a preferred callback window in the package builder.');link.href='/customize';p.append(link);content.append(p);}
      }
      if(agenda.length){content.append(element('h3',staff?'Callback schedule':'Your callbacks'));
        for(const slot of agenda){
          const row=element('div'),label=slot.cancelled?'Cancelled':slot.booked?'Booked':'Available';
          row.append(element('p',stamp.format(new Date(slot.starts_at))+' · '+localZone+' · '+slot.language+' · '+label+(slot.phone?' · '+slot.phone:'')));
          if(!slot.cancelled&&new Date(slot.starts_at)>new Date())row.append(action(staff?'Withdraw this slot':'Cancel this callback',async()=>{
            await api.rpc('cancel_callback',{slot_id:slot.slot_id,withdraw_slot:staff});return staff?'Slot withdrawn.':'Callback cancelled.';
          }));
          content.append(row);
        }
      }
      status.textContent='';
    }catch(error){if(token===generation)status.textContent=error.message+' You can also request a callback in the package builder.';}
  }
  toggle.onclick=render;
  document.addEventListener('ms-session-changed',()=>{generation++;content.replaceChildren();status.textContent='';});
  if(location.hash==='#callbackBooking')render();
})();
