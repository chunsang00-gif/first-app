'use strict';
// Not an integration: ephemeral offline test key, no config/storage/public
// endpoint and no change to actual generation or old report response bytes.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),eq=require('node:util').isDeepStrictEqual,H=require('./report-native-presentation-proof'),{generate}=require('./report-server-contract');
(async()=>{
 let called=0,negative=0,issued=0,network=0;
 const poison=Object.defineProperty({},'enabled',{enumerable:true,get(){called++;throw Error('getter')}});
 assert.equal(H.issue(),null);assert.equal(H.issue(poison),null);assert.equal(called,0);
 const pair=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'}),wrong=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const key=await crypto.webcrypto.subtle.importKey('spki',pair.publicKey.export({type:'spki',format:'der'}),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const badKey=await crypto.webcrypto.subtle.importKey('spki',wrong.publicKey.export({type:'spki',format:'der'}),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const verify=async(e,publicKey=key)=>crypto.webcrypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},publicKey,Buffer.from(e.signature,'base64url'),new TextEncoder().encode(H.canonical(e.payload)));
 const signer={keyId:'offline-ephemeral-test',privateKey:pair.privateKey};
 for(const id of ['money','money00','money64','money90','money94entp','stress86','work62']){
  const m=require('./qa-authored-'+id+'-full-rehearsal'),r=await m.rehearse();assert.equal(r.result.status,'ready');assert.equal(r.actualModelCalls,0);
  const report=r.result.report,packet=require('./report-facts-node').build(m.INPUT),body=[],old=global.fetch;let n=0,synthesis;
  global.fetch=()=>{network++;throw Error('unexpected provider')};
  try{await assert.rejects(generate(m.INPUT,q=>{if(q.stage==='synthesis'){synthesis=structuredClone(q);throw Error('EXPECTED_STOP');}body.push(structuredClone(q));return {sections:structuredClone(r.checkpoints[n++].sections)}},()=>{},()=>{},[],{paidWholeNatalContext:true,enforceBuyerRoute:true}),/EXPECTED_STOP/);}finally{global.fetch=old;}
  assert(!Object.hasOwn(report.meta,H.MARK));
  const o={enabled:true,ordinary:true,signer,report,packet,coverage:r.result.coverage,qa:r.result.qa,bodyRequests:body,synthesis},before=JSON.stringify(report);
  for(const bad of [{...o,enabled:false},{...o,ordinary:false},{...o,signer:undefined},{...o,signer:{...signer,privateKey:pair.publicKey}},{...o,signer:{...signer,keyId:'bad key'}},Object.assign(Object.create({enabled:true}),{...o,enabled:undefined})]){assert.equal(H.issue(bad),null);negative++;}
  const e=H.issue(o);assert(e);assert.equal(await verify(e),true);assert.equal(await verify(e,badKey),false);negative++;issued++;
  assert.equal(e.payload.reportHash,H.digest(report));assert.equal(e.payload.receiptHash,H.digest(report.meta.deliveryContract));assert.equal(e.payload.customerSaleApproved,false);assert.equal(e.payload.presentationOnly,true);
  const current=structuredClone(report);current.meta[H.MARK]=e;assert(eq(H.unsignedReport(current),report));assert.equal(JSON.stringify(report),before);
  for(const mutate of [
   x=>{x.payload.reportHash='a'.repeat(64)},x=>{x.payload.receiptHash='b'.repeat(64)},
   x=>{x.payload.entries[0].sourceRefs.push('natal.year.stem')},x=>{x.payload.entries.push(x.payload.entries[0])},x=>{x.payload.customerSaleApproved=true}
  ]){const bad=structuredClone(e);mutate(bad);assert.equal(await verify(bad),false);negative++;}
  // Only exact emitted native sections can authorize the display proof.
  const native=e.payload.entries.find(x=>x.id),badReport=structuredClone(report);badReport.sections.find(s=>s.id===native.id).title+=' 변조';
  assert.equal(H.issue({...o,report:badReport}),null);negative++;
  assert.equal(H.issue({...o,bodyRequests:body.slice(1)}),null);negative++;
  assert.equal(H.issue({...o,qa:{...r.result.qa,pass:false}}),null);negative++;
  assert.equal(H.issue({...o,packet:{...packet,chart:{...packet.chart,day:'甲子'}}}),null);negative++;
  assert.equal(H.issue({...o,report:current}),null);negative++;
 }
 assert.equal(network,0);console.log(JSON.stringify({status:'PASS',ordinaryIssued:issued,negative,defaultDisabled:true,responseContractChanged:false,actualProviderCalls:0,productionKeyConfigured:false,saleApproved:false}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
