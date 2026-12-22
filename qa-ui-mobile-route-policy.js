'use strict';
// Shared policy for the browser and localhost HTTP harness. No merchant or model access.
const preview=new Set(['/api/calculate','/api/report-coverage']);
function classify(origin,method,url){
 const u=new URL(url);
 if(u.origin===origin){
  const target=u.pathname+u.search+u.hash;
  if(method==='GET'&&target==='/api/checkout/config')return 'disabled-checkout';
  if(method==='POST'&&preview.has(target))return 'preview';
  if(method==='GET'&&!u.pathname.startsWith('/api/'))return 'asset';
 }
 return method!=='GET'||u.pathname.startsWith('/api/')?'blocked':'external-asset';
}
function disabledCheckout(){return {enabled:false,productMode:'adaptive-v1'};}
module.exports={classify,disabledCheckout};
