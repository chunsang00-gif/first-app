'use strict';
// Offline negative-certificate research only. Never imported by the ordinary
// planner, server or provider. A checked archive is comparison ONLY.
const A=require('node:assert/strict'),eq=require('node:util').isDeepStrictEqual,C=require('node:crypto'),path=require('node:path');
const req=require;
const F=req('./report-facts-node'),I=req('./report-calculation-integrity'),G=req('./report-analysis-guidance'),L=req('./report-source-ledger'),BR=req('./report-branch-relations'),Roots=req('./report-root-conditions');
const Triad=req('./report-paid-annual-triad'),Root=req('./report-paid-annual-root-contrast');
const hash=x=>C.createHash('sha256').update(JSON.stringify(x)).digest('hex');

const POS=['year','month','day','hour'],START='2027-02-04 10:46:18',END='2028-02-04 16:31:13';
const REFS=Object.freeze({new_triad:['facts.targetYearBranchRelations'],root_contrast:['facts.rootConditions']});
// Independent complete table enumeration, deliberately not based on a cached
// empty groups row or root verdict. Matches the checked repo tables exactly.
const GROUPS={삼합:['申子辰','寅午戌','巳酉丑','亥卯未'],방합:['寅卯辰','巳午未','申酉戌','亥子丑']};
const CLASH=['子午','丑未','寅申','卯酉','辰戌','巳亥'];
const HIDDEN={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','戊','庚'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
const ELEMENT={甲:'wood',乙:'wood',丙:'fire',丁:'fire',戊:'earth',己:'earth',庚:'metal',辛:'metal',壬:'water',癸:'water'};
const clash=(a,b)=>a!==b&&CLASH.some(q=>q.includes(a)&&q.includes(b));
function groupAudit(chart,annual){const natal=POS.map(position=>({position,branch:chart[position][1]})),z=annual[1];return Object.entries(GROUPS).flatMap(([type,gs])=>gs.filter(g=>g.includes(z)).map(group=>({type,group,presentBefore:natal.filter(x=>group.includes(x.branch)),missingBefore:[...group].filter(b=>!natal.some(x=>x.branch===b)),missingAfter:[...group].filter(b=>b!==z&&!natal.some(x=>x.branch===b))}))).map(q=>({...q,alreadyComplete:q.missingBefore.length===0,newlyCompleted:q.missingBefore.length>0&&q.missingAfter.length===0}));}
function rootAudit(chart,annual){const day=chart.day[0],z=annual[1],natal=POS.map(position=>({position,branch:chart[position][1]}));return natal.flatMap(x=>HIDDEN[x.branch].filter(stem=>ELEMENT[stem]===ELEMENT[day]).map(stem=>({rootId:'natal.'+x.position+'.hidden.'+stem,rootPosition:x.position,rootBranch:x.branch,rootStem:stem,exactStem:stem===day,natalClashPositions:natal.filter(y=>y.position!==x.position&&clash(x.branch,y.branch)).map(y=>y.position),annualClash:clash(x.branch,z)})));}
function graph(p){try{
 if(!require('./qa-normal-backup83-current-family').valid(p)||p?.status!=='ready'||p.calculationInput?.calendar!=='solar'||p.calculationInput?.birthCountry!=='KR'||p.calculationInput?.unknownBirthTime!==false||!POS.every(k=>typeof p.chart[k]==='string'&&p.chart[k].length===2)||!eq(p,F.build(p.calculationInput,2027))||!I.verify(p).pass||p.targetYear.year!==2027||p.targetYear.pillar!=='丁未')return null;
 const f=p.fortune,d=f.activeDecade,s=f.source;if(f.status!=='complete'||f.activeDecadeStatus!=='full-season-contained'||s.selectionPolicy!=='kst-civil-sect1-full-ipchun-v1'||s.targetSeasonStartLocal!==START||s.targetSeasonEndLocalExclusive!==END||!d||!eq(f.decades.filter(x=>x.startLocal<=START&&x.endLocalExclusive>=END),[d]))return null;
 const chart=p.chart,annual=p.targetYear.pillar,groups=groupAudit(chart,annual),roots=rootAudit(chart,annual),gLedger=p.facts.targetYearBranchRelations,rLedger=p.facts.rootConditions;
 if(!eq(BR.GROUPS,GROUPS)||!eq(BR.TABLES['충'],CLASH)||!eq(gLedger,BR.annual(chart,annual))||!eq(rLedger,Roots.build(chart,annual)))return null;
 // Count all annual-containing groups before accepting the exact two witnesses.
 if(groups.length!==2||groups.some(x=>x.alreadyComplete||x.newlyCompleted||x.missingBefore.length!==2||x.missingAfter.length!==1)||gLedger.groups.length||p.facts.natalBranchRelations.groups.length)return null;
 if(!eq(groups.map(x=>[x.type,x.group,x.presentBefore,x.missingAfter]),[['삼합','亥卯未',[{position:'year',branch:'亥'}],['卯']],['방합','巳午未',[{position:'day',branch:'午'}],['巳']]]))return null;
 if(!eq(chart,{year:'癸亥',month:'庚申',day:'壬午',hour:'壬寅'})||!eq(gLedger.pairs,[{type:'육합',branches:'午未',between:'day',evidenceType:'pair-table',transformation:'not-assessed'}]))return null;
 if(!eq(roots,[{rootId:'natal.year.hidden.壬',rootPosition:'year',rootBranch:'亥',rootStem:'壬',exactStem:true,natalClashPositions:[],annualClash:false},{rootId:'natal.month.hidden.壬',rootPosition:'month',rootBranch:'申',rootStem:'壬',exactStem:true,natalClashPositions:['hour'],annualClash:false}]))return null;
 if(rLedger.version!=='root-conditions-v1'||rLedger.unknownBirthHour||rLedger.rootDeletionPolicy!=='never-infer-erasure-from-clash-alone'||rLedger.strengthVerdict!=='not-assessed'||rLedger.usefulGodVerdict!=='not-assessed'||rLedger.quantitativeEffect!=='not-computed'||rLedger.dayMasterRootCases.length!==2)return null;
 if(!roots.every((r,i)=>{const z=rLedger.dayMasterRootCases[i];return z.rootId===r.rootId&&z.rootPosition===r.rootPosition&&z.rootStem===r.rootStem&&z.rootBranch===r.rootBranch&&z.matchType==='exact-stem'&&z.visibleId==='natal.day.stem'&&z.visibleStem==='壬'&&z.rootLayer===(i?'secondary':'main')&&z.year.hasDirectClash===r.annualClash&&z.year.clashes.length===0&&z.natal.hasDirectClash===!!r.natalClashPositions.length&&z.canDeleteRootForClash===false&&z.remainingRootAvailability==='not-assessed'&&z.transformation==='not-assessed'}))return null;
 if(!eq(p.facts.targetYearRelations,[])||!eq(p.facts.natalClashes.map(x=>[x.positions,x.branches]),[[['month','hour'],'申寅']]))return null;
 const plan=G.preflight(p).year_2027;
 if(Triad.candidate(p)||Root.candidate(p)||['new_triad','root_contrast'].some(t=>plan.topicTasks[t].mode!=='state-limits'||plan.topicTasks[t].allowedSourceRefs.length||plan.topicTasks[t].evidencePresent))return null;
 return {kind:'verified-negative-annual-structure-research-v1',canonicalPacketHash:hash(p),inputHash:hash(p.calculationInput),natalPositions:POS.map(position=>({position,branch:chart[position][1]})),annualBranch:annual[1],season:{start:START,endExclusive:END,selectionPolicy:s.selectionPolicy},activeDecade:{pillar:d.pillar,startLocal:d.startLocal,endLocalExclusive:d.endLocalExclusive},triad:{polarity:'verified-absent',groups,actualDirectPair:gLedger.pairs[0],sourceRef:REFS.new_triad[0],oldLiteralPositiveSatisfied:false},root:{polarity:'verified-absent',dayMaster:'壬',roots,ledgerCases:rLedger.dayMasterRootCases.map(z=>({id:z.rootId,position:z.rootPosition,layer:z.rootLayer,natal:z.natal.clashes,annual:z.year.clashes,rootErasureAssessed:false})),sourceRef:REFS.root_contrast[0],oldLiteralPositiveSatisfied:false},ordinaryV8Unchanged:true,actualOutcomePredicted:false,admitted:false,saleApproved:false};
 }catch{return null;}}
function rows(p){const g=graph(p);if(!g)return null;const compare={currentSourceReviewOnly:true,actualRunOwnershipVerified:false,requiredLaterOwnerValidation:true};
 const source=(topic,fact,interpretation,text,label,condition,limit,priorOwner)=>({kind:'local-verified-negative-reader-candidate-v1',topic:'year_2027.'+topic,sourceFamily:'full35-verified-absent-'+topic+'-research-v1',polarity:'verified-absent',label,text,basis:{sourceRefs:REFS[topic],interpretation,condition,limit,priorOwner,oldLiteralPositiveSatisfied:false},provenance:{fact,comparison:compare,independentTraditionalEffectApproved:false,verifiedDelivery:false,full35AdmittedTopicCount:0,sameRunOwnershipClaimed:false,actualOutcomePredicted:false,saleApproved:false}});
 return [
 source('new_triad',g.triad,'2027년 未가 더해지는 삼합 후보 亥卯未는 출생 卯 부재, 방합 후보 巳午未는 출생 巳 부재. 두 후보 모두 완성되지 않으며 午未의 직접 짝은 기존 연간 관계 설명에서 다루었다.','올해의 양 글자가 들어갈 수 있는 세 자리 배치는 두 가지입니다. 돼지·토끼·양의 배치에는 태어난 해의 돼지 글자가 있지만 토끼 글자가 없습니다. 뱀·말·양의 배치에는 태어난 날의 말 글자가 있지만 뱀 글자가 없습니다. 태어난 달의 원숭이와 시간의 호랑이 글자는 이 두 배치에서 빠진 글자를 대신하지 않습니다.\n\n따라서 올해 들어 처음 완성되는 세 자리 배치는 확인되지 않습니다. 앞의 2027년 관계 풀이에서 다룬 말과 양의 두 자리 짝과, 세 글자가 모두 모인 관계는 따로 계산합니다.','두 후보에서 빠진 한 자리','검증된 네 출생 위치와 2027년 입춘 범위 전체를 더한 관계표를 비교했습니다. 해당 연도 글자를 포함하는 삼합·방합 후보 두 가지의 필요 글자를 각각 확인합니다.','세 자리 배치의 완성 여부만 말하며, 다른 관계가 없어지거나 실제 사건·강약이 결정된다는 뜻이 아닙니다.','year_2027_relationship.change'),
 source('root_contrast',g.root,'출생일 壬과 정확히 같은 숨은 壬은 연지 亥 중심과 월지 申 보조 위치 두 곳. 출생 시 월지 申은 시지 寅과 직접 충이 있고 연지 亥는 출생 충 없음. 연간 未는 두 뿌리의 지지 모두와 직접 충을 맺지 않는다. 기존 출생 월-시 관계는 성향 풀이에서 다루었다.','태어난 날의 중심 글자는 물을 나타냅니다. 그 중심과 똑같은 글자가 태어난 해의 돼지 글자 안쪽과 태어난 달의 원숭이 글자 안쪽에 있습니다. 출생 때는 해의 돼지 글자에는 마주 보는 배치가 없고, 달의 원숭이 글자는 성향 풀이에서 본 시간의 호랑이 글자와 마주 봅니다.\n\n2027년의 양 글자는 이 두 위치 중 어느 쪽과도 직접 마주 보는 배치가 아닙니다. 따라서 두 뿌리 중 한 곳에 올해 새로 그런 배치가 생기는 대조는 계산되지 않습니다. 출생 때부터 있던 위치 관계와 올해 추가된 위치 관계를 구별한 결과이며, 이미 있던 관계가 없어졌다는 뜻은 아닙니다.','출생 때의 배치와 올해의 배치','출생일 중심 壬의 모든 동일 오행 뿌리 위치를 대조하여 정확히 같은 글자 두 곳을 확인했습니다. 각 뿌리의 출생 충과 연간 충을 별도로 조회합니다.','뿌리가 사라졌다거나 두 글자의 힘이 같고 다르다고 판단하지 않습니다.','saju_core.strength')
 ];
}

module.exports=Object.freeze({graph,rows,REFS});
