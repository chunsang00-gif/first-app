'use strict';
// Normal-route-only authoring, not final report or owner authority. Current
// freshly computed role-bound source candidates are rechecked before the
// separate normal writer compiles revised reader prose. All basis bytes stay.
const {isDeepStrictEqual:eq,types:{isProxy}}=require('node:util'),C=require('node:crypto'),F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),O=require('./report-native-mbti-difference-omission'),W=require('./report-generation-request'),Wire=require('./report-wire'),Pre=require('./report-provider-preflight'),Schema=require('./report-schema.json'),Reader=require('./report-reader-policy'),Source=require('./report-full35-normal-source-rows-v3'),Core=require('./qa-normal-core-relationship-source-v2'),Hour=require('./report-paid-core-hour-pair-meaning'),Edge=require('./report-paid-interpretive-bridge');
const ids=Object.freeze(['saju_core.temperament','relationship.closeness','relationship.expression','relationship.conflict']),h=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const specs=Object.freeze({
 'saju_core.temperament':{refs:['natal.hour.stem','natal.hour.hidden.癸'],roles:['편관','편재']},
 'relationship.closeness':{refs:['natal.day.hidden.乙'],roles:['편관']},
 'relationship.expression':{refs:['natal.hour.hidden.辛','natal.day.hidden.乙'],roles:['식신','편관']},
 'relationship.conflict':{refs:['natal.day.hidden.乙','natal.month.stem'],roles:['편관','겁재']}
});
function plain(x,seen=new WeakSet(),depth=0){if(depth>30)return false;if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(!x||typeof x!=='object'||isProxy(x)||seen.has(x))return false;seen.add(x);let ok;if(Array.isArray(x)){const n=Object.getOwnPropertyDescriptor(x,'length');ok=Object.getPrototypeOf(x)===Array.prototype&&n&&n.value<=10000&&Reflect.ownKeys(x).length===n.value+1;for(let i=0;ok&&i<n.value;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));ok=!!d&&d.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)}}else ok=Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length<=10000&&Reflect.ownKeys(x).every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return typeof k==='string'&&d?.enumerable&&Object.hasOwn(d,'value')&&plain(d.value,seen,depth+1)});seen.delete(x);return !!ok}
function compile(packet,ch,ordinary){
 const ids=[ch],q={stage:'body',facts:packet,requestedSections:ids,analysisGuidance:{...G.forRequest(ids,packet.person.mbti),editorialBlueprint:{[ch]:ordinary[ch]}}};
 if(ch==='saju_core')Object.assign(q,{paidWholeNatalContext:true,separateReaderQuestionFromCore:true,paidCoreDepthV2:false});
 else{
  q.paidCompactDomainContext=true;
  for(const [m,k] of [['pair','paidNativeRelationshipPairReader'],['expression','paidNativeRelationshipExpressionReader'],['singleton-reader','paidNativeRelationshipSingletonReader']])if(require('./report-native-relationship-'+m).qualify(q))q[k]=true;
 }
 const c=W.compile(q),schema=W.schema(q,Wire.schemaFor(q,Schema));require('./report-instruction-audit').assertTransport(q,c);
 if(Pre.inspect(q,c,schema).length)return null;return {c,schema};
}
function apply(packet,id,raw,slot){try{
 if(!ids.includes(id)||!plain(packet)||!plain(raw)||!plain(slot)||!I.verify(packet).pass||!eq(packet,F.build(packet.calculationInput,2027))||slot.id!==id||slot.actualCurrentRunOwnerVerified!==false||slot.actualDeliveryVerified!==false||Object.keys(raw).sort().join(',')!=='basis,label,text'||Object.keys(raw.basis).sort().join(',')!=='condition,interpretation,limit,refs')return null;
 const {refs,roles}=specs[id],ledger=B.build(packet),atoms=refs.map(x=>ledger.find(a=>a.id===x));if(!eq(raw.basis.refs,refs)||!atoms.every(Boolean)||!eq(atoms.map(x=>x.tenGod),roles))return null;
 const ordinary=id==='saju_core.temperament'||id==='relationship.closeness';
 if(slot.selectedSourceKind!==(ordinary?'ordinary-eligible-only':'prospective-candidate'))return null;
 const source=ordinary?slot.ordinary?.sourceEvidence:slot.prospective?.visibleSourceEvidence;
 if(!Array.isArray(source)||!refs.every((ref,i)=>source.filter(x=>x.ref===ref).length===1&&source.find(x=>x.ref===ref).digest===h(atoms[i])))return null;
 let canonical,out;
 if(ordinary){
  const [ch,t]=id.split('.'),o=O.ordinaryPlan(packet,G.preflight(packet)),task0=o[ch].topicTasks[t],n=compile(packet,ch,o),task=n?.c.task.chapters[ch].topics[t];
  if(!task||slot.ordinary.rawOrdinaryTaskDigest!==h(task0)||slot.ordinary.mode!=='use-primary'||slot.ordinary.primaryEvidencePath!==task0.primaryEvidencePath)return null;
  const sp=n.schema.properties.chapters.properties[ch].properties.paragraphs.properties[t],leaf=sp?.anyOf?.find(x=>x.type==='object')?.properties||sp?.properties;
  if(!refs.every(x=>leaf?.basis?.properties?.refs?.items?.enum?.includes(x)))return null;
  if(id==='saju_core.temperament'){
   const pair=task.sourceOwnedHourPairMeaning;if(pair?.elementDirection!=='resource'||pair.hourVisibleRole!=='편관'||pair.hourHiddenRole!=='편재'||!eq(pair.sourceRefs,refs))return null;
   canonical=Hour.composeReaderParagraph(pair,task.calculatedOpening);
   out={...raw,label:'맡을 일이 생기면 무엇을 마련해야 할까',text:'예정에 없던 일을 맡게 될 때 필요한 돈이나 물품을 마련할 길이 있는지부터 생각해 볼 수 있습니다. 가령 갑자기 장비를 준비해야 하는 일을 맡는다면 맡겠다고 답하는 것과 쓸 장비를 실제로 구할 수 있는지는 서로 다른 문제입니다.\n\n태어난 시간의 안쪽 글자는 필요한 자원을 마련하는 뜻을, 겉글자는 뜻밖의 요구에 대응하는 뜻을 담고 있습니다. 전통 풀이에서는 안쪽의 자원을 마련하는 뜻이 겉쪽의 요구에 대응하는 뜻을 뒷받침합니다. 실제로 어떤 일을 맡았는지 알 수는 없지만, 필요한 자원을 마련할 방법이 있는지 생각해 보는 풀이입니다.'};
  }else{
   canonical=Core.row(packet,id,slot,task);
   out={...raw,label:'도와줄 일과 대신 결정할 일',text:'친구가 집을 정리하는 일을 부탁했다고 해 보세요. 서랍 속에서 물건을 꺼내 주는 일과 어떤 물건을 남길지 대신 결정하는 일은 다릅니다. 꺼내는 일은 도와줄 수 있어도 버릴 물건은 친구가 직접 고르고 싶을 수 있습니다. 가까운 사이에도 상대가 직접 고를 일은 남겨 둘 수 있습니다.\n\n태어난 날의 안쪽 글자는 뜻밖의 부탁에 어디까지 답할지 살피는 뜻으로 읽습니다. 가까운 관계에 적용하는 경우 누가 결정할 일인지도 함께 생각해 볼 수 있습니다.'};
  }
 }else{
  if(!eq(slot.prospective?.candidateVisibleCitationRefs,refs)||slot.prospective?.requiredExplicitContext!=null)return null;
  canonical=Source.row(packet,id);
  if(Edge.exactElementRelation(atoms[0],atoms[1])?.elementalDirection!=='control-on-day')return null;
  if(id==='relationship.expression'){
   out={...raw,label:'고맙다는 말과 당장 돕기 어렵다는 말',text:'갑자기 같이 준비하자는 연락을 받았다고 가정해 보세요. “함께하자고 해 줘서 고마워. 그런데 지금은 준비하기 어려워.”라고 두 뜻을 모두 전할 수 있습니다. 고마움만 전했다면 준비가 어렵다는 점은 빠지고, 어려움만 이야기했다면 제안에 고마웠다는 마음은 따로 전달되지 않을 수 있습니다.\n\n태어난 시간의 안쪽 글자는 말이나 글로 뜻을 전하는 쪽을, 태어난 날의 안쪽 글자는 예상 밖의 요구에 대응하는 쪽을 가리킵니다. 전통 계산에서는 말로 뜻을 표현하는 쪽에서 요구에 대응하는 쪽을 제한하는 관계로 읽습니다. 이런 말을 했다고 상대의 마음이 달라지거나 부탁이 줄어든다고 판단하지는 않습니다.'};
  }else{
   out={...raw,label:'원하던 출발지와 안내받은 출발지',text:'같은 차를 타고 이동한다고 합시다. 집 근처에서 출발하고 싶은 마음과 모두 한곳으로 모여 달라는 연락은 서로 다른 정보입니다. 모이자는 장소가 내가 원했던 곳일 수도 있습니다. 반대로 출발지가 마음에 들지 않아도 상대가 그곳을 고집했다는 뜻은 아닙니다. 두 장소가 다르다고 다툼이 있었다고 볼 수는 없습니다.\n\n태어난 날의 토끼 표시는 다른 세 자리와 마주 보는 배치가 아닙니다. 여기서 살펴보는 관계는 앞선 가까운 관계와 강점 풀이에서 각각 다룬 두 출생 위치입니다. 태어난 날의 안쪽 글자에 담긴 뜻밖의 요구에 대응하는 의미가, 달 겉글자의 함께 쓰는 몫을 살피는 의미에 제한을 두는 전통 계산입니다. 예시에 나온 장소와 연락은 풀이를 돕기 위해 설정한 가상 상황입니다.'};
  }
 }
 if(!canonical||!eq(canonical,raw)||!eq(out.basis,raw.basis)||Reader.errors([out.label,out.text]).length)return null;
 return {row:out,receipt:{kind:'normal-reader-motif-authoring-overlay-v2',topicId:id,sourceCandidateDigest:h(raw),sourceEvidenceDigest:h(raw.basis),readerRowDigest:h(out),additionalPaidValueApproved:false,actualNormalReportApproved:false}};
 }catch{return null}}
module.exports=Object.freeze({ids,apply});
