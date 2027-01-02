'use strict';
// Reader-only current-source reauthoring. This is not a new paid topic,
// not an approval of customer value, and not ownership of a delivered row.
const C=require('node:crypto'),{isDeepStrictEqual:eq,types:{isProxy}}=require('node:util'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),O=require('./report-native-mbti-difference-omission'),W=require('./report-generation-request'),Wire=require('./report-wire'),Pre=require('./report-provider-preflight'),Schema=require('./report-schema.json'),Reader=require('./report-reader-policy'),Source=require('./report-full35-normal-source-rows-v3'),Core=require('./qa-normal-core-relationship-source-v2'),P=require('./qa-normal-prospective-plan-v5'),Graph=require('./qa-normal-prospective-graph-v5');
const ids=Object.freeze(['saju_core.strength','stress.trigger','stress.response']),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const specs=Object.freeze({
 'saju_core.strength':{refs:['natal.month.stem','natal.month.hidden.甲'],roles:['겁재','정관'],stems:['戊','甲']},
 'stress.trigger':{refs:['natal.year.hidden.甲','natal.year.stem'],roles:['정관','편관'],stems:['甲','乙'],variant:'prospective-v7/source-only-stress-trigger-v1'},
 'stress.response':{refs:['natal.year.stem','natal.month.hidden.丙'],roles:['편관','정인'],stems:['乙','丙'],variant:'prospective-v7/source-only-stress-response-v1'}
});
function plain(x,seen=new WeakSet(),depth=0){if(depth>30)return false;if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(!x||typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length');ok=Object.getPrototypeOf(x)===Array.prototype&&n&&n.value<=10000&&Reflect.ownKeys(x).length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length<=10000&&Reflect.ownKeys(x).every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return typeof k==='string'&&d?.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)});seen.delete(x);return !!ok}
// These three slots have no typed-context dependency. Recalculate the complete
// canonical source slot against the empty reader-context graph (the slot is
// exactly the same with explicit consent), and then match all fields, including
// source plan and prior-owner obligations. Cache only private canonical slots.
const canonicalSlotCache=new Map();
function exactCanonicalSlot(packet,id,slot){const key=h(packet.calculationInput);let expected=canonicalSlotCache.get(key);if(!expected){const plan=P.plan(packet.calculationInput,{}),g=Graph.graph(packet.calculationInput,{},plan);if(!g?.slots)return false;expected=g.slots.filter(x=>ids.includes(x.id));if(canonicalSlotCache.size>=8)canonicalSlotCache.clear();canonicalSlotCache.set(key,expected)}return eq(slot,expected.find(x=>x.id===id))}
function nativeCore(packet,slot){
 const ch='saju_core',t='strength',ordinary=O.ordinaryPlan(packet,G.preflight(packet)),q={stage:'body',facts:packet,requestedSections:[ch],analysisGuidance:{...G.forRequest([ch],packet.person.mbti),editorialBlueprint:{[ch]:ordinary[ch]}},paidWholeNatalContext:true,separateReaderQuestionFromCore:true,paidCoreDepthV2:false};
 const c=W.compile(q),schema=W.schema(q,Wire.schemaFor(q,Schema));require('./report-instruction-audit').assertTransport(q,c);
 if(Pre.inspect(q,c,schema).length)return null;
 return Core.row(packet,ch+'.'+t,slot,c.task.chapters[ch].topics[t]);
}
function prospectiveExact(slot,spec,atoms){
 const p=slot.prospective,expected=spec.refs.map((ref,i)=>({ref,digest:h(atoms[i])}));
 return slot.selectedSourceKind==='prospective-candidate'&&slot.ordinary===null&&p&&p.variant===spec.variant&&eq(p.internalCalculationRefs,spec.refs)&&eq(p.candidateVisibleCitationRefs,spec.refs)&&eq(p.internalOnlyCalculationRefs,[])&&eq(p.internalSourceEvidence,expected)&&eq(p.visibleSourceEvidence,expected)&&eq(p.typedReaderInputPaths,[])&&eq(p.typedEvidenceRefs,[])&&eq(p.typedSourceEvidence,[])&&p.inventoryProjection===null&&typeof p.sourcePlanBinding==='string'&&/^[a-f0-9]{64}$/.test(p.sourcePlanBinding)&&p.typedContextBinding===null&&p.requiredExplicitContext===null&&p.sourceOwnerObligations?.actualRunOwnershipVerified===false&&p.sourceOwnerObligations.archiveAuthority===false&&p.sourceOwnerObligations.additionalExactMeaningAndUniqueOwnershipReviewRequired===true&&p.oldLiteralSatisfied===false&&p.visibleCitationMeaningApproved===false&&p.actualCitationVerified===false;
}
function apply(packet,id,raw,slot){try{
 if(!ids.includes(id)||!plain(packet)||!plain(raw)||!plain(slot)||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||slot.id!==id||slot.actualCurrentRunOwnerVerified!==false||slot.actualDeliveryVerified!==false||slot.holdReason!==null||Object.keys(raw).sort().join(',')!=='basis,label,text'||Object.keys(raw.basis).sort().join(',')!=='condition,interpretation,limit,refs')return null;
 const spec=specs[id],ledger=B.build(packet),atoms=spec.refs.map(x=>ledger.find(a=>a.id===x));if(!exactCanonicalSlot(packet,id,slot)||!eq(raw.basis.refs,spec.refs)||!atoms.every(Boolean)||!eq(atoms.map(x=>x.tenGod),spec.roles)||!eq(atoms.map(x=>x.stem),spec.stems))return null;
 let canonical,out;
 if(id==='saju_core.strength'){
  canonical=nativeCore(packet,slot);
  out={...raw,label:'함께 쓸 몫과 각자의 역할',text:'여럿이 같이 쓸 물품을 준비할 때 나누어 놓을 몫과 각자 맡을 일은 다른 문제입니다. 예를 들어 공용 장비를 한 시간씩 쓴다고 해도, 사용 뒤 정리할 책임까지 반드시 같은 사람에게 돌아가는 것은 아닙니다.\n\n태어난 달의 전통 풀이에서는 한정된 물품을 놓고 몫을 살피는 의미와 정해 둔 역할을 맡는 의미가 함께 나옵니다. 무엇을 나눌지와 누가 무엇을 맡을지를 별도로 생각해 보는 것이 기존 무료 풀이의 핵심입니다. 이 부분은 앞선 풀이를 짧게 되짚는 내용입니다.'};
 }else{
  if(!prospectiveExact(slot,spec,atoms))return null;
  canonical=Source.row(packet,id);
  if(id==='stress.trigger'){
   out={...raw,label:'기존 조건을 바꾼 것인지, 한 번의 예외인지',text:'전통 풀이에서 태어난 해에는 정해 둔 조건을 따르는 의미와 예상 밖의 요구에 대응하는 의미가 함께 있습니다. 두 의미 중 어느 한쪽이 다른 쪽의 힘을 키우거나 막는 관계로 읽지는 않습니다. 그래서 어느 조건이 우선한다고 정하기보다는, 두 요구가 정말 같은 범위에 해당하는지 구별해 볼 수 있습니다.\n\n가령 필수 서류를 낸 신청만 받는다는 안내가 있던 상황을 떠올려 보세요. “오늘 들어오는 신청은 모두 서류 없이 받아 주세요”와 “이번 한 건만 서류 없이 받아 주세요”는 서로 다른 요구입니다. 앞의 말은 오늘 접수하는 모든 신청을 대상으로 하고, 뒤의 말은 한 건에만 예외를 요청합니다. 단지 “서류 없이도 접수해 주세요”라고만 했다면 어느 쪽을 가리키는지 드러나지 않습니다. 두 문구의 적용 범위를 살펴보는 가상 상황이며, 실제 겪은 스트레스나 그 정도를 뜻하지 않습니다.'};
  }else{
   out={...raw,label:'새 요청을 반복하는 말과 조건을 풀어 주는 설명',text:'앞의 접수 상황에서 새 요청을 다시 말한다고 해서 기존 서류 조건이 어디까지 적용되는지 알게 되는 것은 아닙니다. “서류 없이 받아 주세요”는 요청을 반복하는 말입니다. 반면 “정해 둔 서류 조건은 일반 신청에 적용되고, 이번 신청은 별도 예외를 요청한 것입니다”라는 말은 서로 다른 두 조건을 풀어 주는 설명입니다. 설명의 내용이 사실인지 별도로 확인해야 하며, 요청을 설명하는 것과 실제로 접수를 승인하는 일도 다릅니다.\n\n태어난 해에서 뜻밖의 요구에 대응하는 의미가 태어난 달의 설명을 받아 이해하는 의미를 뒷받침하는 방향으로 읽힙니다. 요청 자체와 요청의 뜻을 알아듣게 설명하는 과정을 나누어 살펴보는 해석입니다. 예시에 나온 대화는 실제로 있었던 일이 아니며, 이런 설명을 하면 부담이 덜어지거나 문제가 해결된다고 예측하지 않습니다.'};
  }
 }
 if(!canonical||!eq(canonical,raw)||!eq(out.basis,raw.basis)||Reader.errors([out.label,out.text]).length)return null;
 return {row:out,receipt:{kind:'normal-reader-stress-depth-overlay-v2',topicId:id,sourceCandidateDigest:h(raw),sourceEvidenceDigest:h(raw.basis),readerRowDigest:h(out),graphSlotDigest:h(slot),publicRecapOnly:id==='saju_core.strength',additionalPaidValueApproved:false,actualNormalReportApproved:false}};
 }catch{return null}}
module.exports=Object.freeze({ids,apply});
