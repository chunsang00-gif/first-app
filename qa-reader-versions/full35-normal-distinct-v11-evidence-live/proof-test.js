'use strict';const A=require('node:assert/strict'),fs=require('fs'),vm=require('node:vm'),C=require('node:crypto');
const html=fs.readFileSync('draft.html','utf8'),code=html.split('// BEGIN_COMBINED_READER_PROOF')[1].split('// END_COMBINED_READER_PROOF')[0],m=vm.runInNewContext(code+';({verifiedCombinedOwners})',{crypto:C.webcrypto,TextEncoder});
const a=require(require('node:path').resolve(process.env.ARTIFACT)),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex'),cp=structuredClone;
(async()=>{
 if(process.env.EXTENSION)a.result.readerCoreSupplementGraph=require(require('node:path').resolve(process.env.EXTENSION));
 const map=await m.verifiedCombinedOwners(a.result,a.review);A(map,'ACTUAL_V11_PROOF_REJECTED');A.equal(map.size,35);A.equal([...map.values()].reduce((n,z)=>n+z.sourceRefs.length,0),82);A.equal([...map.values()].reduce((n,z)=>n+z.typedRefs.length,0),28);
 const tests=[
 ['missing dynamic graph',x=>delete x.readerCoreSupplementGraph],
 ['stale dynamic graph',x=>x.readerCoreSupplementGraph.contextBinding='0'.repeat(64)],
 ['dynamic graph self-rehashed',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[0];x.readerCoreSupplementGraph.occurrenceBinding='0'.repeat(64);p.receipt.sourceReceipt.supplementGraphDigest=h(x.readerCoreSupplementGraph);const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[0]=h(rest);s.reportDigest=h(s.report)}],
 ['dynamic graph semantic field self-rehashed',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[0];x.readerCoreSupplementGraph.internalEvidence[0].digest='0'.repeat(64);p.receipt.sourceReceipt.supplementGraphDigest=h(x.readerCoreSupplementGraph);const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[0]=h(rest);s.reportDigest=h(s.report)}],
 ['remove projection',x=>x.normalDevelopmentAssembly.readerProjections.pop()],
 ['add third projection',x=>x.normalDevelopmentAssembly.readerProjections.push(cp(x.normalDevelopmentAssembly.readerProjections[0]))],
 ['swap projections',x=>x.normalDevelopmentAssembly.readerProjections.reverse()],
 ['swap projection digest',x=>x.normalDevelopmentAssembly.report.meta.deliveryContract.readerProjectionDigests.reverse()],
 ['wrong review',(_x,r)=>r.reviewDigest='0'.repeat(64)],
 ['wrong source version',(_x,r)=>r.sourceVersion='unknown'],
 ['wrong packet binding',(_x,r)=>r.packetBinding='0'.repeat(64)],
 ['forged owner refs',x=>x.liveOwnerDiagnostics[1].sourceRefs.push('facts.qiEvidence')],
 ['forged checkpoint',x=>x.developmentCheckpointRows[1].row.text+='거짓'],
 ['forged body',x=>x.normalDevelopmentAssembly.report.sections[0].body[1]+='거짓'],
 ['forged report evidence rehashed',x=>{const s=x.normalDevelopmentAssembly;s.report.sections[0].evidence[1]=s.report.sections[0].evidence[1].replace('facts.seasonalEvidence','facts.natalClashes');s.reportDigest=h(s.report)}],
 ['wrong current owner rehashed',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[0];p.receipt.ownerCheckpointDigest=x.developmentCheckpointRows[0].checkpointDigest;const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[0]=h(rest);s.reportDigest=h(s.report)}],
 ['extra source with rehashed receipt',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[0];p.row.basis.refs.push('facts.natalClashes');p.receipt.sourceReceipt.currentNewSourceEvidence.push({ref:'facts.natalClashes',digest:'0'.repeat(64)});p.receipt.projectionRowDigest=h(p.row);p.receipt.sourceReceipt.newRowDigest=h(p.row);const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[0]=h(rest);s.reportDigest=h(s.report)}],
 ['extra receipt key self-rehashed',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[1];p.receipt.forged=true;const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[1]=h(rest);s.reportDigest=h(s.report)}],
 ['replace current source evidence hash self-rehashed',x=>{const s=x.normalDevelopmentAssembly,p=s.readerProjections[0];p.receipt.sourceReceipt.currentNewSourceEvidence[0].digest='0'.repeat(64);const {projectionReceiptDigest,...rest}=p.receipt;p.receipt.projectionReceiptDigest=h(rest);s.report.meta.deliveryContract.readerProjectionDigests[0]=h(rest);s.reportDigest=h(s.report)}]
 ];for(const [name,mut] of tests){const x=cp(a.result),r=cp(a.review);mut(x,r);A.equal(await m.verifiedCombinedOwners(x,r),null,name)}
 console.log(JSON.stringify({pass:true,native:78,supplemental:4,typed:28,denied:tests.length,freshOrReconstructedArtifact:true}));
})().catch(e=>{console.error(e);process.exitCode=1});
