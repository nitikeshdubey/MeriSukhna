// Checks the browser country gate: failed lookups never hide the site, restricted
// countries are blocked, and no package price is displayed.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(__dirname+'/../assets/js/regional-pricing.js','utf8');
async function run(responses){
  const classes=new Set(),gate={replaceChildren(){}};
  const ctx={URL,JSON,Date,Set,AbortSignal,
    document:{readyState:'complete',currentScript:{src:'https://merisukhna.com/assets/js/regional-pricing.js'},documentElement:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}},getElementById:()=>gate,createElement:()=>({}),head:{append(){}}},
    location:{protocol:'https:'},sessionStorage:{getItem:()=>null,setItem(){}},
    fetch:async url=>{const r=responses[new URL(url).host];if(r instanceof Error)throw r;return{ok:true,json:async()=>r};}};
  ctx.window=ctx;vm.runInNewContext(code,ctx);await new Promise(r=>setTimeout(r,20));
  return {classes,price:ctx.packagePriceText('Basic')};
}
(async()=>{
  let r=await run({'ipapi.co':new Error('blocked'),'ipwho.is':new Error('blocked')});
  assert(r.classes.has('region-allowed')&&!r.classes.has('region-blocked'),'Both lookups failing must not hide the site');
  r=await run({'ipapi.co':new Error('blocked'),'ipwho.is':{success:true,country_code:'CA'}});
  assert(!r.classes.has('region-blocked'),'Canada through the fallback is allowed');
  r=await run({'ipapi.co':{country_code:'IN'}});
  assert(r.classes.has('region-blocked'),'India is blocked');
  r=await run({'ipapi.co':new Error('blocked'),'ipwho.is':{success:true,country_code:'PK'}});
  assert(r.classes.has('region-blocked'),'Pakistan through the fallback is blocked');
  assert(!/\d/.test(r.price),'No numeric price is shown');
  const html=fs.readdirSync(__dirname+'/..').filter(f=>f.endsWith('.html')).map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('');
  assert(!/data-package-price|Checking local price/.test(html),'No page renders package prices');
  assert(!/href="(\.\.\/)?(account|admin|ludhiana-developer)"/.test(html),'No public link to sign-in pages');
  console.log('PASS: failed lookups keep the site open, IN/PK blocked, no prices and no sign-in links.');
})().catch(e=>{console.error(e);process.exitCode=1;});
