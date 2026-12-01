(function(root){
 const round=value=>Math.round((value+Number.EPSILON)*100)/100;
 const amount=value=>/^\d{1,9}$/.test(String(value))&&Number(value)>0?Number(value):null;
 const estimate=({fee,deg=0,donation=0,paath=null,hasPaath=false,home=false})=>{
  const paathFee=paath==null?null:round(paath*.1);
  const pending=[];if(fee==null)pending.push('Local coordination fee');if(hasPaath&&paath==null)pending.push('Paath and 10% service charge');if(home)pending.push('Full home arrangement and 50% arrangement charge');
  return {paathFee,known:round((fee||0)+deg+donation+(hasPaath&&paath!=null?round(paath)+paathFee:0)),pending};
 };
 const api={round,amount,estimate};if(typeof module!=='undefined')module.exports=api;else root.MeriPricing=api;
})(typeof window==='undefined'?globalThis:window);
