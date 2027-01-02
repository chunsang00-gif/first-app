'use strict';
// Source-bound reader development refinement. No new facts, no new natal
// sources, no typed data reuse, no standalone owner or receipt authority.
// The runner has already independently verified the entire plan/graph and
// compiled the strict native owner. This projection preserves that owner.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./qa-normal-backup83-current-family'),Old=require('./qa-normal-distinct-reader-overlay-v6'),Reader=require('./report-reader-policy'),h=F.h;
const specs=Object.freeze({
 'mbti_contradiction.information':Object.freeze({
   source:'705c37b9bb535d482b4da73381713a54b1df55e408931e113d3ee15e16308eeb',
   slotDigest:'756128d35692185f41449d0a7e3163bf97ae5d81709422905446b87dc787f0d8',
   nativeTaskDigest:'03e1e7a3c3ecf715267748b89041394c8fc35045fc8ca315f7726f33be17f9da',
   text:'앞의 예에서 안내문 두 장의 개장 시각마저 서로 다르다면 어느 쪽이 맞는지 새로 확인해야 합니다. 게시 날짜만 보지 말고 해당 장소에서 정정한 공지가 있는지도 찾아보세요. 정정 여부를 알 수 없다면 두 시각 중 하나를 임의로 고르지 않고 아직 모르는 사실로 남겨 두는 편이 낫습니다.'
 }),
 'mbti_contradiction.judgment':Object.freeze({
   source:'6803298c7be6fb46db5503262c6398744bd246597ad32c55bbac4c3409eef5dd',
   slotDigest:'d84d126e5fd3f2630e30638fff870ba4b95216c0d14bc9e845d84f09d448480a',
   nativeTaskDigest:'a8b945c1044a07928ce45aca560cbf71aab75eff2ab6d535ef4640d83f385cf3',
   text:'화면 안내를 읽기 어려운 사람이 두 명, 종이 안내를 받기 어려운 사람이 한 명이라고 가정해 봅시다. 불편한 사람이 더 적다는 이유만으로 한 방식을 고르면 꼭 안내받아야 할 사람이 빠질 수도 있습니다. 화면을 읽기 어려운 사람에게만 큰 글씨의 종이 안내를 따로 주는 방법도 있습니다. 전달 방법은 달라도 참석자 모두에게 같은 장소와 시각이 전달되어야겠지요.'
 })
});
function project(packet,id,nativeRaw,raw,meta,slot){
 if(!Object.hasOwn(specs,id))return {raw,receipt:null};
 A(F.valid(packet)&&F.plain(nativeRaw)&&F.plain(raw)&&F.plain(meta)&&F.plain(slot),'MBTI_DEPTH_CANONICAL_INPUT');
 const expected=specs[id],known=Old.project(packet,id,nativeRaw);
 A(eq(known.raw,raw)&&eq(known.receipt,meta.readerProjection??null)&&h(raw)===expected.source,'MBTI_DEPTH_CURRENT_RAW_DRIFT');
 A(eq(nativeRaw.basis,raw.basis)&&eq(raw.basis.refs,['person.mbti']),'MBTI_DEPTH_BASIS');
 A(slot.id===id&&slot.selectedSourceKind==='ordinary-eligible-only'&&slot.ordinary&&h(slot)===meta.ordinarySlotDigest&&h(slot)===expected.slotDigest&&meta.ordinaryTaskDigest===slot.ordinary.rawOrdinaryTaskDigest,'MBTI_DEPTH_CURRENT_SLOT');
 const source=[{ref:'person.mbti',digest:h(packet.person.mbti)}];
 A(eq(slot.ordinary.sourceEvidence,source)&&eq(slot.ordinary.compileAllowedCandidateCitationRefs,['person.mbti'])&&eq(meta.sourceEvidence,source),'MBTI_DEPTH_CURRENT_SOURCE');
 const nativeCurrent=h({id,label:nativeRaw.label,text:nativeRaw.text,basis:{refs:nativeRaw.basis.refs,interpretation:nativeRaw.basis.interpretation,condition:nativeRaw.basis.condition,limit:nativeRaw.basis.limit}});
 A(meta.adapter==='native-current-source-owned-row-v2'&&meta.currentNativeOwnerDigest===nativeCurrent&&meta.currentNativeTaskDigest===expected.nativeTaskDigest&&meta.nativeOwnerDigest===null&&meta.actualNativePreflightPassed===true&&meta.baseOnly===true&&meta.additionalEditorialOrSourceReviewRequired===true&&meta.graphSourceBinding===null&&eq(meta.typedEvidence,[])&&eq(meta.ownerObligations,[]),'MBTI_DEPTH_CURRENT_NATIVE_OWNER');
 const next=structuredClone(raw);next.text+='\n\n'+expected.text;
 A(next.text.startsWith(raw.text+'\n\n')&&eq(next.basis,raw.basis)&&next.label===raw.label&&!Reader.errors([next.label,next.text]).length,'MBTI_DEPTH_READER_POLICY');
 return {raw:next,receipt:{kind:'current-native-mbti-reader-depth-v2',sourceRawDigest:h(raw),projectedDigest:h(next),sourceEvidenceDigest:h(source),basisDigest:h(raw.basis),nativeOwnerDigest:nativeCurrent,graphSlotDigest:h(slot),exactPreviousReaderPrefix:true,hypotheticalOnly:true,additionalFacts:0,baseOnly:true,authority:false,independentPaidValueApproved:false}};
}
module.exports=Object.freeze({project});
