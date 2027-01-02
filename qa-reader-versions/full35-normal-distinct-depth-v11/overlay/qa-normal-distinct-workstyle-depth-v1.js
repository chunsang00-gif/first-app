'use strict';
// Feature-off reader-only projection. The runner must first rederive the
// current canonical packet, plan, graph and exact native owner. Neither this
// retained digest nor the example is a new natal source or an actual job fact.
const A=require('node:assert/strict'),F=require('./qa-normal-backup83-current-family'),B=require('./report-fact-bindings'),Edge=require('./report-paid-interpretive-bridge'),Reader=require('./report-reader-policy'),h=F.h,eq=require('node:util').isDeepStrictEqual;
const target='career.workstyle',refs=['natal.month.stem','natal.year.hidden.甲'];
const originalRaw='0d6ad88d661ba94263cb4bd35cfab6ed8162586ab87ea9208bd91b9c2b5123c3';
const nativeOwner='f9e347f74863955444289af5c225fb4b14aac192412b48f1dc4b993013f53600',currentNativeOwner='23dd7b2f8f447207396a56e5e79f489f067de99993a50fce6997c78a4028d101';
const nativeTask='c748ed88e8717bb23898e6d6a9cdb25ce02f524b9b223a8c834c6ea0320f0b15',graphSlot='affdefd10dd3175ec62c96404a841d0404ab95e9137bcd5eb72f328cb7b8fcf7';
const scene='처음 사용하는 가격표 출력기로 진열대에 붙일 가격표를 만든다고 해 볼까요. 가격은 맞는데 상품 이름이 잘려 나온다면 글자 배치나 인쇄 설정을 살펴볼 수 있습니다. 글자는 잘 보이지만 판매 가격이 다르다면 원자료와 입력값부터 대조해야 합니다. 기계를 작동시키는 법을 모두 알더라도 어느 부분에서 잘못됐는지 확인해야 해결 방법을 찾을 수 있기 때문입니다. 반대로 결과가 맞다고 해서 그 과정까지 제대로 파악했다고 볼 수는 없습니다.';
function project(packet,id,raw,meta){
 if(id!==target)return {raw,receipt:null};
 A(F.valid(packet)&&F.plain(raw)&&F.plain(meta),'WORKSTYLE_DEPTH_CURRENT_PACKET_OR_SHAPE');
 A.equal(h(raw),originalRaw,'WORKSTYLE_DEPTH_NATIVE_RAW_DRIFT');
 A.equal(meta.adapter,'native-current-source-owned-row-v2');A.equal(meta.nativeOwnerDigest,nativeOwner);
 A.equal(meta.currentNativeOwnerDigest,currentNativeOwner);A.equal(meta.currentNativeTaskDigest,nativeTask);
 A.equal(meta.ordinarySlotDigest,graphSlot);A.equal(meta.baseOnly,true);A.equal(meta.actualNativePreflightPassed,true);
 A.equal(meta.graphSourceBinding,null);A.deepEqual(meta.typedEvidence,[]);A.deepEqual(meta.ownerObligations,[]);
 A.deepEqual(raw.basis.refs,refs);
 const atoms=B.build(packet),selected=refs.map(r=>atoms.find(a=>a.id===r));
 A(selected.every(Boolean));A.deepEqual(selected.map(a=>[a.stem,a.tenGod,a.position,a.layer,a.observedBehavior]),[['庚','편인','월간','천간',false],['甲','식신','연지','지장간',false]]);
 const rel=Edge.exactElementRelation(...selected);A.equal(rel.elementalDirection,'control-on-day');A.equal(rel.realizedEffect,false);A.equal(rel.predictedIncomeOrBehavior,false);
 A.equal(meta.sourceEvidence.length,2);A.equal(new Set(meta.sourceEvidence.map(x=>x.ref)).size,2);A(selected.every(a=>meta.sourceEvidence.some(e=>e.ref===a.id&&e.digest===h(a))));
 const old=raw.text.split('\n\n');A.equal(old.length,3);
 A(old[1].includes('사진 편집 프로그램'));
 const next=structuredClone(raw);next.text=[old[0],scene,old[2]].join('\n\n');
 A.equal(h(next.basis),h(raw.basis));A(!Reader.errors([next.label,next.text]).length);
 return {raw:next,receipt:{kind:'normal-distinct-workstyle-reader-diagnosis-v1',originalRawDigest:h(raw),projectedRawDigest:h(next),nativeOwnerDigest:nativeOwner,currentNativeOwnerDigest:currentNativeOwner,sourceEvidence:meta.sourceEvidence,freeRecapPrefixDigest:h(old[0]),basisDigest:h(raw.basis),baseOnlyStillTrue:true,projectionOnly:true,newSource:false,fictionalExampleOnly:true,actualAuthority:false,independentPaidValueApproved:false}};
}
module.exports=Object.freeze({project});
