'use strict';
// Pre-billable-call contract check. Tests whether this exact writing plan can
// be expressed through the exact outgoing schema and permitted fact IDs.
// This does not certify any generated prose or guarantee model compliance.
const writer=require('./report-generation-request');
const conditions={
 seasonal:ids=>ids.has('facts.seasonalEvidence'),
 'qi-ledger':ids=>ids.has('facts.qiEvidence'),
 'stem-linkage':ids=>ids.has('facts.stemConnections'),
 'root-condition':ids=>ids.has('facts.rootConditions'),
 'month-ten-god':ids=>[...ids].some(x=>x==='natal.month.stem'||x.startsWith('natal.month.hidden.')),
 'natal-month-position':ids=>[...ids].some(x=>x.startsWith('natal.month.'))
};
const unique=x=>new Set(x).size===x.length;
const ordinaryExtensions=[
 {id:'relationship',topic:'closeness',flag:'paidNativeRelationshipPairReader',key:'sourceOwnedNativeRelationshipPairReader',module:'./report-native-relationship-pair',kind:'verified-native-relationship-pair-reader-v1'},
 {id:'relationship',topic:'expression',flag:'paidNativeRelationshipExpressionReader',key:'sourceOwnedNativeRelationshipExpressionReader',module:'./report-native-relationship-expression',kind:'verified-native-relationship-expression-reader-v1'},
 ...['money','career'].map(domain=>({id:'year_2027_'+domain,topic:'change',flag:'paidNativeAnnualDomainReader',key:'sourceOwnedNativeAnnualDomainReader',module:'./report-native-annual-domain-reader',kind:'verified-native-annual-domain-reader-v1',annual:true}))
];
const eq=require('node:util').isDeepStrictEqual;
function inspect(prompt,payload,schema){
 if('qaCoreSeasonalAdditiveLocalV1' in Object(prompt)||Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>t&&'sourceOwnedQaCoreSeasonalAdditive' in t)))return ['qa-core-seasonal-local-not-provider-transport'];
 if('qaAnnualOverviewMonthAdditiveLocalV1' in Object(prompt))return ['qa-annual-month-private-adapter-only'];
 const contact=require('./qa-annual-contact-purpose-local');if(contact.FLAG in Object(prompt))return contact.preflight(prompt,payload,schema);if(Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>contact.KEY in t)))return ['annual-contact-local-unmarked-forgery'];
 const anchor18=require('./qa-anchor18-negative-canonical');if(anchor18.FLAG in Object(prompt)||anchor18.RUN in Object(prompt))return anchor18.preflight(prompt,payload,schema);
 if(Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>anchor18.KEY in t)))return ['anchor18-negative-local-unmarked-forgery'];
 if('qaAnnualImpactInventoryLocalV2' in Object(prompt)){
  try{const H=require('./qa-annual-impact-inventory-local'),fixed=H.markedRow(prompt,payload.source),canonical=writer.compile(prompt),strict=writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json'))),slot=schema.properties.chapters.properties.year_2027.properties.paragraphs.properties.impact,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);if(!fixed||!eq(canonical,payload)||!eq(strict,schema)||!eq(canonical.task.chapters.year_2027.topics.impact[H.KEY],fixed)||slot.type!=='object'||slot.anyOf||!exact(p.label,fixed.label)||!exact(p.text,fixed.text)||!eq(b.refs.items.enum,fixed.sourceRefs)||b.refs.minItems!==10||b.refs.maxItems!==10||!['interpretation','condition','limit'].every(k=>exact(b[k],fixed[k])))return ['annual-impact-inventory-local-schema-drift'];}catch{return ['annual-impact-inventory-local-scope-unverified'];}
 }else if(Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>'sourceOwnedQaAnnualImpactInventory' in t)))return ['annual-impact-inventory-unmarked-forgery'];

 if('qaAnnualRelationshipGroupPlanLocalV1' in Object(prompt)){
  try{const H=require('./qa-annual-relationship-group-plan-local'),fixed=H.markedRow(prompt,payload.source),canonical=writer.compile(prompt),header=schema.properties.chapters.properties.year_2027_relationship.properties,slots=header.paragraphs.properties,slot=slots.change,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
   if(!fixed||!eq(canonical,payload)||!eq(canonical.task.chapters.year_2027_relationship.topics.change[H.KEY],fixed)||slot.type!=='object'||slot.anyOf||slots.action.type!=='null'||!['title','keyJudgment','mood'].every(k=>exact(header[k],fixed[k]))||!exact(p.label,fixed.label)||!exact(p.text,fixed.text)||!eq(b.refs.items.enum,fixed.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],fixed[k])))return ['annual-relationship-group-local-schema-drift'];
  }catch{return ['annual-relationship-group-local-scope-unverified'];}
 }else if(Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>'sourceOwnedQaAnnualRelationshipGroupPlan' in t)))return ['annual-relationship-group-local-unmarked-forgery'];

 if('qaAnnualMoneySupportLocalV2' in Object(prompt)){
  try{const H=require('./qa-annual-money-support-local'),fixed=H.markedRow(prompt,payload.source),old=H.oldMarkedRow(prompt,payload.source),canonical=writer.compile(prompt),strict=writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json'))),header=schema.properties.chapters.properties.year_2027_money.properties,slots=header.paragraphs.properties,slot=slots.action,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);if(!fixed||!old||!eq(canonical,payload)||!eq(strict,schema)||!eq(canonical.task.chapters.year_2027_money.topics.action[H.KEY],fixed)||!eq(canonical.task.chapters.year_2027_money.topics.change.sourceOwnedQaAnnualMoneyTransaction,old)||slot.type!=='object'||slot.anyOf||!exact(p.label,fixed.label)||!exact(p.text,fixed.text)||!eq(b.refs.items.enum,fixed.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],fixed[k])))return ['annual-money-support-local-schema-drift'];}catch{return ['annual-money-support-local-scope-unverified'];}
 }else if(Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>'sourceOwnedQaAnnualMoneySupport' in t)))return ['annual-money-support-local-unmarked-forgery'];
 if('qaAnnualMoneyTransactionLocalV1' in Object(prompt)){
  try{const H=require('./qa-annual-money-transaction-local'),fixed=H.markedRow(prompt,payload.source),canonical=writer.compile(prompt),header=schema.properties.chapters.properties.year_2027_money.properties,slots=header.paragraphs.properties,slot=slots.change,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
   if(!fixed||!eq(canonical,payload)||!eq(canonical.task.chapters.year_2027_money.topics.change[H.KEY],fixed)||slot.type!=='object'||slot.anyOf||slots.action.type!=='null'||!['title','keyJudgment','mood'].every(k=>exact(header[k],fixed[k]))||!exact(p.label,fixed.label)||!exact(p.text,fixed.text)||!eq(b.refs.items.enum,fixed.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],fixed[k])))return ['annual-money-transaction-local-schema-drift'];
  }catch{return ['annual-money-transaction-local-scope-unverified'];}
 }else if(!('qaAnnualMoneySupportLocalV2' in Object(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch.topics||{}).some(t=>'sourceOwnedQaAnnualMoneyTransaction' in t)))return ['annual-money-transaction-local-unmarked-forgery'];

 const history=require('./qa-decision-followthrough-history-local');
 if(history.FLAG in Object(prompt))return history.preflight(prompt,payload,schema);
 if(!('qaDecisionEvidenceStageLocalV1' in Object(prompt))&&history.unmarkedForgery(payload))return ['followthrough-history-unmarked-forgery'];

 const duration=require('./qa-integrated-duration-local');
 if(duration.FLAG in Object(prompt))return duration.preflight(prompt,payload,schema);
 if(duration.unmarkedForgery(payload))return ['integrated-duration-unmarked-forgery'];
 if('qaAnnualCareerPeerExceptionLocalV1' in Object(prompt)){
  try{const H=require('./qa-annual-career-peer-action-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.year_2027_career.properties.paragraphs.properties.action,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.year_2027_career.topics.action[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-career-peer-local-schema-drift'];
  }catch{return ['qa-career-peer-local-scope-unverified'];}
 }
 if('qaAnnualCareerHandoverRecordLocalV1' in Object(prompt)){
  try{const H=require('./qa-annual-career-handover-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.year_2027_career.properties.paragraphs.properties.action,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!Object.keys(row.header).every(k=>exact(schema.properties.chapters.properties.year_2027_career.properties[k],row.header[k]))||!eq(payload,c)||!eq(c.task.chapters.year_2027_career.topics.action[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-career-handover-local-schema-drift'];
  }catch{return ['qa-career-handover-local-scope-unverified'];}
 }
 if(!('qaAnnualCareerHandoverRecordLocalV1' in Object(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaAnnualCareerHandoverRecord' in t)))return ['qa-career-handover-unmarked-forgery'];
 if('qaCareerGrowthAssessmentLocalV1' in Object(prompt)){
  try{const H=require('./qa-career-growth-assessment-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.career.properties.paragraphs.properties.growth,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!Object.keys(row.header).every(k=>exact(schema.properties.chapters.properties.career.properties[k],row.header[k]))||!eq(payload,c)||!eq(c.task.chapters.career.topics.growth[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-growth-assessment-local-schema-drift'];
  }catch{return ['qa-growth-assessment-local-scope-unverified'];}
 }
 if(!('qaCareerGrowthAssessmentLocalV1' in Object(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaCareerGrowthAssessment' in t)))return ['qa-growth-assessment-unmarked-forgery'];
 if('qaCareerTeamworkDependencyLocalV1' in Object(prompt)||require('./qa-career-growth-assessment-local').getCompositeMarker(prompt)?.teamwork){
  try{const H=require('./qa-career-teamwork-dependency-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.career.properties.paragraphs.properties.teamwork,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!Object.keys(row.header).every(k=>exact(schema.properties.chapters.properties.career.properties[k],row.header[k]))||!eq(payload,c)||!eq(c.task.chapters.career.topics.teamwork[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-teamwork-dependency-local-schema-drift'];
  }catch{return ['qa-teamwork-dependency-local-scope-unverified'];}
 }
 if(!('qaCareerTeamworkDependencyLocalV1' in Object(prompt))&&!require('./qa-career-growth-assessment-local').getCompositeMarker(prompt)?.teamwork&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaCareerTeamworkDependency' in t)))return ['qa-teamwork-dependency-unmarked-forgery'];
 if('qaIntegratedSharedOutputLocalV1' in prompt){
  try{const H=require('./qa-integrated-shared-output-local'),row=H.row(prompt),c=writer.compile(prompt),p0=schema.properties.chapters.properties.integrated_judgment.properties.paragraphs.properties,slot=p0.insight,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.integrated_judgment.topics.insight[H.KEY],row)||slot.type!=='object'||slot.anyOf||p0.tradeoff.type!=='null'||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==4||b.refs.maxItems!==4||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-integrated-local-schema-drift'];
  }catch{return ['qa-integrated-local-scope-unverified'];}
 }
 if('qaDecisionEvidenceStageLocalV1' in prompt){
  try{const H=require('./qa-decision-evidence-stage-local'),row=H.row(prompt),c=writer.compile(prompt),p0=schema.properties.chapters.properties.decision.properties.paragraphs.properties,slot=p0.approach,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]),mixed=history.mixedRow(prompt);
  if(mixed){const hf=p0.followthrough,hp=hf.properties,hb=hp?.basis?.properties,canonicalSchema=writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json')));if(!eq(schema,canonicalSchema)||!eq(c.task.chapters.decision.topics.followthrough[history.KEY],mixed)||hf.type!=='object'||hf.anyOf||!exact(hp.label,mixed.label)||!exact(hp.text,mixed.text)||!eq(hb.refs.items.enum,mixed.basis.refs)||hb.refs.minItems!==mixed.basis.refs.length||hb.refs.maxItems!==mixed.basis.refs.length)return ['qa-decision-history-local-schema-drift'];}
  if(!eq(payload,c)||!eq(c.task.chapters.decision.topics.approach[H.KEY],row)||slot.type!=='object'||slot.anyOf||(!mixed&&p0.followthrough.type!=='null')||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['title','keyJudgment','mood'].every(k=>exact(schema.properties.chapters.properties.decision.properties[k],H.HEADER[k]))||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-decision-stage-local-schema-drift'];
  }catch{return ['qa-decision-stage-local-scope-unverified'];}
 }
 if('qaRelationshipRoleConflictAlternateV1' in Object(prompt)){
  try{const H=require('./qa-relationship-group-place-local'),row=H.canonicalRow(prompt),c=writer.compile(prompt),props=schema.properties.chapters.properties.relationship.properties,slot=props.paragraphs.properties.conflict,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.relationship.topics.conflict[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k]))||!['title','keyJudgment','mood'].every(k=>exact(props[k],row.header[k])))return ['qa-relationship-role-local-schema-drift'];
  }catch{return ['qa-relationship-role-local-scope-unverified'];}
 }
 if('qaMbtiDatedComparisonLocalV1' in Object(prompt)){
  try{const H=require('./qa-mbti-dated-comparison-local'),row=H.canonicalRow(prompt),c=writer.compile(prompt),props=schema.properties.chapters.properties.mbti_contradiction.properties,slot=props.paragraphs.properties.difference,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(schema,writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json'))))||!eq(payload,c)||!eq(c.task.chapters.mbti_contradiction.topics.difference[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k]))||!['title','keyJudgment','mood'].every(k=>exact(props[k],row.header[k])))return ['qa-mbti-dated-comparison-local-schema-drift'];
  }catch{return ['qa-mbti-dated-comparison-local-scope-unverified'];}
 }
 if('qaRelationshipExpressionAlternateV1' in Object(prompt)||('qaRelationshipRoleConflictAlternateV1' in Object(prompt)&&require('./qa-relationship-expression-local').marker(prompt))){
  try{const H=require('./qa-relationship-expression-local'),row=H.canonicalRow(prompt),c=writer.compile(prompt),props=schema.properties.chapters.properties.relationship.properties,slot=props.paragraphs.properties.expression,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(schema,writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json'))))||!eq(payload,c)||!eq(c.task.chapters.relationship.topics.expression[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k]))||!['title','keyJudgment','mood'].every(k=>exact(props[k],row.header[k])))return ['qa-relationship-expression-local-schema-drift'];
  }catch{return ['qa-relationship-expression-local-scope-unverified'];}
 }
 if('qaRelationshipCoordinationAlternateV1' in Object(prompt)||('qaRelationshipRoleConflictAlternateV1' in Object(prompt)&&require('./qa-relationship-coordination-local').marker(prompt))){
  try{const H=require('./qa-relationship-coordination-local'),row=H.canonicalRow(prompt),c=writer.compile(prompt),props=schema.properties.chapters.properties.relationship.properties,slot=props.paragraphs.properties.coordination,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(schema,writer.schema(prompt,require('./report-wire').schemaFor(prompt,require('./report-schema.json'))))||!eq(payload,c)||!eq(c.task.chapters.relationship.topics.coordination[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==1||b.refs.maxItems!==1||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k]))||!['title','keyJudgment','mood'].every(k=>exact(props[k],row.header[k])))return ['qa-relationship-coordination-local-schema-drift'];
  }catch{return ['qa-relationship-coordination-local-scope-unverified'];}
 }
 if('qaMoneySharedAllocationRiskLocalV1' in prompt||require('./qa-career-growth-assessment-local').getCompositeMarker(prompt)?.risk){
  try{const H=require('./qa-money-overlap-risk-local'),row=H.row(prompt),c=writer.compile(prompt),p0=schema.properties.chapters.properties.money.properties.paragraphs.properties,slot=p0.risk,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.money.topics.risk[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==row.sourceRefs.length||b.refs.maxItems!==row.sourceRefs.length||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-overlap-risk-local-schema-drift'];
  }catch{return ['qa-overlap-risk-local-scope-unverified'];}
 }

 if('qaAnnualRelationshipConditionsLocalV1' in prompt){
  try{const H=require('./qa-annual-relation-action-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.year_2027_relationship.properties.paragraphs.properties.action,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.year_2027_relationship.topics.action[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==2||b.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-relation-annual-local-schema-drift'];
  }catch{return ['qa-relation-annual-local-scope-unverified'];}
 }

 if('qaAnnualMoneySharedCounterpartLocalV1' in prompt){
  try{const H=require('./qa-annual-money-action-local'),row=H.row(prompt),c=writer.compile(prompt),slot=schema.properties.chapters.properties.year_2027_money.properties.paragraphs.properties.action,p=slot.properties,b=p.basis.properties,exact=(x,v)=>eq(x?.enum,[v]);
  if(!eq(payload,c)||!eq(c.task.chapters.year_2027_money.topics.action[H.KEY],row)||slot.type!=='object'||slot.anyOf||!exact(p.label,row.label)||!exact(p.text,row.text)||!eq(b.refs.items.enum,row.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!['interpretation','condition','limit'].every(k=>exact(b[k],row[k])))return ['qa-money-annual-local-schema-drift'];
  }catch{return ['qa-money-annual-local-scope-unverified'];}
 }

 if('paidNativeMbtiReflectionOffline' in prompt){
  try{
   const x=require('./report-native-mbti-reflection-offline').build(prompt),canonical=require('./report-generation-request').compile(prompt),eq=require('node:util').isDeepStrictEqual;
   if(!eq(canonical,payload)||!eq(canonical.task.chapters.mbti_contradiction.topics.difference.sourceOwnedNativeMbtiReflectionOffline,x))return ['offline-reflection-task-drift'];
   const slot=schema.properties.chapters.properties.mbti_contradiction.properties.paragraphs.properties.difference,leaf=slot.anyOf?.find(z=>z.type==='object')||slot,b=leaf.properties.basis.properties,exact=(f,v)=>eq(f.enum,[v]);
   if(slot.type!=='object'||Object.hasOwn(slot,'anyOf')||!eq(b.refs.items.enum,x.sourceRefs)||b.refs.minItems!==3||b.refs.maxItems!==3||!exact(leaf.properties.label,x.row.label)||!exact(leaf.properties.text,x.row.text)||!['interpretation','condition','limit'].every(k=>exact(b[k],x.row.basis[k])))return ['offline-reflection-schema-drift'];
  }catch{return ['offline-reflection-scope-unverified'];}
 }
 if(!('qaRelationshipRoleConflictAlternateV1' in Object(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaRelationshipRoleConflictAlternate' in t)))return ['qa-relationship-role-local-unmarked-forgery'];
 if(!('qaRelationshipExpressionAlternateV1' in Object(prompt))&&!('qaRelationshipRoleConflictAlternateV1' in Object(prompt)&&require('./qa-relationship-expression-local').marker(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaRelationshipExpressionAlternate' in t)))return ['qa-relationship-expression-local-unmarked-forgery'];
 if(!('qaMbtiDatedComparisonLocalV1' in Object(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaMbtiDatedComparison' in t)))return ['qa-mbti-dated-local-unmarked-forgery'];
 if(!('qaRelationshipCoordinationAlternateV1' in Object(prompt))&&!('qaRelationshipRoleConflictAlternateV1' in Object(prompt)&&require('./qa-relationship-coordination-local').marker(prompt))&&Object.values(payload?.task?.chapters||{}).some(ch=>Object.values(ch?.topics||{}).some(t=>t&&'sourceOwnedQaRelationshipCoordinationAlternate' in t)))return ['qa-relationship-coordination-local-unmarked-forgery'];
 const errors=[];
 const note=(v)=>errors.push(v);
 if(!payload||!schema||!['body','synthesis'].includes(prompt?.stage))
  return ['preflight-invalid-stage-or-payload'];
 try{
  const h=require('./report-native-stress-reader'),active=h.enabled(prompt),sent=payload.task?.chapters?.stress?.topics;
  if(active){const expected=writer.compile(prompt).task.chapters.stress.topics;if(!eq(expected,sent))return ['native-stress-canonical-task-drift'];}
  for(const [id,ch] of Object.entries(payload.task?.chapters||{}))
   if(Object.values(ch?.topics||{}).some(t=>h.KEY in t&&(!active||id!=='stress'||!Object.hasOwn(t,h.KEY))))return ['native-stress-unmarked-forgery'];
 }catch{return ['native-stress-scope-drift'];}
 // Independent exact ordinary scope and source task comparison. A caller
 // cannot remove the buyer route or swap an old role to a new reader.
 try{
  const marked='paidNativeNonbuyerMoneyReader' in prompt;
  const h=marked?require('./report-native-nonbuyer-money-reader'):null;
  if(marked){
   if(!h.enabled(prompt)||!eq(writer.compile(prompt)?.task?.chapters?.money,payload.task?.chapters?.money))
    return ['native-nonbuyer-money-canonical-task-drift'];
  }
  for(const [id,ch] of Object.entries(payload.task?.chapters||{}))for(const [topic,t] of Object.entries(ch?.topics||{}))
   for(const [target,key] of [['spending','sourceOwnedNativeNonbuyerSpendingReader'],['risk','sourceOwnedNativeStorageRiskReader']])
    if(key in t&&(!marked||id!=='money'||topic!==target||!Object.hasOwn(t,key)))return ['native-nonbuyer-money-scope-unverified'];
 }catch{return ['native-nonbuyer-money-scope-unverified'];}
 try{
  const marked='paidNativeRelationshipSingletonReader' in prompt;
  const h=marked?require('./report-native-relationship-singleton-reader'):null;
  if(marked){
   if(!h.enabled(prompt))return ['native-relationship-singleton-scope-unverified'];
   const ch=payload.task?.chapters?.relationship,canonical=writer.compile(prompt)?.task?.chapters?.relationship,proof=h.build(prompt,ch,payload.source);
   const fields=schema.properties?.chapters?.properties?.relationship?.properties;
   if(!proof||!eq(ch,canonical)||!Object.hasOwn(ch,h.KEY)||!eq(proof,ch[h.KEY])||!eq(fields?.title?.enum,[proof.title])||!eq(fields?.keyJudgment?.enum,[proof.keyJudgment]))
    return ['native-relationship-singleton-canonical-task-drift'];
  }
  if(Object.entries(payload.task?.chapters||{}).some(([id,ch])=>'sourceOwnedNativeRelationshipSingletonReader'in ch&&(!marked||id!=='relationship'||!Object.hasOwn(ch,'sourceOwnedNativeRelationshipSingletonReader'))))
   return ['native-relationship-singleton-scope-unverified'];
 }catch{return ['native-relationship-singleton-scope-unverified'];}
 try{require('./report-paid-mbti-information-judgment-reader').nativeScope(prompt);}catch{return ['paid-native-mbti-dimensions-scope-mismatch'];}
 try{
  if(require('./report-native-mbti-comparison').enabled(prompt)){
   const canonical=writer.compile(prompt);
   if(!require('node:util').isDeepStrictEqual(canonical.task?.chapters?.mbti_contradiction?.topics?.agreement,payload.task?.chapters?.mbti_contradiction?.topics?.agreement))
    return ['native-mbti-comparison-canonical-task-drift'];
  }
 }catch{return ['native-mbti-comparison-scope-unverified'];}
 try{
  // This scope is additive only to the real normal MBTI-dimensions task.
  // Independently reject a forged task with a nullable-but-writable slot,
  // hidden citations, or any focus beyond the deliberate omission.
  if(writer.ordinaryMbtiDifferenceOmitted(prompt)){
   const chapter=payload.task?.chapters?.mbti_contradiction,t=chapter?.topics?.difference;
   const canonical=writer.compile(prompt)?.task?.chapters?.mbti_contradiction?.topics?.difference;
   const slot=schema.properties?.chapters?.properties?.mbti_contradiction?.properties?.paragraphs?.properties?.difference;
   if(!eq(t,canonical)||chapter?.anchor==='difference'||t?.mode!=='state-limits'||
      !eq(t?.allowedSourceRefs,[])||!eq(t?.citableFacts,[])||!eq(t?.fallbackPaths,[])||!eq(t?.requiredSourceKinds,[])||t.mbtiFocus!==null||
      !eq(slot,{type:'null'})||writer.allowedRefs(payload,t,'mbti_contradiction','difference').size)
    return ['native-mbti-difference-omission-contract-drift'];
  }
 }catch{return ['native-mbti-difference-omission-scope-unverified'];}
 try{
  const h=require('./report-native-mbti-header'),ch=payload.task?.chapters?.mbti_contradiction,fresh=h.build(prompt,ch,payload.source);
  if(!eq(fresh,ch?.[h.marker]??null)||(fresh&&!Object.hasOwn(ch,h.marker)))return ['native-mbti-header-canonical-drift'];
  if(fresh){
   const canonical=writer.compile(prompt)?.task?.chapters?.mbti_contradiction,fields=schema.properties?.chapters?.properties?.mbti_contradiction?.properties;
   if(!eq(canonical?.[h.marker],fresh)||!eq(fields?.title?.enum,[fresh.title])||!eq(fields?.keyJudgment?.enum,[fresh.keyJudgment]))return ['native-mbti-header-schema-drift'];
  }
  if(Object.entries(payload.task?.chapters||{}).some(([id,x])=>id!=='mbti_contradiction'&&h.marker in x))return ['native-mbti-header-scope-drift'];
 }catch{return ['native-mbti-header-scope-drift'];}
 try{
  if(require('./report-native-buyer-spending').enabled(prompt)){
   const canonical=writer.compile(prompt);
   if(!require('node:util').isDeepStrictEqual(canonical.task?.chapters?.money?.topics?.spending,payload.task?.chapters?.money?.topics?.spending))
    return ['native-buyer-spending-canonical-task-drift'];
  }
 }catch{return ['native-buyer-spending-scope-unverified'];}
 // Exact career decade comparison is a separate temporal source, not an
 // arbitrary payload period. Rebuild from the ordinary prompt before any
 // provider transport; retain the historical unmarked/legacy reader shape.
 try{
  const marker='sourceOwnedDecadeCareer';
  for(const [id,ch] of Object.entries(payload.task?.chapters||{}))for(const [topic,t] of Object.entries(ch?.topics||{}))
   if(marker in t&&(id!=='career'||topic!=='change'||!Object.hasOwn(t,marker)||prompt.stage!=='body'||!prompt.requestedSections?.includes('career')))
    return ['career-decade-scope-unverified'];
  if(prompt.stage==='body'&&prompt.requestedSections?.includes('career')){
   const canonical=writer.compile(prompt),task=canonical.task?.chapters?.career?.topics?.change,actual=payload.task?.chapters?.career?.topics?.change;
   const fresh=task?.[marker]??null;
   if(!eq(fresh,actual?.[marker]??null)||fresh&&(!Object.hasOwn(actual,marker)||!eq(task,actual))||!fresh&&actual&&marker in actual)
    return ['career-decade-canonical-task-drift'];
   if(fresh){
    if(!require('./report-calculation-integrity').verify(prompt.facts).pass||!fresh.sourceRefs.every(ref=>Object.hasOwn(payload.source||{},ref)&&eq(canonical.source[ref],payload.source[ref])))
     return ['career-decade-source-drift'];
    const slot=schema.properties?.chapters?.properties?.career?.properties?.paragraphs?.properties?.change;
    const leaf=slot?.anyOf?.find(x=>x.type==='object')||slot,props=leaf?.properties,basis=props?.basis?.properties;
    const anchor=canonical.task.chapters.career.anchor==='change';
    if((anchor?(slot?.type!=='object'||Object.hasOwn(slot,'anyOf')):
        (!Array.isArray(slot?.anyOf)||!eq(slot.anyOf.map(x=>x.type),['object','null'])))||
       basis?.refs?.type!=='array'||basis?.refs?.items?.type!=='string'||
       Object.hasOwn(basis?.refs||{},'minItems')||Object.hasOwn(basis?.refs||{},'maxItems')||
       !eq(basis?.condition?.enum,[fresh.computedCondition])||!eq(basis?.refs?.items?.enum,[...writer.allowedRefs(canonical,task,'career','change')]))
     return ['career-decade-schema-drift'];
    if(fresh.selectionPolicy==='kst-civil-sect1-full-ipchun-v1'){
     const fixed=require('./report-paid-career-decade-reading').canonicalCareerReader(fresh);
     if(!fixed||!eq(props?.label?.enum,[fixed.label])||!eq(props?.text?.enum,[fixed.text])||
        !eq(basis?.interpretation?.enum,[fixed.interpretation])||!eq(basis?.limit?.enum,[fixed.limit]))
      return ['career-decade-schema-drift'];
    }
   }
  }
 }catch{return ['career-decade-scope-unverified'];}
 // The normal native domain authoring scopes are independently rebound
 // to the canonical ordinary task. A forged omission or a citation-narrowing
 // task supplied by the caller cannot stand in for a verified source.
 try{
  const h=require('./report-native-career-header'),career=payload.task?.chapters?.career,fresh=h.build(prompt,career,payload.source);
  if(!eq(fresh,career?.sourceOwnedNativeChapterHeader??null))return ['native-career-header-canonical-drift'];
  if(fresh){
   const c=writer.compile(prompt)?.task?.chapters?.career,fields=schema.properties?.chapters?.properties?.career?.properties;
   if(!eq(c?.sourceOwnedNativeChapterHeader,fresh)||!eq(fields?.title?.enum,[fresh.title])||!eq(fields?.keyJudgment?.enum,[fresh.keyJudgment]))return ['native-career-header-schema-drift'];
  }
  if(Object.entries(payload.task?.chapters||{}).some(([id,ch])=>id!=='career'&&Object.hasOwn(ch,h.marker)))
   return ['native-career-header-scope-unverified'];
 }catch{return ['native-career-header-scope-unverified'];}
 try{
  const headerIds=['year_2027','year_2027_money','year_2027_career'],h=require('./report-native-annual-header');
  for(const [id,ch] of Object.entries(payload.task?.chapters||{})){
   if(!headerIds.includes(id)){
    if(Object.hasOwn(ch,'sourceOwnedNativeAnnualHeader'))return ['native-annual-header-scope-unverified'];
    continue;
   }
   const fresh=h.build(prompt,ch,payload.source,id);
   if(!eq(fresh,ch.sourceOwnedNativeAnnualHeader??null))return ['native-annual-header-canonical-drift:'+id];
   if(fresh){
    const verified=writer.compile(prompt)?.task?.chapters?.[id],fields=schema.properties?.chapters?.properties?.[id]?.properties;
    if(!eq(verified?.sourceOwnedNativeAnnualHeader,fresh)||!eq(fields?.title?.enum,[fresh.title])||!eq(fields?.keyJudgment?.enum,[fresh.keyJudgment]))
     return ['native-annual-header-schema-drift:'+id];
   }
  }
 }catch{return ['native-annual-header-scope-unverified'];}
 const nativeDomains=[
  ['money','earning','paidNativeEarningReader','sourceOwnedNativeEarningReader'],
  ['career','workstyle','paidNativeWorkstyleReader','sourceOwnedNativeWorkstyleReader']
 ];
 try{
  const reader=require('./report-native-domain-readers');
  for(const [id,topic] of nativeDomains){
   if(!reader.enabled(prompt,id))continue;
   const canonical=writer.compile(prompt);
   if(!require('node:util').isDeepStrictEqual(canonical.task?.chapters?.[id]?.topics?.[topic],payload.task?.chapters?.[id]?.topics?.[topic]))
    return ['native-domain-canonical-task-drift:'+id+'/'+topic];
  }
 }catch{return ['native-domain-scope-unverified'];}
 try{
  if(writer.relationshipClosenessReaderPreview(prompt)){
   const canonical=writer.compile(prompt)?.task?.chapters?.relationship?.topics?.closeness;
   if(!require('node:util').isDeepStrictEqual(canonical,payload.task?.chapters?.relationship?.topics?.closeness))
    return ['relationship-closeness-v2-canonical-task-drift'];
  }
 }catch{return ['relationship-closeness-v2-scope-unverified'];}
 try{
  if(writer.teamworkReaderPreview(prompt)){
   const canonical=writer.compile(prompt)?.task?.chapters?.career?.topics?.teamwork;
   if(!require('node:util').isDeepStrictEqual(canonical,payload.task?.chapters?.career?.topics?.teamwork))
    return ['teamwork-v2-reader-canonical-task-drift'];
  }
 }catch{return ['teamwork-v2-reader-scope-unverified'];}
 try{
  if(require('./report-native-annual-reader').enabled(prompt)){
   const canonical=writer.compile(prompt);
   if(!require('node:util').isDeepStrictEqual(canonical.task?.chapters?.year_2027?.topics?.change,payload.task?.chapters?.year_2027?.topics?.change))
    return ['native-annual-canonical-task-drift'];
  }
 }catch{return ['native-annual-scope-unverified'];}
 // Exact ordinary source-owned scopes: even when a candidate's caller
 // supplied task and literal schema agree, rederive both from the actual chart.
 for(const spec of ordinaryExtensions){
  if(!(spec.flag in prompt))continue;
  try{
   const reader=require(spec.module);
   if(!reader.enabled(prompt))return ['native-extension-scope-unverified:'+spec.flag];
   if(!prompt.requestedSections?.includes(spec.id))continue;
   const canonical=writer.compile(prompt);
   if(!eq(canonical.task?.chapters?.[spec.id]?.topics?.[spec.topic],payload.task?.chapters?.[spec.id]?.topics?.[spec.topic]))
    return ['native-extension-canonical-task-drift:'+spec.id+'/'+spec.topic];
  }catch{return ['native-extension-scope-unverified:'+spec.flag];}
 }
 try{writer.coreHourReaderPreview(prompt);}
 catch{return ['core-hour-v2-reader-scope-unverified'];}
 try{
  if(writer.annualChangeReaderPreview(prompt)){
   const canonical=writer.compile(prompt)?.task?.chapters?.year_2027?.topics?.change;
   if(!require('node:util').isDeepStrictEqual(canonical,payload.task?.chapters?.year_2027?.topics?.change))
    return ['annual-change-v2-canonical-task-drift'];
  }
 }catch{return ['annual-change-v2-scope-unverified'];}
 try{writer.moneyEarningReaderPreview(prompt);}
 catch{return ['money-earning-v2-reader-scope-unverified'];}
 try{
  if(writer.moneySpendingReaderPreview(prompt)){
   // Reject a forged omission of the candidate or its buyer route. A
   // missing route in the supplied payload cannot stand in for no route.
   const canonical=writer.compile(prompt)?.task?.chapters?.money?.topics?.spending;
   if(!require('node:util').isDeepStrictEqual(canonical,payload.task?.chapters?.money?.topics?.spending))
    return ['money-spending-v2-reader-canonical-task-drift'];
  }
 }catch{return ['money-spending-v2-reader-scope-unverified'];}
 let summary=null;
 try{summary=require('./report-money-spending-summary-v2').build(prompt);}
 catch{return ['money-spending-summary-v2-scope-unverified'];}
 if(!require('node:util').isDeepStrictEqual(summary,payload.task?.qaMoneySpendingSummaryV2??null))
  note('money-spending-summary-v2-proof-drift');
 let nativeSynthesis=null;
 try{nativeSynthesis=require('./report-paid-native-buyer-synthesis').build(prompt);}
 catch{return ['native-buyer-synthesis-scope-unverified'];}
 if(!require('node:util').isDeepStrictEqual(nativeSynthesis,payload.task?.sourceOwnedBuyerSynthesis??null))
  note('native-buyer-synthesis-proof-drift');
 const chapters=schema.properties?.chapters;
 if(!chapters||chapters.type!=='object')return ['preflight-chapter-schema-missing'];
 if(prompt.stage==='synthesis'){
  if(nativeSynthesis){
   const canonical=require('./report-fact-bindings').build(prompt.facts);
   if(nativeSynthesis.sourceRefs.some(ref=>!require('node:util').isDeepStrictEqual(payload.source?.[ref],canonical.find(row=>row.id===ref))))
    note('native-buyer-synthesis-source-ledger-drift');
   if(nativeSynthesis.contextualWorkSummary===true&&nativeSynthesis.contextualDecadeProof){
    const actual=require('./report-paid-career-decade-reading').candidate(prompt.facts);
    if(!eq(actual,nativeSynthesis.contextualDecadeProof)||!eq(payload.source?.['fortune.activeDecade'],prompt.facts?.fortune?.activeDecade))note('native-contextual-synthesis-decade-proof-drift');
   }
   if(nativeSynthesis.recap){
    const r=nativeSynthesis.recap;
    if(!Array.isArray(r.careerSourceRefs)||!Array.isArray(r.relationshipSourceRefs)||
       [...r.careerSourceRefs,...r.relationshipSourceRefs].some(ref=>!require('node:util').isDeepStrictEqual(payload.source?.[ref],canonical.find(row=>row.id===ref))))
     note('native-buyer-synthesis-recap-source-ledger-drift');
   }
   if(nativeSynthesis.earningRecap){
    const r=nativeSynthesis.earningRecap;
    if(!Array.isArray(r.earningSourceRefs)||r.earningSourceRefs.length!==2||!unique(r.earningSourceRefs)||
       r.earningSourceRefs.some(ref=>!canonical.some(row=>row.id===ref)||!eq(payload.source?.[ref],canonical.find(row=>row.id===ref))))
     note('native-buyer-synthesis-earning-recap-source-ledger-drift');
   }
   if(!require('./report-paid-native-buyer-synthesis').schemaMatches(schema,nativeSynthesis))
    note('native-buyer-synthesis-strict-fields-drift');
  }
  if(summary){
   const canonical=require('./report-fact-bindings').build(prompt.facts);
   if(summary.sourceRefs.some(ref=>!require('node:util').isDeepStrictEqual(payload.source?.[ref],canonical.find(row=>row.id===ref))))
    note('money-spending-summary-v2-source-ledger-drift');
   const fields=schema.properties?.finalJudgment?.properties;
   if(!require('node:util').isDeepStrictEqual(fields?.body?.enum,[summary.body])||
      !require('node:util').isDeepStrictEqual(fields?.closingQuestion?.enum,[summary.closingQuestion]))
    note('money-spending-summary-v2-strict-fields-drift');
  }
  const drafted=prompt.completedReport?.sections?.map(s=>s.id)||[];
  const covers=schema.properties?.cover?.properties?.highlights?.items?.properties?.sectionId?.enum;
  if(drafted.length<3||!unique(drafted)||JSON.stringify(drafted)!==JSON.stringify(covers))
   note('synthesis-cover-targets-do-not-match-completed-chapters');
  if(chapters.properties&&Object.keys(chapters.properties).length)
   note('synthesis-must-not-include-body-chapters');
  for(const key of ['strengths','watchouts','routines']){
   const field=schema.properties?.finalJudgment?.properties?.[key];
   if(!field||field.type!=='array')note('synthesis-field-missing:'+key);
   // A schema that insists on >=1 conflicts with the policy to omit filler.
   if(typeof field?.minItems==='number'&&field.minItems>0)
    note('synthesis-forces-unsupported-filler:'+key);
  }
  return errors;
 }
 const expected=prompt.requestedSections||[];
 const actual=Object.keys(payload.task?.chapters||{});
 if(!unique(expected)||JSON.stringify(expected)!==JSON.stringify(actual)||
  JSON.stringify(expected)!==JSON.stringify(Object.keys(chapters.properties||{})))
  note('body-chapter-scope-or-order-conflict');
 for(const id of expected){
  const plan=prompt.analysisGuidance?.editorialBlueprint?.[id];
  const task=payload.task?.chapters?.[id];
  const slots=chapters.properties?.[id]?.properties?.paragraphs?.properties;
  if(!plan||!task||!slots){note('body-chapter-plan-missing:'+id);continue}
  if(task.anchor!==plan.anchorTopic||!Object.hasOwn(slots,plan.anchorTopic))
   note('body-anchor-conflict:'+id);
  const expectedTopics=Object.keys(plan.topicTasks||{});
  if(JSON.stringify(expectedTopics)!==JSON.stringify(Object.keys(slots)))
   note('body-topic-plan-and-schema-conflict:'+id);
  for(const topic of expectedTopics){
   const directive=task.topics?.[topic];
   const slot=slots[topic];
   if(!directive||!slot){note('body-topic-missing:'+id+'/'+topic);continue}
   const active=directive.mode!=='state-limits';
   if(id==='mbti_contradiction'&&topic==='difference'&&prompt.paidNativeMbtiDimensions===true&&
      directive.mode!==plan.topicTasks?.[topic]?.mode&&!require('./qa-mbti-dated-comparison-local').marker(prompt))note('mbti-difference-topic-mode-drift');
   if(Object.hasOwn(directive,'sourceOwnedNativeMbtiComparisonReader')&&(!active||id!=='mbti_contradiction'||topic!=='agreement'||!Object.hasOwn(prompt,'paidNativeMbtiComparisonReader')))
    note('native-mbti-comparison-scope-unverified:'+id+'/'+topic);
   if(Object.hasOwn(directive,'sourceOwnedNativeAnnualChangeReader')&&(!active||id!=='year_2027'||topic!=='change'||!Object.hasOwn(prompt,'paidNativeAnnualChangeReader')))
    note('native-annual-scope-unverified:'+id+'/'+topic);
   if(Object.hasOwn(directive,'qaAnnualChangeReaderV2')&&(!active||id!=='year_2027'||topic!=='change'||!Object.hasOwn(prompt,'qaAnnualChangeReaderPreview')))
    note('annual-change-v2-scope-unverified');
   if(Object.hasOwn(directive,'qaRelationshipClosenessReaderV2')&&(!active||id!=='relationship'||topic!=='closeness'||!Object.hasOwn(prompt,'qaRelationshipClosenessReaderPreview')))
    note('relationship-closeness-v2-reader-scope-unverified');
   if(Object.hasOwn(directive,'qaTeamworkReaderV2')&&(!active||id!=='career'||topic!=='teamwork'||!Object.hasOwn(prompt,'qaTeamworkReaderPreview')))
    note('teamwork-v2-reader-scope-unverified');
   if(Object.hasOwn(directive,'qaCoreHourReaderV2')&&(!active||id!=='saju_core'||topic!=='temperament'||!Object.hasOwn(prompt,'qaCoreHourReaderPreview')))
    note('core-hour-v2-reader-scope-unverified');
   if(Object.hasOwn(directive,'qaMoneyEarningReaderV2')&&(!active||id!=='money'||topic!=='earning'||!Object.hasOwn(prompt,'qaMoneyEarningReaderPreview')))
    note('money-earning-v2-reader-scope-unverified');
   if(Object.hasOwn(directive,'qaMoneySpendingReaderV2')&&(!active||id!=='money'||topic!=='spending'||!Object.hasOwn(prompt,'qaMoneySpendingReaderPreview')))
    note('money-spending-v2-reader-scope-unverified');
   if(Object.hasOwn(directive,'sourceOwnedBuyerSpendingReader')&&(!active||id!=='money'||topic!=='spending'||!Object.hasOwn(prompt,'paidNativeBuyerSpending')))
    note('native-buyer-spending-scope-unverified');
   for(const [nativeId,nativeTopic,marker,key] of nativeDomains){
    if(Object.hasOwn(directive,key)&&(!active||id!==nativeId||topic!==nativeTopic||!Object.hasOwn(prompt,marker)))
     note('native-domain-scope-unverified:'+id+'/'+topic);
   }
   for(const key of new Set(ordinaryExtensions.map(x=>x.key))){
    const spec=ordinaryExtensions.find(x=>x.key===key&&x.id===id&&x.topic===topic);
    if(Object.hasOwn(directive,key)&&(!active||!spec||!Object.hasOwn(prompt,spec.flag)))
     note('native-extension-scope-unverified:'+id+'/'+topic);
   }
   if(!active&&topic!==task.anchor){
    if(slot.type!=='null')note('unsupported-topic-not-null:'+id+'/'+topic);
    continue;
   }
   const leaf=slot.anyOf?.find(x=>x.type==='object')||slot;
   const basis=leaf.properties?.basis?.properties;
   if(!basis){note('topic-basis-contract-missing:'+id+'/'+topic);continue}
   if(!active){
    if(basis.refs?.type!=='null')note('unsupported-anchor-invents-evidence:'+id+'/'+topic);
    continue;
   }
   const refs=writer.allowedRefs(payload,directive,id,topic);
   const available=basis.refs?.items?.enum||[];
   let nativeExtra=null;
   try{
    nativeExtra=writer.nativeAdditionalRow(prompt,payload,id,topic,[...refs]);
    if(nativeExtra){
     const canonical=require('./report-fact-bindings').build(prompt.facts),exact=(f,v)=>eq(f?.enum,[v]);
     if(!nativeExtra.sourceRefs.every(ref=>refs.has(ref)&&(
        ref==='facts.natalBranchRelations'?eq(payload.source?.[ref],prompt.facts.facts.natalBranchRelations):
        ref==='facts.natalClashes'?eq(payload.source?.[ref],prompt.facts.facts.natalClashes):
        canonical.some(r=>r.id===ref)&&eq(payload.source?.[ref],canonical.find(r=>r.id===ref))))||
       (task.anchor===topic?(slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
        nativeExtra.requiredBuyerRoute===true?(id!=='career'||topic!=='growth'||slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
        (!Array.isArray(slot.anyOf)||slot.anyOf.length!==2||!slot.anyOf.some(x=>x.type==='null')||!slot.anyOf.some(x=>x.type==='object')))||
       basis.refs?.minItems!==nativeExtra.sourceRefs.length||basis.refs?.maxItems!==nativeExtra.sourceRefs.length||
       !exact(leaf.properties?.label,nativeExtra.label)||!exact(leaf.properties?.text,nativeExtra.text)||
       !exact(basis.interpretation,nativeExtra.interpretation)||!exact(basis.condition,nativeExtra.condition)||!exact(basis.limit,nativeExtra.limit))
      note('native-additional-reader-source-or-enums-drift:'+id+'/'+topic);
    }
   }catch{note('native-additional-reader-scope-unverified:'+id+'/'+topic);}

   let nativeExtension=null;
   for(const spec of ordinaryExtensions.filter(x=>x.id===id&&x.topic===topic)){
    if(!(Object.hasOwn(directive,spec.key)||Object.hasOwn(prompt,spec.flag)))continue;
    try{
     const reader=require(spec.module);
     if(!reader.enabled(prompt))throw Error('scope');
     const rebuilt=reader.build(prompt.facts,directive,payload.source,spec.id);
     const canonical=require('./report-fact-bindings').build(prompt.facts);
     const exact=(field,value)=>eq(field?.enum,[value]);
     if(!rebuilt||!eq(rebuilt,directive[spec.key])||rebuilt.kind!==spec.kind||
        !Array.isArray(rebuilt.sourceRefs)||rebuilt.sourceRefs.length!==2||!unique(rebuilt.sourceRefs)||
        !rebuilt.sourceRefs.every(ref=>refs.has(ref)&&canonical.some(x=>x.id===ref)&&eq(payload.source?.[ref],canonical.find(x=>x.id===ref)))||
        (task.anchor===topic?(slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
          (!Array.isArray(slot.anyOf)||slot.anyOf.length!==2||!slot.anyOf.some(x=>x.type==='null')||!slot.anyOf.some(x=>x.type==='object')))||
        basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
        !exact(leaf.properties?.label,rebuilt.label)||!exact(leaf.properties?.text,rebuilt.text)||
        !exact(basis.interpretation,rebuilt.interpretation)||!exact(basis.condition,rebuilt.condition)||!exact(basis.limit,rebuilt.limit))
      note('native-extension-source-or-enums-drift:'+id+'/'+topic);
     nativeExtension=rebuilt;
    }catch{note('native-extension-scope-unverified:'+id+'/'+topic);}
   }
   // The ordinary hour-specific first chapter is deliberately NARROWER
   // than the general fact ledger. Its only independently NEW natal
   // evidence is one visible and one hidden hour source. Don't force the
   // broad seasonal/month ledger back into its outgoing strict JSON field.
   const hour=id==='saju_core'&&topic==='temperament'&&
    directive.sourceOwnedHourExtension;
   const triad=id==='relationship'&&topic==='closeness'&&directive.sourceOwnedClosenessTriad;
   if(id==='relationship'&&topic==='closeness'){
    let verified=null;
    try{verified=require('./report-paid-day-closeness-reader').buildTriad(prompt.facts,directive,payload.source);}
    catch{note('relationship-closeness-triad-calculation-unverified');}
    if(!require('node:util').isDeepStrictEqual(verified,triad||null)||
       (triad&&(triad.sourceRefs.length!==3||new Set(triad.sourceRefs).size!==3||
        triad.sourceRefs.some(x=>!refs.has(x)||!x.startsWith('natal.day.hidden.')))))
     note('relationship-closeness-triad-citations-unverified');
    if(triad){
     const header=chapters.properties[id]?.properties;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     const candidate=directive.qaRelationshipClosenessReaderV2;
     if(candidate){
      let rebuilt=null;
      try{if(writer.relationshipClosenessReaderPreview(prompt))rebuilt=require('./report-relationship-closeness-reader-v2').build(prompt.facts,directive,payload.source);}
      catch{note('relationship-closeness-v2-reader-source-unverified');}
      if(!require('node:util').isDeepStrictEqual(rebuilt,candidate)||
        candidate.title!==triad.title||candidate.keyJudgment!==triad.keyJudgment||candidate.condition!==triad.condition||
        !require('node:util').isDeepStrictEqual(candidate.sourceRefs,triad.sourceRefs)||
        basis.refs?.minItems!==3||basis.refs?.maxItems!==3||
        !exact(header?.title,triad.title)||!exact(header?.keyJudgment,triad.keyJudgment)||
        !exact(leaf.properties?.label,candidate.label)||!exact(leaf.properties?.text,candidate.text)||
        !exact(basis.interpretation,candidate.interpretation)||!exact(basis.condition,candidate.condition)||!exact(basis.limit,candidate.limit))
       note('relationship-closeness-v2-reader-enums-drift');
     }else{
     if(!exact(header?.title,triad.title)||!exact(header?.keyJudgment,triad.keyJudgment)||
        !exact(leaf.properties?.label,triad.label)||!exact(leaf.properties?.text,triad.text)||
        !exact(basis.interpretation,triad.interpretation)||!exact(basis.condition,triad.condition)||
        !exact(basis.limit,triad.limit))
      note('relationship-closeness-triad-writer-enums-drift');
     }
    }
   }
   if(id==='year_2027_money'&&topic==='change'&&prompt.facts?.status==='ready'&&!directive.sourceOwnedQaAnnualMoneyTransaction){
    const annual=require('./report-paid-annual-reading');
    let verified=null;
    try{verified=annual.verifiedMoneyReading(prompt.facts);}
    catch{note('annual-money-calculation-unverified');}
    if(!verified||!require('node:util').isDeepStrictEqual(verified,directive.sourceOwnedAnnualReading)||
       verified.sourceRefs.some(x=>!refs.has(x)))
     note('annual-money-comparison-source-drift');
    const original=annual.canonicalMoneyReader(verified);
    const fixed=nativeExtension||original;
    if(nativeExtension&&(!original||!['label','title','keyJudgment','interpretation','condition','limit'].every(k=>eq(nativeExtension[k],original[k]))||!eq(nativeExtension.sourceRefs,verified?.sourceRefs)))note('annual-money-native-prior-proof-drift');
    const header=chapters.properties[id]?.properties,effective=require('./report-native-annual-header').effective(prompt,task,payload.source,id);
    const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
    if(!fixed||!effective||!exact(header?.title,effective.title)||!exact(header?.keyJudgment,effective.keyJudgment)||
       !exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit))
     note('annual-money-writer-enums-drift');
   }
   const career=id==='year_2027_career'&&topic==='change'&&directive.sourceOwnedAnnualReading;
   if(id==='year_2027_career'&&topic==='change'&&directive.sourceOwnedQaAnnualOppositeCareer){
    try{const H=require('./qa-annual-opposite-career-local'),fixed=H.row(prompt,payload.source),canonical=writer.compile(prompt),header=chapters.properties[id]?.properties,exact=(field,value)=>eq(field?.enum,[value]);
    if(!fixed||!eq(canonical,payload)||!eq(fixed,directive[H.KEY])||career||slot.type!=='object'||slot.anyOf||chapters.properties[id].properties.paragraphs.properties.action.type!=='null'||!exact(header.title,fixed.title)||!exact(header.keyJudgment,fixed.keyJudgment)||!exact(leaf.properties.label,fixed.label)||!exact(leaf.properties.text,fixed.text)||!eq(basis.refs.items.enum,fixed.sourceRefs)||basis.refs.minItems!==2||basis.refs.maxItems!==2||!['interpretation','condition','limit'].every(k=>exact(basis[k],fixed[k])))note('qa-opposite-source-schema-drift');
    }catch{note('qa-opposite-source-scope-unverified');}
   }else if(id==='year_2027_career'&&topic==='change'&&prompt.facts?.status==='ready'){
    const annual=require('./report-paid-annual-reading');
    let verified=null;
    try{verified=annual.verifiedCareerReading(prompt.facts);}
    catch{note('annual-career-calculation-unverified');}
    if(!verified||!require('node:util').isDeepStrictEqual(verified,career)||
       verified.sourceRefs.some(x=>!refs.has(x)))
     note('annual-career-comparison-source-drift');
    const original=annual.canonicalCareerReader(verified);
    const fixed=nativeExtension||original;
    if(nativeExtension&&(!original||!['label','title','keyJudgment','interpretation','condition','limit'].every(k=>eq(nativeExtension[k],original[k]))||!eq(nativeExtension.sourceRefs,verified?.sourceRefs)))note('annual-career-native-prior-proof-drift');
    const header=chapters.properties[id]?.properties,effective=require('./report-native-annual-header').effective(prompt,task,payload.source,id);
    const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
    if(!fixed||!effective||!exact(header?.title,effective.title)||!exact(header?.keyJudgment,effective.keyJudgment)||
       !exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit))
     note('annual-career-writer-enums-drift');
   }
   if(id==='year_2027'&&['new_triad','root_contrast'].includes(topic)){
    const header=require('./report-native-annual-header').effective(prompt,task,payload.source,id);
    const fields=chapters.properties[id]?.properties;
    if(!header||JSON.stringify(fields?.title?.enum)!==JSON.stringify([header.title])||
       JSON.stringify(fields?.keyJudgment?.enum)!==JSON.stringify([header.keyJudgment]))
     note('annual-optional-reader-header-drift');
    const isTriad=topic==='new_triad';
    const module=require(isTriad?'./report-paid-annual-triad':'./report-paid-annual-root-contrast');
    const proof=isTriad?directive.sourceOwnedAnnualTriad:directive.sourceOwnedAnnualRootContrast;
    const fixed=module.canonicalReader(prompt.facts,proof);
    const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
    if(!proof||!fixed||!exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit))
     note('annual-optional-reader-source-or-enums-drift:'+topic);
   }
   const stress=id==='stress'&&directive.sourceOwnedStressConditionalReader;
   if(id==='stress'&&directive.sourceOwnedQaSecondaryStressCriterion){
    try{const H=require('./qa-secondary-stress-criterion-local'),all=H.rows(prompt,payload.source),fixed=all?.[topic],canonical=writer.compile(prompt),header=chapters.properties[id]?.properties,exact=(field,value)=>eq(field?.enum,[value]);
    if(!fixed||!eq(canonical,payload)||!eq(fixed,directive[H.KEY])||stress||slot.type!=='object'||slot.anyOf||!exact(header.title,all.header.title)||!exact(header.keyJudgment,all.header.keyJudgment)||!exact(leaf.properties.label,fixed.label)||!exact(leaf.properties.text,fixed.text)||!eq(basis.refs.items.enum,fixed.sourceRefs)||basis.refs.minItems!==fixed.sourceRefs.length||basis.refs.maxItems!==fixed.sourceRefs.length||!['interpretation','condition','limit'].every(k=>exact(basis[k],fixed[k])))note('qa-secondary-stress-source-schema-drift');
    }catch{note('qa-secondary-stress-source-scope-unverified');}
   }else if(id==='stress'){
    const reader=require('./report-paid-stress-reader');let fresh=null;
    try{fresh=reader.build(prompt,topic,directive,payload.source);}catch{note('stress-conditional-calculation-unverified');}
    if(!require('node:util').isDeepStrictEqual(fresh,stress||null))note('stress-conditional-source-drift');
    const nativeReader=require('./report-native-stress-reader');let native=null;
    try{native=nativeReader.enabled(prompt)?nativeReader.build(prompt,topic,directive,payload.source):null;}catch{note('native-stress-source-unverified');}
    if(!eq(native,directive.sourceOwnedNativeStressReader??null))note('native-stress-source-drift');
    if(native&&(slot.type!=='object'||Object.hasOwn(slot,'anyOf')||basis.refs.minItems!==2||basis.refs.maxItems!==2||!eq(basis.refs.items.enum,native.sourceRefs)))note('native-stress-required-refs-drift');
    if(stress){
     const fixed=native||stress,exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     let header=null;try{header=nativeReader.effectiveHeader(prompt,task,payload.source);}catch{note('native-stress-header-unverified');}
     const fields=chapters.properties[id]?.properties;
     if(!exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
       (header&&(!exact(fields?.title,header.title)||!exact(fields?.keyJudgment,header.keyJudgment))))note('stress-conditional-writer-enums-drift');
    }
   }
   if(id==='mbti_contradiction'&&['information','judgment','energy','planning'].includes(topic)){
    const reader=require('./report-paid-mbti-information-judgment-reader');let fresh=null;
    try{fresh=reader.build(prompt.facts,directive,payload.source,topic,reader.nativeScope(prompt));}catch{note('mbti-applied-proof-unverified');}
    const fixed=fresh;
    if(!require('node:util').isDeepStrictEqual(reader.marker(fresh),directive.sourceOwnedMbtiAppliedReader||null))note('mbti-applied-source-drift');
    if(fixed){const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     const header=require('./report-native-mbti-header').effective(prompt,task,payload.source),fields=chapters.properties[id]?.properties;
     if(!exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||!exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
        !exact(fields?.title,header?.title)||!exact(fields?.keyJudgment,header?.keyJudgment))note('mbti-applied-reader-enums-drift');
    }
   }
   const expression=id==='relationship'&&topic==='expression'&&directive.sourceOwnedExpressionReader;
   if(id==='relationship'&&topic==='expression'&&!require('./qa-relationship-expression-local').marker(prompt)){
    const reader=require('./report-paid-relationship-expression-reader');let fresh=null;
    try{fresh=reader.build(prompt.facts,directive,payload.source);}catch{note('expression-calculation-unverified');}
    if(!require('node:util').isDeepStrictEqual(fresh,expression||null))note('expression-reader-source-drift');
    if(expression){const fixed=nativeExtension||expression;
     if(nativeExtension&&(!eq({...nativeExtension,kind:expression.kind,text:expression.text},expression)))note('expression-native-prior-proof-drift');
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     let header=null;try{header=require('./report-native-relationship-pair').effectiveHeader(prompt,task,payload.source);}catch{note('native-relationship-header-unverified');}
     const fields=chapters.properties[id]?.properties;
     if(!exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||!exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
       (header&&(!exact(fields?.title,header.title)||!exact(fields?.keyJudgment,header.keyJudgment))))note('expression-reader-enums-drift');
    }
   }
   const storage=id==='money'&&topic==='risk'&&directive.sourceOwnedStorageWealthReader;
   const growth=id==='career'&&topic==='growth'&&directive.sourceOwnedCareerGrowth;
   if((id==='money'&&topic==='risk'&&!require('./qa-money-overlap-risk-local').marker(prompt))||(id==='career'&&topic==='growth')){
    const reader=require(id==='money'?'./report-paid-money-storage-reader':'./report-paid-career-growth-reader');let fresh=null;
    try{fresh=reader.build(prompt.facts,directive,payload.source);}catch{note('wealth-growth-calculation-unverified');}
    const legacy=storage||growth||null;
    if(!require('node:util').isDeepStrictEqual(fresh,legacy))note('wealth-growth-source-drift');
    const fixed=nativeExtra||legacy;
    if(fixed){
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     const header=id==='money'?reader.header(task.topics):require('./report-native-career-header').effective(prompt,task,payload.source);
     const fields=chapters.properties[id]?.properties;
     if(!exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||!exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
       (header&&(!exact(fields?.title,header.title)||!exact(fields?.keyJudgment,header.keyJudgment))))note('wealth-growth-writer-enums-drift');
    }
   }
   let teamwork=null;
   const handover=id==='career'&&topic==='teamwork'&&directive.sourceOwnedTeamworkHandover;
   if(id==='career'&&topic==='teamwork'){
    let rebuilt=null;
    try{rebuilt=require('./report-paid-career-teamwork-reader').build(prompt.facts,directive,payload.source);}
    catch{note('teamwork-handover-calculation-unverified');}
    if(!require('node:util').isDeepStrictEqual(rebuilt,handover||null))
     note('teamwork-handover-source-drift');
    if(directive.qaTeamworkReaderV2||Object.hasOwn(prompt,'qaTeamworkReaderPreview')){
     try{
      if(!writer.teamworkReaderPreview(prompt))throw Error('teamwork-scope');
      teamwork=directive.sourceOwnedInterpretiveThesis?require('./report-career-teamwork-reader-v2').build(prompt.facts,directive,payload.source):null;
      const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
      if(!require('node:util').isDeepStrictEqual(teamwork,directive.qaTeamworkReaderV2??null)||
         (teamwork&&(teamwork.sourceRefs.length!==2||!teamwork.sourceRefs.every(ref=>refs.has(ref))||
          basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
          !exact(leaf.properties?.label,teamwork.label)||!exact(leaf.properties?.text,teamwork.text)||
          !exact(basis.interpretation,teamwork.interpretation)||!exact(basis.condition,teamwork.condition)||!exact(basis.limit,teamwork.limit))))
       note('teamwork-v2-reader-source-or-enums-drift');
     }catch{note('teamwork-v2-reader-scope-unverified');}
    }
    if(handover){
     const header=require('./report-native-career-header').effective(prompt,task,payload.source);
     const fields=chapters.properties[id]?.properties;
     if(!header||JSON.stringify(fields?.title?.enum)!==JSON.stringify([header.title])||
        JSON.stringify(fields?.keyJudgment?.enum)!==JSON.stringify([header.keyJudgment]))
      note('teamwork-handover-header-drift');
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!teamwork&&(!exact(leaf.properties?.label,handover.label)||!exact(leaf.properties?.text,handover.text)||
        !exact(basis.interpretation,handover.interpretation)||!exact(basis.condition,handover.condition)||!exact(basis.limit,handover.limit)))
      note('teamwork-handover-writer-enums-drift');
    }
   }
   if(id==='relationship'&&topic==='coordination'&&!require('./qa-relationship-coordination-local').marker(prompt)){
    const harmony=require('./report-paid-natal-day-harmony'),proof=directive.sourceOwnedDayHarmony;
    const prior=harmony.canonicalReader(prompt.facts,proof),fixed=nativeExtra||prior;
    let header=null;try{header='paidNativeRelationshipSingletonReader' in prompt?require('./report-native-relationship-singleton-reader').effective(prompt,task,payload.source):require('./report-native-relationship-pair').effectiveHeader(prompt,task,payload.source);}catch{note('native-relationship-header-unverified');}
    const fields=chapters.properties[id]?.properties;
    const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
    if(!proof||!prior||!fixed||!require('node:util').isDeepStrictEqual(payload.source[harmony.SOURCE],prompt.facts.facts.natalBranchRelations)||
       !exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
       (header&&(!exact(fields?.title,header.title)||!exact(fields?.keyJudgment,header.keyJudgment))))
     note('natal-day-harmony-reader-source-or-enums-drift');
   }
   if(id==='relationship'&&topic==='conflict'&&!require('./qa-relationship-group-place-local').marker(prompt)){
    const clash=require('./report-paid-natal-day-clash');
    const proof=directive.sourceOwnedNatalDayClash;
    const fixed=clash.canonicalReader(prompt.facts,proof);
    let header=null;try{header=require('./report-native-relationship-pair').effectiveHeader(prompt,task,payload.source);}catch{note('native-relationship-header-unverified');}
     const fields=chapters.properties[id]?.properties;
    const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
    if(!proof||!fixed||!require('node:util').isDeepStrictEqual(payload.source[clash.REF],prompt.facts.facts.natalClashes)||
       !exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
       !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit)||
       (header&&(!exact(fields?.title,header.title)||!exact(fields?.keyJudgment,header.keyJudgment))))
     note('natal-day-clash-reader-source-or-enums-drift');
   }
   const recap=id==='saju_core'&&topic==='strength'&&directive.sourceOwnedDeferredMonthReader;
   if(id==='saju_core'&&topic==='strength'&&prompt.paidWholeNatalContext===true&&prompt.facts?.calculationInput){
    const owner=require('./report-paid-core-day-clash-ownership');
    const original=require('./report-core-evidence-graph').firstChapterOpening(prompt.facts);
    const expected=owner.candidate(prompt,payload.source,original);
    if(!require('node:util').isDeepStrictEqual(expected,directive.sourceOwnedDayClashDeferral||null))
     note('month-recap-ownership-source-drift');
    if(expected){
     let rebuilt=null;
     try{rebuilt=owner.reader(require('./report-paid-core-reader-value-plan').build(prompt.facts,directive.evidenceFocus,[...refs],payload.source));}
     catch{note('month-recap-ownership-calculation-unverified');}
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!recap||!require('node:util').isDeepStrictEqual(recap,rebuilt)||directive.calculatedOpening||
        refs.has('facts.natalBranchRelations')||!exact(leaf.properties?.label,recap.label)||!exact(leaf.properties?.text,recap.text)||
        !exact(basis.interpretation,recap.basis.interpretation)||!exact(basis.condition,recap.basis.condition)||!exact(basis.limit,recap.basis.limit))
      note('month-recap-ownership-writer-enums-drift');
    }
   }
   if(id==='year_2027_relationship'&&topic==='change'&&!directive.sourceOwnedQaAnnualRelationshipGroupPlan){
    const annual=require('./report-paid-annual-reading'),sourceRef='facts.targetYearBranchContext.annualContext.day';
    const original=prompt.facts?.facts?.targetYearBranchContext?.annualContext?.day;
    const rebuilt=annual.buildRelationship({chapterId:id,topicId:topic,topic:{...directive,annualScope:task.annualScope},
      source:{[sourceRef]:original}});
    const proof=directive.sourceOwnedAnnualRelationship;
    if(rebuilt?.repeatedNatalPositions||proof?.repeatedNatalPositions){
     const fixed=annual.canonicalRelationshipReader(rebuilt,directive.sourceOwnedAnnualDecadeComparison);
     const header=chapters.properties[id]?.properties,exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!fixed||!require('node:util').isDeepStrictEqual(rebuilt,proof)||
        !require('node:util').isDeepStrictEqual(original,payload.source[sourceRef])||
        !exact(header?.title,fixed.title)||!exact(header?.keyJudgment,fixed.keyJudgment)||
        !exact(leaf.properties?.label,fixed.label)||!exact(leaf.properties?.text,fixed.text)||
        !exact(basis.interpretation,fixed.interpretation)||!exact(basis.condition,fixed.condition)||!exact(basis.limit,fixed.limit))
      note('annual-primary-repeat-source-or-enums-drift');
    }
   }
   // The test-only workstyle reader must cite its exact two re-derived
   // source roles, not the broader eligible writing-source list.
   let workstyle=null;
   if(directive.qaWorkstyleReaderV2||
      (id==='career'&&topic==='workstyle'&&Object.hasOwn(prompt,'qaWorkstyleReaderPreview'))){
    try{
     if(id!=='career'||topic!=='workstyle'||!writer.workstyleReaderPreview(prompt))
      throw Error('workstyle-preview-scope');
     workstyle=directive.sourceOwnedInterpretiveThesis?
      require('./report-career-workstyle-reader-v2').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!require('node:util').isDeepStrictEqual(workstyle,directive.qaWorkstyleReaderV2??null)||
        (workstyle&&(workstyle.sourceRefs.length!==2||!workstyle.sourceRefs.every(ref=>refs.has(ref))||
         basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
         !exact(leaf.properties?.label,workstyle.label)||!exact(leaf.properties?.text,workstyle.text)||
         !exact(basis.interpretation,workstyle.interpretation)||!exact(basis.condition,workstyle.condition)||
         !exact(basis.limit,workstyle.limit))))
      note('workstyle-v2-reader-source-or-enums-drift');
    }catch{note('workstyle-v2-reader-scope-unverified');}
   }
   let moneyEarning=null;
   if(directive.qaMoneyEarningReaderV2||
      (id==='money'&&topic==='earning'&&Object.hasOwn(prompt,'qaMoneyEarningReaderPreview'))){
    try{
     if(id!=='money'||topic!=='earning'||!writer.moneyEarningReaderPreview(prompt))
      throw Error('moneyEarning-preview-scope');
     moneyEarning=directive.sourceOwnedInterpretiveThesis?
      require('./report-money-earning-reader-v2').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!require('node:util').isDeepStrictEqual(moneyEarning,directive.qaMoneyEarningReaderV2??null)||
        (moneyEarning&&(moneyEarning.sourceRefs.length!==2||!moneyEarning.sourceRefs.every(ref=>refs.has(ref))||
         basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
         !exact(leaf.properties?.label,moneyEarning.label)||!exact(leaf.properties?.text,moneyEarning.text)||
         !exact(basis.interpretation,moneyEarning.interpretation)||!exact(basis.condition,moneyEarning.condition)||
         !exact(basis.limit,moneyEarning.limit))))
      note('money-earning-v2-reader-source-or-enums-drift');
    }catch{note('money-earning-v2-reader-scope-unverified');}
   }
   let coreHour=null;
   if(directive.qaCoreHourReaderV2||
      (id==='saju_core'&&topic==='temperament'&&Object.hasOwn(prompt,'qaCoreHourReaderPreview'))){
    try{
     if(id!=='saju_core'||topic!=='temperament'||!writer.coreHourReaderPreview(prompt))
      throw Error('coreHour-preview-scope');
     coreHour=directive.sourceOwnedHourPairMeaning?
      require('./report-core-hour-reader-v2').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!require('node:util').isDeepStrictEqual(coreHour,directive.qaCoreHourReaderV2??null)||
        (coreHour&&(coreHour.sourceRefs.length!==2||!coreHour.sourceRefs.every(ref=>refs.has(ref))||
         basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
         !exact(leaf.properties?.label,coreHour.label)||!exact(leaf.properties?.text,coreHour.text)||
         !exact(basis.interpretation,coreHour.interpretation)||!exact(basis.condition,coreHour.condition)||
         !exact(basis.limit,coreHour.limit))))
      note('core-hour-v2-reader-source-or-enums-drift');
    }catch{note('core-hour-v2-reader-scope-unverified');}
   }
   let moneySpending=null;
   if(directive.qaMoneySpendingReaderV2||
      (id==='money'&&topic==='spending'&&Object.hasOwn(prompt,'qaMoneySpendingReaderPreview'))){
    try{
     if(id!=='money'||topic!=='spending'||!writer.moneySpendingReaderPreview(prompt))
      throw Error('moneySpending-preview-scope');
     moneySpending=directive.sourceOwnedInterpretiveThesis&&directive.buyerCurrentQuestion?
      require('./report-money-spending-reader-v2').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!require('node:util').isDeepStrictEqual(moneySpending,directive.qaMoneySpendingReaderV2??null)||
        (moneySpending&&(moneySpending.sourceRefs.length!==2||!moneySpending.sourceRefs.every(ref=>refs.has(ref))||
         basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
         !exact(leaf.properties?.label,moneySpending.label)||!exact(leaf.properties?.text,moneySpending.text)||
         !exact(basis.interpretation,moneySpending.interpretation)||!exact(basis.condition,moneySpending.condition)||
         !exact(basis.limit,moneySpending.limit))))
      note('money-spending-v2-reader-source-or-enums-drift');
    }catch{note('money-spending-v2-reader-scope-unverified');}
   }
   let nativeBuyerSpending=null;
   if(Object.hasOwn(directive,'sourceOwnedBuyerSpendingReader')||
      (id==='money'&&topic==='spending'&&Object.hasOwn(prompt,'paidNativeBuyerSpending'))){
    try{
     if(id!=='money'||topic!=='spending'||!require('./report-native-buyer-spending').enabled(prompt))
      throw Error('native-buyer-spending-scope');
     nativeBuyerSpending=directive.sourceOwnedInterpretiveThesis&&directive.buyerCurrentQuestion?
      require('./report-native-buyer-spending').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!nativeBuyerSpending||!require('node:util').isDeepStrictEqual(nativeBuyerSpending,directive.sourceOwnedBuyerSpendingReader)||
        nativeBuyerSpending.sourceRefs.length!==2||!nativeBuyerSpending.sourceRefs.every(ref=>refs.has(ref))||
        (Array.isArray(slot.anyOf)&&slot.anyOf.some(x=>x.type==='null'))||
        basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
        !exact(leaf.properties?.label,nativeBuyerSpending.label)||!exact(leaf.properties?.text,nativeBuyerSpending.text)||
        !exact(basis.interpretation,nativeBuyerSpending.interpretation)||!exact(basis.condition,nativeBuyerSpending.condition)||
        !exact(basis.limit,nativeBuyerSpending.limit))
      note('native-buyer-spending-source-or-enums-drift');
    }catch{note('native-buyer-spending-scope-unverified');}
   }
   let nativeDomain=null;
   for(const [nativeId,nativeTopic,marker,key] of nativeDomains){
    if(!(Object.hasOwn(directive,key)||(id===nativeId&&topic===nativeTopic&&Object.hasOwn(prompt,marker))))continue;
    try{
     const reader=require('./report-native-domain-readers');
     if(id!==nativeId||topic!==nativeTopic||!reader.enabled(prompt,nativeId))
      throw Error('native-domain-scope');
     nativeDomain=directive.sourceOwnedInterpretiveThesis?
      reader.build(prompt.facts,directive,payload.source,nativeId):null;
     const exact=(field,value)=>require('node:util').isDeepStrictEqual(field?.enum,[value]);
     if(!nativeDomain||!require('node:util').isDeepStrictEqual(nativeDomain,directive[key])||
        nativeDomain.kind!==(nativeId==='money'?'verified-native-earning-reader-v1':'verified-native-workstyle-reader-v1')||
        nativeDomain.sourceRefs.length!==2||!unique(nativeDomain.sourceRefs)||
        !nativeDomain.sourceRefs.every(ref=>refs.has(ref))||
        (task.anchor===topic?(slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
         (!Array.isArray(slot.anyOf)||slot.anyOf.length!==2||
          !slot.anyOf.some(x=>x.type==='null')||!slot.anyOf.some(x=>x.type==='object')))||
        basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
        !exact(leaf.properties?.label,nativeDomain.label)||!exact(leaf.properties?.text,nativeDomain.text)||
        !exact(basis.interpretation,nativeDomain.interpretation)||!exact(basis.condition,nativeDomain.condition)||
        !exact(basis.limit,nativeDomain.limit))
      note('native-domain-source-or-enums-drift:'+id+'/'+topic);
    }catch{note('native-domain-scope-unverified:'+id+'/'+topic);}
   }
   let annualChange=null;
   if(directive.qaAnnualChangeReaderV2||(id==='year_2027'&&topic==='change'&&Object.hasOwn(prompt,'qaAnnualChangeReaderPreview'))){
    try{
     if(id!=='year_2027'||topic!=='change'||!writer.annualChangeReaderPreview(prompt))throw Error('annual-change-scope');
     annualChange=directive.sourceOwnedAnnualIntegratedScope?require('./report-annual-change-reader-v2').build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>JSON.stringify(field?.enum)===JSON.stringify([value]);
     if(!require('node:util').isDeepStrictEqual(annualChange,directive.qaAnnualChangeReaderV2??null)||
        (annualChange&&(JSON.stringify(annualChange.sourceRefs)!=='["facts.annualTenGods"]'||
          basis.refs?.minItems!==1||basis.refs?.maxItems!==1||
          !exact(leaf.properties?.label,annualChange.label)||!exact(leaf.properties?.text,annualChange.text)||
          !exact(basis.interpretation,annualChange.interpretation)||!exact(basis.condition,annualChange.condition)||!exact(basis.limit,annualChange.limit))))
      note('annual-change-v2-source-or-enums-drift');
    }catch{note('annual-change-v2-source-unverified');}
   }
   let nativeAnnual=null;
   if(Object.hasOwn(directive,'sourceOwnedNativeAnnualChangeReader')||
      (id==='year_2027'&&topic==='change'&&Object.hasOwn(prompt,'paidNativeAnnualChangeReader'))){
    try{
     const reader=require('./report-native-annual-reader');
     if(id!=='year_2027'||topic!=='change'||!reader.enabled(prompt))
      throw Error('native-annual-scope');
     nativeAnnual=directive.sourceOwnedAnnualIntegratedScope?reader.build(prompt.facts,directive,payload.source):null;
     const exact=(field,value)=>require('node:util').isDeepStrictEqual(field?.enum,[value]);
     if(!nativeAnnual||!require('node:util').isDeepStrictEqual(nativeAnnual,directive.sourceOwnedNativeAnnualChangeReader)||
        nativeAnnual.kind!=='verified-native-annual-change-reader-v1'||
        !require('node:util').isDeepStrictEqual(nativeAnnual.sourceRefs,['facts.annualTenGods'])||
        !refs.has('facts.annualTenGods')||
        (task.anchor===topic?(slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
         (!Array.isArray(slot.anyOf)||slot.anyOf.length!==2||
          !slot.anyOf.some(x=>x.type==='null')||!slot.anyOf.some(x=>x.type==='object')))||
        basis.refs?.minItems!==1||basis.refs?.maxItems!==1||
        !exact(leaf.properties?.label,nativeAnnual.label)||!exact(leaf.properties?.text,nativeAnnual.text)||
        !exact(basis.interpretation,nativeAnnual.interpretation)||!exact(basis.condition,nativeAnnual.condition)||
        !exact(basis.limit,nativeAnnual.limit))
      note('native-annual-source-or-enums-drift');
    }catch{note('native-annual-scope-unverified');}
   }
   let nativeMbtiComparison=null;
   if(Object.hasOwn(directive,'sourceOwnedNativeMbtiComparisonReader')||
      (id==='mbti_contradiction'&&topic==='agreement'&&Object.hasOwn(prompt,'paidNativeMbtiComparisonReader'))){
    try{
     const reader=require('./report-native-mbti-comparison');
     if(id!=='mbti_contradiction'||topic!=='agreement'||!reader.enabled(prompt))
      throw Error('native-mbti-comparison-scope');
     nativeMbtiComparison=reader.build(prompt.facts,directive,payload.source);
     const exact=(field,value)=>require('node:util').isDeepStrictEqual(field?.enum,[value]);
     if(!nativeMbtiComparison||!require('node:util').isDeepStrictEqual(nativeMbtiComparison,directive.sourceOwnedNativeMbtiComparisonReader)||
        nativeMbtiComparison.kind!=='verified-native-mbti-comparison-reader-v1'||
        !require('node:util').isDeepStrictEqual(nativeMbtiComparison.sourceRefs,['person.mbti','natal.month.stem'])||
        !nativeMbtiComparison.sourceRefs.every(ref=>refs.has(ref))||
        (task.anchor===topic?(slot.type!=='object'||Object.hasOwn(slot,'anyOf')):
         (!Array.isArray(slot.anyOf)||slot.anyOf.length!==2||
          !slot.anyOf.some(x=>x.type==='null')||!slot.anyOf.some(x=>x.type==='object')))||
        basis.refs?.minItems!==2||basis.refs?.maxItems!==2||
        !exact(leaf.properties?.label,nativeMbtiComparison.label)||!exact(leaf.properties?.text,nativeMbtiComparison.text)||
        !exact(basis.interpretation,nativeMbtiComparison.interpretation)||!exact(basis.condition,nativeMbtiComparison.condition)||
        !exact(basis.limit,nativeMbtiComparison.limit))
      note('native-mbti-comparison-source-or-enums-drift');
    }catch{note('native-mbti-comparison-scope-unverified');}
   }
   const expectedWireRefs=nativeExtra?.sourceRefs||nativeExtension?.sourceRefs||nativeMbtiComparison?.sourceRefs||nativeAnnual?.sourceRefs||annualChange?.sourceRefs||teamwork?.sourceRefs||nativeBuyerSpending?.sourceRefs||nativeDomain?.sourceRefs||moneySpending?.sourceRefs||coreHour?.sourceRefs||moneyEarning?.sourceRefs||workstyle?.sourceRefs||hour?.sourceRefs||triad?.sourceRefs||career?.sourceRefs||handover?.sourceRefs||stress?.sourceRefs||storage?.sourceRefs||growth?.sourceRefs||expression?.sourceRefs||recap?.basis?.refs||[...refs];
   if(hour&&(hour.kind!=='buyer-choice-hour-symbolic-extension-v1'||
      hour.distinctFromFreeVisibleNatal!==true||
      expectedWireRefs.length!==2||
      expectedWireRefs.some(x=>!refs.has(x)||!x.startsWith('natal.hour.'))))
    note('core-hour-novel-source-citations-unverified');
   if(!refs.size||JSON.stringify(expectedWireRefs)!==JSON.stringify(available)||
      (directive.citableFacts||[]).some(x=>!refs.has(x.id)))
    note('topic-allowed-citations-drift:'+id+'/'+topic);
   const kinds=directive.requiredSourceKinds||[];
   for(const kind of kinds){
    if(kind==='annual'){
     const pairs=task.annualScope?.comparisons||[];
     if(!pairs.some(pair=>refs.has(pair.annualId)&&refs.has(pair.natalId)))
      note('no-possible-required-annual-pair:'+id+'/'+topic);
    }else if(kind==='natal'){
     if(![...refs].some(x=>x.startsWith('natal.')))
      note('no-possible-required-natal-source:'+id+'/'+topic);
    }else if(!conditions[kind]){
     note('unknown-required-source-kind:'+id+'/'+topic+'/'+kind);
    }else if(!conditions[kind](refs)){
     note('no-possible-required-source:'+id+'/'+topic+'/'+kind);
    }
   }
   const isolatedPreference=id==='mbti_contradiction'&&
    ['information','judgment','energy','planning'].includes(topic);
   if(isolatedPreference&&payload.source?.['person.mbti']&&
      (refs.size!==1||!refs.has('person.mbti')||
       directive.sourceOwnedMbtiDimension?.computedCondition!==
        require('./report-paid-mbti-dimension')
         .build(prompt.facts.person?.mbti,topic)?.computedCondition))
    note('invalid-input-only-mbti-preference-source:'+id+'/'+topic);
   if(!isolatedPreference&&!(id==='mbti_contradiction'&&topic==='difference'&&require('./qa-mbti-dated-comparison-local').marker(prompt))&&
      ['mbti_contradiction','integrated_judgment'].includes(id)&&
      payload.source?.['person.mbti']&&(!refs.has('person.mbti')||
      ![...refs].some(x=>x.startsWith('natal.'))))
    note('no-possible-two-framework-sources:'+id+'/'+topic);
   if(id==='saju_core'&&topic==='temperament'&&prompt.paidCoreDepthV2===true){
    const c=directive.paidCoreDepthV2?.readerContrast||
     directive.paidCoreDepthV2?.readerAlternative;
    if(c){
     let expectedGuide=null;
     try{
      expectedGuide=require('./report-core-v2-directional-writing-plan')
       .forContrast(c);
     }catch(e){note('core-v2-unsupported-directional-plan')}
     const guide=c.readerWritingPlan;
     const description=String(leaf.properties?.text?.description||'');
     const alternative=!!directive.paidCoreDepthV2?.readerAlternative;
     const sourceKey=alternative?'readerAlternative':'readerContrast';
     const forbiddenKey=alternative?'readerContrast':'readerAlternative';
     const owned=directive.serverOwnedWritingContract;
     if(owned){
      let rebuilt=null;
      try{
       rebuilt=(owned.kind==='server-owned-first-chapter-separate-visible-contract-v1'?
        require('./report-paid-core-v2-separate-visible-contract'):
        require('./report-paid-core-v2-server-contract'))
         .build(payload.source,directive);
      }catch(e){note('core-v2-server-contract-recalculation-failed')}
      // Never skip canonical source checking. Only the exact offline
      // classical manuscript uses an alternative model-facing WRITING plan.
      const classicalBridge=require('./report-paid-core-v2-classical-provider-bridge');
      const isResearch=classicalBridge.enabled(prompt);
      const canonicalValid=!!rebuilt&&JSON.stringify(rebuilt)===JSON.stringify(owned)&&
        owned.humanEditorialApproval===false&&
        owned.modelRole==='Korean-prose-rendering-only'&&
        owned.evidenceRefs.every(id=>refs.has(id))&&
        !!expectedGuide&&JSON.stringify(guide)===JSON.stringify(expectedGuide);
      let outgoingMatches=false;
      if(isResearch){
       try{
        const research=classicalBridge.inspect(prompt,payload);
        outgoingMatches=!!research&&
         description.includes(classicalBridge.schemaText(prompt,payload))&&
         research.requiredEvidenceRefs.every(id=>refs.has(id)&&
          directive.citableFacts.some(x=>x.id===id)&&
          description.includes(id));
        // When the exact offline annotation experiment is active, the
        // response schema must really require one auditable quote+source
        // link per claim. A prompt instruction alone is not enough.
        const linksQA=require('./report-qa3-classical-claim-linked-schema');
        const item=leaf.properties?.basis?.properties?.claimLinks?.items;
        const requiredClaimIds=research.permittedClaims.map(c=>c.id);
        if(linksQA.enabled(prompt)){
         outgoingMatches=outgoingMatches&&
          leaf.properties.basis.required.includes('claimLinks')&&
          item?.additionalProperties===false&&
          JSON.stringify(item?.required)===
           JSON.stringify(['claimId','sentenceIndex','sentenceQuote','refs'])&&
          JSON.stringify(item?.properties?.claimId?.enum)===
           JSON.stringify(requiredClaimIds)&&
          JSON.stringify(item?.properties?.refs?.items?.enum)===
           JSON.stringify(research.requiredEvidenceRefs);
        }else if(item)outgoingMatches=false;
       }catch(e){outgoingMatches=false}
      }else{
       outgoingMatches=description.includes(owned.textContract)&&
        Object.values(owned.outline).every(value=>
         typeof value==='string'&&description.includes(value))&&
        owned.evidenceRefs.every(id=>
         String(leaf.properties?.basis?.properties?.refs?.description||'')
          .includes(id));
      }
      if(!canonicalValid||!outgoingMatches)
       note('core-v2-server-contract-not-on-provider-wire');
     }else{
      if(!description.includes(sourceKey+'.sourceRefs')||
         !description.includes(sourceKey+'.monthMainToExposedElementDirection')||
         description.includes(forbiddenKey+'.sourceRefs')||
         description.includes(forbiddenKey+'.monthMainToExposedElementDirection'))
       note('core-v2-source-key-mismatch');
      if(alternative&&!description.includes('달 속글자의 정확한 겉글자 노출이 없으며'))
       note('core-v2-false-exact-exposure-schema');
      if(!expectedGuide||
         JSON.stringify(guide)!==JSON.stringify(expectedGuide)||
         guide?.sourceRefs?.some(x=>!refs.has(x))||
         ![
          guide?.decisionQuestion,guide?.onlyOriginalCondition,
          guide?.onlyAdditionalCondition,guide?.situationSequence,
          guide?.distinctInterpretationRule
         ].every(t=>typeof t==='string'&&t.length>=10&&description.includes(t)))
       note('core-v2-directional-writing-plan-not-on-provider-wire');
     }
    }else if(directive.paidCoreDepthV2?.readerWritingPlan){
     note('core-v2-unqualified-chart-invents-directional-plan');
    }
   }
   if(id==='saju_core'&&topic==='strength'){
     const focus=directive.evidenceFocus?.tenGodFocus;
     if(!focus?.monthStem?.sourceId||!refs.has(focus.monthStem.sourceId)||
        !focus?.monthMainHidden?.sourceId||!refs.has(focus.monthMainHidden.sourceId))
      note('core-month-ten-god-pair-not-citable');

    // Root and clash evidence is optional. Requiring it here would
    // contradict the canonical month-ten-god writing plan.
    const pair=directive.evidenceFocus?.points||[];
    const expected=[focus?.monthStem?.sourceId,focus?.monthMainHidden?.sourceId];
    if(pair.length!==1||pair[0]?.kind!=='month-ten-god-pair'||
       JSON.stringify(pair[0]?.sourceRefs)!==JSON.stringify(expected))
     note('core-month-ten-god-focus-contaminated:'+id+'/'+topic);
   }
  }
 }
 return errors;
}
function assert(prompt,payload,schema){
 const failures=inspect(prompt,payload,schema);
 if(failures.length){console.error('[Paid provider preflight]',{stage:prompt?.stage,errors:failures});
  throw Error('AI report service preflight writing/schema contracts disagree')}
 return schema;
}
module.exports={inspect,assert};
