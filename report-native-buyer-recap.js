'use strict';
// The recap is authored from exact already-delivered native paragraphs.
// It is not a new interpretation, personality measurement or paid topic.
const eq=require('node:util').isDeepStrictEqual;
const W=require('./report-generation-request'),G=require('./report-analysis-guidance'),domain=require('./report-native-domain-readers'),rel=require('./report-native-fixed-reader-first'),relPair=require('./report-native-relationship-pair'),ledger=require('./report-source-ledger');
function fail(code){throw Error('NATIVE_BUYER_RECAP_'+code)}
function verifyRow(section,topic,proof,source){
 if(section?.bodyTopics?.filter(x=>x===topic).length!==1)fail('ROW');
 const i=section.bodyTopics.indexOf(topic);
 if(section.body?.[i]!==proof.text||section.bodyLabels?.[i]!==proof.label)fail('ROW');
 if(!eq(ledger.usedPaths(section,topic),proof.sourceRefs))fail('REFS');
 const prefix=topic+': '+proof.sourceRefs.map(ref=>{const row=source[ref];if(!row)fail('SOURCE');return row.position?ref+' ('+row.position+' '+row.stem+' '+row.tenGod+')':ref;}).join('; ');
 const basis=prefix+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 if(!eq(section.evidence?.filter(x=>typeof x==='string'&&x.startsWith(topic+': ')),[basis]))fail('BASIS');
}
function build(q,existing){
 if(existing?.kind!=='source-owned-native-buyer-synthesis-v1'||existing.question!==q?.facts?.person?.readerDecision||existing.independentPaidValueApproved!==false||
 existing.observedCustomerChoice!==false||existing.financialOutcomeVerified!==false||existing.additionalPaidTopic!==false||existing.saleApproved!==false||
 q.stage!=='synthesis'||q.includeCover!==true||q.includeFinal!==true||!eq(q.requestedSections,[])||
 !require('./report-calculation-integrity').verify(q.facts).pass)return null;
 const packet=q.facts,plan=G.preflight(packet),sections=q.completedReport?.sections;
 if(!Array.isArray(sections)||new Set(sections.map(x=>x?.id)).size!==sections.length)return null;
 const bodyRequest=id=>({stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{editorialBlueprint:{[id]:plan[id]}}});
 const careerRequest=bodyRequest('career');if(domain.qualify(careerRequest,'career'))careerRequest.paidNativeWorkstyleReader=true;
 const career=W.compile(careerRequest),ct=career.task.chapters.career.topics.workstyle;
 const relationship=W.compile(bodyRequest('relationship')),rt=relationship.task.chapters.relationship.topics.closeness;
 const roles=ct.sourceOwnedInterpretiveThesis?.sourceRoles?.map(r=>r.tenGod),isfp=eq(roles,['정인','상관']),entp=eq(roles,['정인','식신']);
 if(!isfp&&!entp)return null;
 const cp=domain.build(packet,ct,career.source,'career');let rp=isfp?rel.buildCloseness(packet,rt,relationship.source):relPair.build(packet,rt,relationship.source);
 if(!cp||!rp||cp.kind!=='verified-native-workstyle-reader-v1'||
  (isfp?rp.kind!=='verified-relationship-closeness-reader-v2':rp.kind!=='verified-native-relationship-pair-reader-v1'||!eq(rp.categories,['정재','정관'])||rp.relation!=='resource'))return null;
 const cs=sections.find(x=>x.id==='career'),rs=sections.find(x=>x.id==='relationship');
 if(!cs||!rs||!cs.bodyTopics?.includes('workstyle')||!rs.bodyTopics?.includes('closeness'))return null;
 verifyRow(cs,'workstyle',cp,career.source);
 if(!isfp&&rs.body[rs.bodyTopics.indexOf('closeness')]!==rp.text){const prior=relPair.buildPrior(packet,rt,relationship.source);if(prior?.text===rs.body[rs.bodyTopics.indexOf('closeness')]&&eq({...prior,text:rp.text},rp))rp=prior;}
 verifyRow(rs,'closeness',rp,relationship.source);
 const oldHeader=rs.title==='가까운 관계에서 살펴볼 조건'&&rs.keyJudgment==='출생 때 계산된 관계와 가상의 대화 조건을 구별합니다.';
 const newHeader=rs.title==="함께 정한 약속과 서로 전할 말"&&rs.keyJudgment==="함께할 일을 정했다면 그 약속을 이어 갈 방법도 의논할 필요가 있습니다.";
 if(isfp?(rs.title!==rp.title||rs.keyJudgment!==rp.keyJudgment):!oldHeader&&!newHeader)fail('RELATIONSHIP_HEADER');
 if(!isfp&&newHeader){
  const rq={...bodyRequest('relationship'),paidNativeRelationshipPairReader:true,paidNativeRelationshipExpressionReader:true},rc=W.compile(rq);
  const h=relPair.effectiveHeader(rq,rc.task.chapters.relationship,rc.source);
  if(rs.title!==h?.title||rs.keyJudgment!==h?.keyJudgment||rp.text!==rc.task.chapters.relationship.topics.closeness.sourceOwnedNativeRelationshipPairReader.text)fail('RELATIONSHIP_CURRENT_HEADER');
  const ex=rc.task.chapters.relationship.topics.expression.sourceOwnedNativeRelationshipExpressionReader;
  if(rs.bodyTopics.includes('expression'))verifyRow(rs,'expression',ex,rc.source);
 }
 const ch=require('./report-native-career-header').effective(careerRequest,career.task.chapters.career,career.source);
 if(!ch||cs.title!==ch.title||cs.keyJudgment!==ch.keyJudgment)fail('CAREER_HEADER');
 if(q.factBindings!==undefined&&(!Array.isArray(q.factBindings)||
  [[cp,career],[rp,relationship]].some(([proof,c])=>proof.sourceRefs.some(ref=>!eq(q.factBindings.filter(row=>row?.id===ref),[c.source[ref]])))))fail('LEDGER');
 return {kind:'verified-native-recap-strengths-watchouts-v1',question:existing.question,
  careerSourceRefs:[...cp.sourceRefs],relationshipSourceRefs:[...rp.sourceRefs],
  strengths:isfp?['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.']:['일의 순서를 배웠다면 실제로 완성된 결과가 배운 내용과 맞는지도 살피는 것이 도움이 됩니다.'],
  watchouts:isfp?['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.']:['함께 쓰는 물건의 비용을 나누기로 했어도 사용 후 누가 정리할지는 따로 이야기해 두세요.'],
  additionalPaidTopic:false,independentPaidValueApproved:false,observedPersonality:false,saleApproved:false};
}
// If earlier rows have legacy wording or a different role, leave the
// existing summary unchanged. Never project this recap onto an old report.
function qualify(q,existing){try{return build(q,existing);}catch{return null;}}
module.exports={build,qualify};
