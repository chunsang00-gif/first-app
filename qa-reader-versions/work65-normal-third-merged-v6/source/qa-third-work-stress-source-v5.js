'use strict';
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,F=require('./report-facts-node'),I=require('./report-calculation-integrity'),B=require('./report-fact-bindings'),G=require('./report-analysis-guidance'),O=require('./report-native-mbti-difference-omission'),W=require('./report-generation-request'),Wire=require('./report-wire'),Pre=require('./report-provider-preflight'),Schema=require('./report-schema.json'),E=require('./report-paid-interpretive-bridge'),Family=require('./qa-third-current-family-v1'),Plain=require('./qa-normal-backup83-current-family'),Intake=require('./qa-third-work-stress-intake-v5'),RP=require('./report-reader-policy'),h=Plain.h;
const ids=['stress.trigger','stress.response'],triggerRefs=['natal.year.hidden.丙','natal.day.hidden.丁'],responseRefs=['natal.day.hidden.丁','natal.hour.stem'],oldNativeResponse=['natal.year.hidden.戊','natal.day.hidden.己'];
const fields={ 'stress.trigger':['scope','requestType','overlap'], 'stress.response':['scope','offeredScope','responseChoice']};
function atom(p,id){return B.build(p).find(a=>a.id===id)}
function source(p){try{
 if(!Family.valid(p)||!I.verify(p).pass||!eq(p,F.build(p.calculationInput,2027))||!eq(p.chart,{year:'乙巳',month:'辛巳',day:'辛未',hour:'己丑'}))return null;
 const s1=triggerRefs.map(id=>atom(p,id)),s2=responseRefs.map(id=>atom(p,id)),a=x=>[x.id,x.position,x.layer,x.stem,x.tenGod,x.interpretationScope,x.observedBehavior];
 if(!eq(s1.map(a),[[triggerRefs[0],'연지','지장간','丙','정관','traditional-symbol-only',false],[triggerRefs[1],'일지','지장간','丁','편관','traditional-symbol-only',false]])||!eq(s2.map(a),[[responseRefs[0],'일지','지장간','丁','편관','traditional-symbol-only',false],[responseRefs[1],'시간','천간','己','편인','traditional-symbol-only',false]]))return null;
 const edges=[E.exactElementRelation(...s1),E.exactElementRelation(...s2)];if(!eq(edges.map(x=>[x.refs,x.elementalDirection,x.relativeStrength,x.realizedEffect,x.predictedIncomeOrBehavior]),[[triggerRefs,'same-element','not-assessed',false,false],[responseRefs,'resource','not-assessed',false,false]]))return null;
 const exposure=p.facts.stemConnections.exposure.find(x=>x.hiddenId===responseRefs[0]);if(!eq([exposure.position,exposure.layer,exposure.exactExposure,exposure.exactVisibleMatches],['day','secondary',false,[]]))return null;
 const ord=O.ordinaryPlan(p,G.preflight(p)),req={stage:'body',facts:p,requestedSections:['stress'],analysisGuidance:{...G.forRequest(['stress'],p.person.mbti),editorialBlueprint:{stress:ord.stress}}},compiled=W.compile(req),tasks=compiled.task.chapters.stress.topics,schema=W.schema(req,Wire.schemaFor(req,Schema));
 require('./report-instruction-audit').assertTransport(req,compiled);if(Pre.inspect(req,compiled,schema).length)return null;
 if(!eq(tasks.trigger.sourceOwnedStressReading.sourceRefs,triggerRefs)||tasks.trigger.sourceOwnedStressReading.mode!=='paired'||!eq(tasks.response.sourceOwnedStressReading.sourceRefs,oldNativeResponse)||tasks.response.sourceOwnedStressReading.mode!=='paired'||require('./report-native-stress-reader').qualify(req)||require('./report-chapter-selection').editorialOmission('stress',{mode:'adaptive-v1',readerQuestion:p.person.readerDecision})!=='no-specific-buyer-stress-question')return null;
 // Do not relabel the native response that is already owned by career growth.
 // Distinct alternate relation: day pressure and hour exposed independent
 // understanding. The buyer growth owner remains the old native pair.
 const buyer=require('./qa-third-work-schedule-current-v4').source(p);
 if(!buyer||!buyer.refs||!eq(buyer.refs,[...oldNativeResponse,'person.mbti']))return null;
 const own=(id,refs)=>{const [c,t]=id.split('.');return {topicId:id,refs,ordinaryTaskDigest:h(ord[c].topicTasks[t]),actualRunOwnershipVerified:false}};
 const owners={ [ids[0]]:[own('career.teamwork',[triggerRefs[0]]),own('relationship.closeness',[triggerRefs[1]])], [ids[1]]:[{topicId:ids[0],refs:[responseRefs[0]],actualRunOwnershipVerified:false},own('saju_core.temperament',[responseRefs[1]]),{...own('career.growth',oldNativeResponse),...buyer.owners.find(o=>o.topicId==='career.growth')}]};
 return {kind:'work65-separate-noncareer-request-reader-v5',refs:{[ids[0]]:triggerRefs,[ids[1]]:responseRefs},atoms:{[ids[0]]:s1,[ids[1]]:s2},edges:{[ids[0]]:edges[0],[ids[1]]:edges[1]},owners,originalNativeResponseRefs:oldNativeResponse,pressureExposure:exposure,compiledNativeStressDigest:h(compiled),nativeStressSchemaDigest:h(schema),nativeStressPreflightPassed:true,oldLiteralSatisfied:false,sourceReuseDisclosed:true,separateBoundedContextRequired:true,actualStressObserved:false,actualBehaviorObserved:false,actualAbilityAssessed:false,actualHealthDiagnosed:false,actualRecoveryAssessed:false,archiveAuthority:false};
 }catch{return null}}
function validContext(c){if(!Plain.plain(c)||Object.keys(c).length!==Intake.keys.length+2||c.kind!==Intake.kind||c.scope!==Intake.scope||!Intake.keys.every(k=>Intake.enums[k].includes(c[k])))return false;return true}
function row(p,id,c){try{const src=source(p);if(!src||!ids.includes(id)||!validContext(c))return null;let label,text,basis;
 if(id===ids[0]){
  label='부탁이 기존 약속과 겹치는지';
  const a=c.requestType==='regular-promise'?'이번에 살필 부탁은 이미 맡기로 한 일이라고 답하셨습니다.':'이번에 살필 부탁은 새로 들어온 부탁이라고 답하셨습니다.';
  const b=c.overlap==='overlap'?'이미 약속한 다른 일과 시간이 겹친다고 말씀하셨습니다. 부탁 자체가 새로운 것인지와 두 일을 같은 시간에 해야 하는지는 별개의 문제입니다. 먼저 겹치는 시간대를 찾으면 어떤 일정이 남아 있는지 살펴볼 수 있습니다.':'이미 약속한 다른 일과 시간이 겹치지 않는다고 말씀하셨습니다. 그러므로 시간 겹침은 이번 답변의 문제로 들어 있지 않습니다. 다만 다른 부담까지 없다는 뜻은 아닙니다.';
  text=a+' '+b+'\n\n태어난 해 안쪽에는 정해진 역할에 관한 뜻, 태어난 날 안쪽에는 예상 밖 요구에 대응하는 뜻이 있습니다. 전통 계산에서 두 글자는 같은 불에 해당하지만, 한쪽이 더 강하다는 해석은 하지 않습니다. 이번 부탁의 종류와 시간 겹침은 직접 답한 내용을 사용했으며 스트레스를 받았는지 판단한 것은 아닙니다.';
  basis={refs:src.refs[id].slice(),interpretation:'연지 숨은 丙 정관과 일지 숨은 丁 편관은 같은 화 성질이며 실제 우선순위 또는 작용을 뜻하지 않습니다. 기존 직업과 관계 풀이에서 각각 사용한 위치를 함께 비교합니다.',condition:'직접 선택한 별도의 일상 부탁 분류와 다른 기존 약속의 시간 겹침만 분리합니다. 실제 업무 승인, 부담, 학습, 금전 또는 연간 변화 양상은 이 질문에 해당하지 않습니다.',limit:'실제 요청 이력, 스트레스 강도, 건강, 누가 책임을 져야 하는지, 실제 대응 결과를 확인하지 않았습니다.'};
 }else{
  label='어디까지 맡겠다고 답할지';
  const offer={whole:'전부 맡는 쪽을 선택하셨습니다.',part:'일부만 맡는 쪽을 선택하셨습니다.',none:'맡지 않는 쪽을 선택하셨습니다.'}[c.offeredScope],style=c.responseChoice==='scope-only'?'이유를 덧붙이지 않고 맡을 범위만 말하는 방식을 고르셨습니다.':'맡을 범위와 본인이 공개해도 좋다고 생각하는 이유를 함께 말하는 방식을 고르셨습니다.';
  const examples={whole:{'scope-only':'“오늘 준비하는 일은 모두 맡을게요.”','scope-and-reason':'“오늘 준비하는 일은 모두 맡을게요. 전에 해 본 일이라 익숙해요.”'},part:{'scope-only':'“물건을 정리하는 건 도울 수 있지만 운반은 맡지 못해요.”','scope-and-reason':'“물건을 정리하는 데까진 도울게요. 운반은 다른 일정이 있어 어려워요.”'},none:{'scope-only':'“이번 부탁은 맡기 어렵습니다.”','scope-and-reason':'“이번 부탁은 맡기 어려워요. 이미 정해 둔 일정이 있어서요.”'}};
  text='이번 별도 부탁에 대해 '+offer+' '+style+'\n\n예를 들어 물건을 함께 준비하자는 부탁이라면 이렇게 답할 수도 있습니다. '+examples[c.offeredScope][c.responseChoice]+' 이 문장은 선택하신 답변 형식의 예시이며, 실제 물건이나 개인적인 사정을 알려 주신 것은 아닙니다.\n\n태어난 날 안쪽의 뜻은 예상 밖 요구에 대응하는 문제이고, 태어난 시간의 겉글자는 낯선 내용을 자기 방식으로 이해하는 뜻입니다. 전통 계산에서는 앞의 불이 뒤의 흙을 돕는 방향입니다. 이것이 부탁을 받으면 판단력이 좋아진다는 뜻은 아닙니다. 실제로 어떤 범위를 맡을 수 있는지와 상대가 어떻게 받아들일지는 이 풀이로 알 수 없습니다.';
  basis={refs:src.refs[id].slice(),interpretation:'일지 숨은 丁 편관에서 시간에 드러난 己 편인으로 화가 토를 생하는 방향만을 전통 계산에서 확인합니다. 기존 직업 성장의 연지 戊와 일지 己 짝을 반복하지 않습니다. 시간의 己는 일지의 같은 글자와 다른 위치입니다. 실제 영향은 평가하지 않습니다.',condition:'같은 별도의 일상 부탁에서 답변자가 제시하고 싶은 범위와 이유를 말하는 방식의 직접 선택만 다룹니다. 예문에 있는 물건·일정·경험은 가상이며 자기 선택과 실제 행동을 구별합니다.',limit:'실제 능력, 책임, 응답, 상대 반응, 스트레스 감소나 회복, 건강 또는 성공을 판단하지 않습니다.'};
 }
 if(RP.errors([label,text]).length||/[\p{Script=Han}]/u.test(label+text))return null;
 return {raw:{label,text,basis},proof:src,fields:fields[id].slice(),sourceEvidence:src.atoms[id].map(z=>({ref:z.id,digest:h(z)}))};
 }catch{return null}}
module.exports=Object.freeze({source,row,ids,fields,validContext});
