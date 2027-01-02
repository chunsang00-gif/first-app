'use strict';
// Ordinary source rows only. Public recap is not additional paid value.
// No stored report, private fixture, caller-selected author or receipt.
const C=require('node:crypto'),{isDeepStrictEqual:eq,types:{isProxy}}=require('node:util');
const F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),O=require('./report-native-mbti-difference-omission'),W=require('./report-generation-request'),Wire=require('./report-wire'),Pre=require('./report-provider-preflight'),Schema=require('./report-schema.json'),R=require('./report-reader-policy'),Public=require('./report-reading-sample'),Edge=require('./report-paid-interpretive-bridge');
const h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function plain(x,seen=new WeakSet(),depth=0){
 if(depth>30)return false;
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;
 if(!x||typeof x!=='object'||isProxy(x)||seen.has(x))return false;
 seen.add(x);let ok;
 if(Array.isArray(x)){
  const n=Object.getOwnPropertyDescriptor(x,'length');ok=Object.getPrototypeOf(x)===Array.prototype&&n&&n.value<=10000&&Reflect.ownKeys(x).length===n.value+1;
  for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)}
 }else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length<=10000&&Reflect.ownKeys(x).every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return typeof k==='string'&&d?.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)});
 seen.delete(x);return !!ok;
}
function compile(packet,ch,ordinary){
 const ids=[ch],q={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:{[ch]:ordinary[ch]}}};
 if(ch==='saju_core')Object.assign(q,{paidWholeNatalContext:true,separateReaderQuestionFromCore:true,paidCoreDepthV2:false});
 else if(ch==='relationship'){
  q.paidCompactDomainContext=true;
  for(const [name,flag] of [['pair','paidNativeRelationshipPairReader'],['expression','paidNativeRelationshipExpressionReader'],['singleton-reader','paidNativeRelationshipSingletonReader']])
   if(require('./report-native-relationship-'+name).qualify(q))q[flag]=true;
 }
 const compiled=W.compile(q),schema=W.schema(q,Wire.schemaFor(q,Schema));
 require('./report-instruction-audit').assertTransport(q,compiled);
 if(Pre.inspect(q,compiled,schema).length)return null;
 return {compiled,schema};
}
const atom=(packet,ledger,ref)=>ledger.find(x=>x.id===ref)??ref.split('.').reduce((a,k)=>a?.[k],packet);
function row(packet,topicId,slot,task){try{
 if(!['saju_core.strength','relationship.closeness'].includes(topicId)||!plain(packet)||!plain(slot)||!plain(task)||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||packet.status!=='ready')return null;
 const [ch,t]=topicId.split('.'),ordinary=O.ordinaryPlan(packet,G.preflight(packet)),native=compile(packet,ch,ordinary);
 if(!native||!eq(task,native.compiled.task.chapters[ch].topics[t])||slot.id!==topicId||slot.selectedSourceKind!=='ordinary-eligible-only'||slot.prospective!==null||slot.actualDeliveryVerified!==false||slot.actualCurrentRunOwnerVerified!==false)return null;
 const o=slot.ordinary,original=ordinary[ch].topicTasks[t],ledger=B.build(packet);
 if(!o||o.mode!=='use-primary'||o.primaryEvidencePath!==original.primaryEvidencePath||o.rawOrdinaryTaskDigest!==h(original)||!Array.isArray(o.sourceEvidence)||!Array.isArray(o.compileAllowedCandidateCitationRefs))return null;
 const ids=topicId==='saju_core.strength'?['facts.structuralEvidence.monthCommand','natal.month.stem','natal.month.hidden.甲']:['natal.day.hidden.乙','person.mbti'];
 if(!eq(o.compileAllowedCandidateCitationRefs,ids)||!eq(o.sourceEvidence,ids.map(ref=>({ref,digest:h(atom(packet,ledger,ref))}))))return null;
 const sp=native.schema.properties.chapters.properties[ch].properties.paragraphs.properties[t],leaf=sp.anyOf?.find(x=>x.type==='object')?.properties||sp.properties,allowed=leaf?.basis?.properties?.refs?.items?.enum;
 if(!allowed)return null;
 let out;
 if(topicId==='saju_core.strength'){
  const refs=ids.slice(1),proof=task.sourceOwnedCoreReaderValue,focus=task.evidenceFocus?.tenGodFocus;
  const [a,b]=refs.map(id=>atom(packet,ledger,id));
  if(!a||!b||a.stem!=='戊'||a.tenGod!=='겁재'||b.stem!=='甲'||b.tenGod!=='정관'||focus?.elementLink?.kind!=='hidden-controls-visible'||focus.monthStem.sourceId!==refs[0]||focus.monthMainHidden.sourceId!==refs[1]||proof?.kind!=='grounded-paid-core-reader-takeaway-v1'||proof.topic!==topicId||proof.scope!=='already-public-month-recap-only-v1'||proof.notAnAdditionalPaidParagraph!==true||proof.additionalTopic!==false||!eq(proof.refs,refs))return null;
  const pub=Public.build(packet),cards=pub.cards.filter(x=>x.id==='birth-month');
  if(pub.status!=='calculated-example'||pub.modelCalls!==0||pub.completedPremiumParagraphs!==0||cards.length!==1||!cards[0].text.includes('경쟁하거나 몫을 나누는 문제')||!cards[0].text.includes('정해진 역할과 규칙을 맡는 문제'))return null;
  out={label:'함께 쓰는 몫과 정해진 역할',text:'태어난 달의 겉글자는 경쟁하거나 함께 쓰는 자원의 몫을 나누는 뜻으로 읽습니다. 안쪽의 중심 글자는 정해진 역할과 규칙을 살피는 뜻입니다. 공동으로 쓸 몫을 정하는 일과 어떤 역할을 맡을지 정하는 일은 구별해서 보는 것이 기존 무료 풀이의 핵심입니다.',basis:{refs,interpretation:'출생월 두 위치의 전통 분류를 기존 무료 풀이에서 짧게 복습합니다. 안쪽 글자가 겉글자를 제한하는 계산 관계는 실제 영향과 구별합니다.',condition:'동일한 출생정보의 무료 출생월 설명을 복습하는 범위입니다.',limit:'새로운 유료 해석이 아니며 실제 행동이나 성격의 정도를 판단하지 않습니다.'}};
 }else{
  const refs=ids.slice(0,1),p=task.sourceOwnedSingleReading,a=atom(packet,ledger,refs[0]);
  if(!a||a.stem!=='乙'||a.tenGod!=='편관'||p?.kind!=='paid-single-source-reader-thesis-v1'||p.topic!==topicId||p.uniqueSubtypeCount!==1||p.source.ref!==refs[0]||p.source.tenGod!==a.tenGod||p.source.traditionalMeaning!==a.traditionalMeaning||p.claimedRealWorldOutcome!==false||p.traditionalPriorityAssessed!==false||p.missingCounterpartInferred!==false||!eq(p.sourcePlacements,[p.source])||!eq(p,Edge.buildSingle({chapterId:ch,topicId:t,topic:task})))return null;
  out={label:'갑작스러운 부탁에서 내가 도울 범위',text:'가까운 사람이 갑자기 부탁을 해 온다면 도와줄 수 있는 부분과 상대가 직접 결정해야 할 부분을 나누어 생각해 볼 수 있습니다. 가령 친구가 집을 정리하는 일을 부탁했다고 해 보세요. 서랍 속 물건을 꺼내 주는 것과 친구가 어떤 물건을 남길지 대신 결정하는 것은 다릅니다.\n\n태어난 날의 안쪽 글자는 전통 사주에서 예상하지 못한 요구에 어떤 범위까지 대응할지 살피는 뜻으로 읽습니다. 가까운 사이에도 부탁의 범위가 분명하지 않을 때 참고할 수 있는 풀이입니다.',basis:{refs,interpretation:'태어난 날의 한 가지 전통 분류에서 뜻밖의 요구에 대응하는 의미를 관계상의 부탁 범위로 읽습니다.',condition:'가상의 친구가 정리를 부탁한 상황에서 도와주는 일과 본인이 결정하는 일을 구별합니다.',limit:'실제 압박 경험, 친밀도, 상대의 마음이나 관계 결과는 확인하지 않습니다.'}};
 }
 return out.basis.refs.every(x=>allowed.includes(x))&&!R.errors([out.label,out.text]).length?out:null;
 }catch{return null}}
module.exports=Object.freeze({row});
