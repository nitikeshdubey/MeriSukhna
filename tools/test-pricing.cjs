const assert=require('node:assert/strict');const p=require('../assets/js/pricing-model.js');
const vm=require('node:vm'),fs=require('node:fs');
const browser={window:{dispatchEvent(){}},document:{addEventListener(){}},Event:class{},CustomEvent:class{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/regional-pricing.js'),'utf8'),browser);
assert.equal(browser.window.MeriCurrency.price99(38),39.99);
assert.equal(browser.window.MeriCurrency.price99(42),49.99);
assert.equal(browser.window.MeriCurrency.price99(79.99),79.99);
assert.equal(browser.window.MeriCurrency.price99(5000),4999.99);
assert.equal(p.amount('20'),20);for(const v of ['0','-5','1.2','abc','1e3','1000000000'])assert.equal(p.amount(v),null);
assert.deepEqual(p.estimate({fee:79.99,deg:20,donation:30,paath:100,hasPaath:true}),{paathFee:10,known:239.99,pending:[]});
assert.equal(p.estimate({fee:79.99,home:true}).known,79.99);assert.equal(p.estimate({fee:79.99,home:true}).pending.length,1);
assert.equal(p.estimate({fee:null,hasPaath:true}).pending.length,2);
assert.equal(p.estimate({fee:79.99}).known,79.99); // Complimentary Rumala is never a cash deduction.
console.log('Pricing: positive digit inputs, separate Paath fee, pending home quote and no offer deduction pass');
