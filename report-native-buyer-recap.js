'use strict';
// The recap is authored from exact already-delivered native paragraphs.
// It is not a new interpretation, personality measurement or paid topic.
const eq=require('node:util').isDeepStrictEqual;
const W=require('./report-generation-request'),G=require('./report-analysis-guidance'),domain=require('./report-native-domain-readers'),rel=require('./report-relationship-closeness-reader-v2'),ledger=require('./report-source-ledger');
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
 const compile=id=>W.compile({stage:'body',facts:packet,requestedSections:[id],analysisGuidance:{editorialBlueprint:{[id]:plan[id]}}});
 const career=compile('career'),ct=career.task.chapters.career.topics.workstyle;
 const relationship=compile('relationship'),rt=relationship.task.chapters.relationship.topics.closeness;
 if(!eq(ct.sourceOwnedInterpretiveThesis?.sourceRoles?.map(r=>r.tenGod),['정인','상관']))return null;
 const cp=domain.build(packet,ct,career.source,'career'),rp=rel.build(packet,rt,relationship.source);
 if(!cp||!rp||cp.kind!=='verified-native-workstyle-reader-v1'||rp.kind!=='verified-relationship-closeness-reader-v2')return null;
 const cs=sections.find(x=>x.id==='career'),rs=sections.find(x=>x.id==='relationship');
 if(!cs||!rs||!cs.bodyTopics?.includes('workstyle')||!rs.bodyTopics?.includes('closeness'))return null;
 verifyRow(cs,'workstyle',cp,career.source);verifyRow(rs,'closeness',rp,relationship.source);
 if(rs.title!==rp.title||rs.keyJudgment!==rp.keyJudgment)fail('RELATIONSHIP_HEADER');
 const ch=require('./report-paid-career-decade-reading').canonicalCareerChapterHeader(packet,career.task.chapters.career);
 if(!ch||cs.title!==ch.title||cs.keyJudgment!==ch.keyJudgment)fail('CAREER_HEADER');
 if(q.factBindings!==undefined&&(!Array.isArray(q.factBindings)||
  [[cp,career],[rp,relationship]].some(([proof,c])=>proof.sourceRefs.some(ref=>!eq(q.factBindings.filter(row=>row?.id===ref),[c.source[ref]])))))fail('LEDGER');
 return {kind:'verified-native-recap-strengths-watchouts-v1',question:existing.question,
  careerSourceRefs:[...cp.sourceRefs],relationshipSourceRefs:[...rp.sourceRefs],
  strengths:['새 방법을 제안할 때는 지금 방식으로 막고 있던 실수부터 살피면 판단에 도움이 됩니다.'],
  watchouts:['함께 쓰는 물건을 다른 곳에서 구하더라도 반납 날짜나 담당자가 함께 바뀌는 건 아닙니다.'],
  additionalPaidTopic:false,independentPaidValueApproved:false,observedPersonality:false,saleApproved:false};
}
// If earlier rows have legacy wording or a different role, leave the
// existing summary unchanged. Never project this recap onto an old report.
function qualify(q,existing){try{return build(q,existing);}catch{return null;}}
module.exports={build,qualify};
