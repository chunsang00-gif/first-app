'use strict';
// Explicit source-owned editorial projection after current native/source checks.
// Frozen digests are comparators, never source authority or new receipt.
const A=require('node:assert/strict'),F=require('./qa-normal-backup83-current-family'),Reader=require('./report-reader-policy'),specs=require('./qa-normal-distinct-reader-edits-v6.json'),h=F.h;
function project(packet,id,raw){if(!Object.hasOwn(specs,id))return {raw,receipt:null};A(F.valid(packet)&&F.plain(raw),'DISTINCT_READER_SOURCE_INVALID');const x=specs[id];A.equal(h(raw),x.sourceRawDigest,'DISTINCT_READER_CURRENT_RAW_DRIFT');
 const next=structuredClone(raw);for(const [key,changes] of Object.entries(x.edits))for(const [a,b] of changes){A.equal(next[key].split(a).length,2);next[key]=next[key].replace(a,b)}
 A.equal(h(next),x.projectedDigest);A(!Reader.errors([next.label,next.text]).length,'DISTINCT_READER_POLICY');A.equal(h(next.basis),h(raw.basis));
 return {raw:next,receipt:{kind:'distinct-reader-source-projection-v6',sourceRawDigest:h(raw),projectedDigest:h(next),basisDigest:h(raw.basis),projectionOnly:true,actualAuthority:false}};
}
module.exports=Object.freeze({project});
