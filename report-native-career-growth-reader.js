'use strict';
const eq=require('node:util').isDeepStrictEqual,R=x=>require('./'+x);
const FLAG='paidNativeCareerGrowthReader',KEY='sourceOwnedNativeCareerGrowthReader';
const Q='기존 일을 유지할지 새로운 기술을 배울지 고민입니다.';
const TEXT=[
 '가르침을 받는 것과 낯선 내용을 스스로 이해하는 것은 다릅니다. 사주에서는 두 가지를 같은 계열로 읽지만 어느 쪽이 더 강하다고 판단하지는 않습니다.',
 '기존 일을 유지한다면 업무에서 받은 설명과 실제 작업 기록을 함께 보세요. 같은 부분에서 실수가 반복된다면 무엇부터 다시 배울지 정하는 데 도움이 됩니다.',
 '새로운 기술을 배울 경우 시범을 보고 직접 연습할 기회가 있는지 알아보세요. 처음 보는 예제도 직접 풀어 보고, 왜 그렇게 풀었는지 설명한 뒤 가르쳐 준 사람에게 이해한 내용이 맞는지 확인받을 수 있다면 더 구체적으로 비교할 수 있습니다. 설명을 들었다고 혼자서도 할 수 있는 것은 아니고, 혼자 이해했다고 제대로 배웠는지까지 알 수 있는 것도 아닙니다.',
 '이 사주 풀이만으로 업무 능력이나 앞으로의 학습 성과, 자격 취득·취업 여부를 알 수는 없습니다.'
].join('\n\n');
function scope(p){return p?.stage==='body'&&[Object.prototype,null].includes(Object.getPrototypeOf(p))&&
 (eq(p.requestedSections,['career'])||eq(p.requestedSections,['money','career']))&&p.facts?.person?.readerDecision===Q&&
 Object.hasOwn(p,'paidCompactDomainContext')&&p.paidCompactDomainContext===true&&
 !Reflect.ownKeys(p).some(k=>typeof k==='string'&&(/^qa.*Preview$/.test(k)||/^paidNative/.test(k)&&![FLAG,'paidNativeEarningReader','paidNativeWorkstyleReader','paidNativeNonbuyerMoneyReader'].includes(k)))&&
 !('paidCoreDepthV2'in p&&p.paidCoreDepthV2!==false)&&!!p.facts?.calculationInput&&R('report-calculation-integrity').verify(p.facts).pass;}
function enabled(p){if(!p||!(FLAG in p))return false;if(!Object.hasOwn(p,FLAG)||p[FLAG]!==true||!scope(p))throw Error('NATIVE_CAREER_GROWTH_SCOPE');return true;}
function build(p,t,source){
 if(!scope(p)||!t||!source)return null;
 const actual=R('report-facts-node').build(p.facts.calculationInput,p.facts.targetYear.year);
 if(!eq(actual,p.facts))throw Error('NATIVE_CAREER_GROWTH_CALCULATION');
 const old=R('report-paid-career-growth-reader').build(actual,t,source);
 if(!eq(old,t.sourceOwnedCareerGrowth??null))throw Error('NATIVE_CAREER_GROWTH_PRIOR_PROOF');
 if(!old)return null;
 const rows=R('report-fact-bindings').build(actual);
 if(!old.sourceRefs.every(ref=>eq(source[ref],rows.find(r=>r.id===ref)))||
 t.buyerCurrentQuestion?.chapterId!=='career'||t.buyerCurrentQuestion.topicId!=='growth')throw Error('NATIVE_CAREER_GROWTH_SOURCE');
 return Object.freeze({...old,kind:'verified-native-career-growth-reader-v1',text:TEXT});
}
function qualify(p){if(!p||FLAG in p||!scope(p))return false;const c=R('report-generation-request').compile(p);return !!build(p,c.task.chapters.career?.topics?.growth,c.source);}
function exactSection(s,proof,source){
 const i=s?.bodyTopics?.indexOf('growth')??-1;
 if(i<0||s.bodyTopics.filter(t=>t==='growth').length!==1||s.body[i]!==proof.text||s.bodyLabels[i]!==proof.label||!eq(R('report-source-ledger').usedPaths(s,'growth'),proof.sourceRefs))return false;
 const ev='growth: '+proof.sourceRefs.map(ref=>{const r=source[ref];return ref+' ('+r.position+' '+r.stem+' '+r.tenGod+')';}).join('; ')+' / 해석: '+proof.interpretation+' / 조건: '+proof.condition+' / 한계: '+proof.limit;
 return eq(s.evidence.filter(e=>e.startsWith('growth: ')),[ev]);
}
function assertRows(p,c,sections){if(!enabled(p))return;
 const t=c.task.chapters.career?.topics?.growth,proof=build(p,t,c.source);
 const section=sections.find(s=>s.id==='career');
 if(!section?.bodyTopics?.includes('growth'))throw Error('PAID_CAREER_GROWTH_RESPONSE_REQUIRED');
 if(!proof||!eq(proof,t[KEY])||!exactSection(section,proof,c.source))throw Error('NATIVE_CAREER_GROWTH_ROW_DRIFT');
}
function delivered(packet,sections,blueprint){
 const ids=['career'],g=R('report-analysis-guidance'),p={stage:'body',facts:packet,requestedSections:ids,paidCompactDomainContext:true,analysisGuidance:{...g.forRequest(ids,packet.person?.mbti),editorialBlueprint:{career:(blueprint||g.preflight(packet)).career}}};
 if(!scope(p)||!qualify(p))return false;
 const c=R('report-generation-request').compile({...p,[FLAG]:true}),t=c.task.chapters.career.topics.growth;
 return exactSection(sections.find(s=>s.id==='career'),t[KEY],c.source);
}
module.exports={FLAG,KEY,TEXT,enabled,build,qualify,assertRows,delivered};
